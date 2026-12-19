"""
Laboratoř dekompozice úkolů — minimální orchestrační harness (krok 1).

Modeluje SEKVENČNÍ smyčku jednoho manažera nad jednou úrovní:
    rozlož  →  zpracuj list  →  vyhodnoť výsledek  →  reaguj  →  opakuj

Tři vyměnitelné švy (každý má teď fake, deterministickou implementaci;
reálný LLM je druhá vlna a zapojí se přes stejné protokoly):
    - Rozhodovac    : "má se TENHLE uzel rozdělit, a na co?"   (per-uzel)
    - Vykonavatel   : "zpracuj list a vrať výsledek"           (stub)
    - RidiciPolitika: "manažer dostal výsledek — jaká akce?"   (orchestrace)

Vlastnosti:
    - deterministické a reprodukovatelné (žádná náhoda, žádný LLM)
    - žádný import z Edova balíku — sdílí se myšlenka, ne kód
    - ctí Ústavu ekosystému: časové značky UTC ISO 8601 se sufixem "Z"
    - švy pro reálný LLM hotové už teď: záznam volání, cache, odolnost vůči chybě
    - pojistka proti zacyklení: strop kol + strop přerozdělení na uzel

Spuštění:  python laborator_dekompozice.py
"""

from __future__ import annotations

import hashlib
import math
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from typing import Optional, Protocol


# --------------------------------------------------------------------------
# Pomocné
# --------------------------------------------------------------------------

def _ted_utc() -> str:
    """Kanonická časová značka ekosystému: ISO 8601, UTC, sufix Z."""
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def _strucne(hodnota, limit: int = 60) -> str:
    s = str(hodnota)
    return s if len(s) <= limit else s[: limit - 1] + "…"


def _cache_klic(*casti) -> str:
    return hashlib.sha1("|".join(str(c) for c in casti).encode("utf-8")).hexdigest()


def _rozdel_na_casti(prvky: list, pocet: int) -> list[list]:
    """Rozdělí seznam na nejvýše `pocet` souvislých zhruba stejných částí."""
    if pocet <= 0 or not prvky:
        return [prvky]
    velikost = max(1, math.ceil(len(prvky) / pocet))
    return [prvky[i : i + velikost] for i in range(0, len(prvky), velikost)]


# --------------------------------------------------------------------------
# Datový kontrakt
# --------------------------------------------------------------------------

@dataclass(frozen=True)
class Uloha:
    id: str
    text: str
    hloubka: int = 0
    rodic_id: Optional[str] = None


@dataclass
class Rozhodnuti:
    """Výstup rozhodovače pro jeden uzel."""
    rozdelit: bool
    podulohy: list[str] = field(default_factory=list)
    oduvodneni: str = ""
    meta: dict = field(default_factory=dict)


@dataclass
class VysledekUkolu:
    """Výstup vykonavatele pro jeden list."""
    uloha_id: str
    text_vysledku: str
    uspech: bool
    meta: dict = field(default_factory=dict)


class Akce(str, Enum):
    PRIJMOUT = "prijmout"
    ZAMITNOUT = "zamitnout"
    PREPOSLAT = "preposlat"
    ESKALOVAT = "eskalovat"
    ZNOVU_ROZLOZIT = "znovu_rozlozit"
    VZDAT = "vzdat"


@dataclass
class RozhodnutiManazera:
    akce: Akce
    oduvodneni: str = ""


class StavUzlu(str, Enum):
    CEKA = "ceka"
    VETEV = "vetev"
    HOTOVO = "hotovo"
    VZDANO = "vzdano"
    ESKALOVANO = "eskalovano"
    CHYBA = "chyba"


@dataclass
class Uzel:
    uloha: Uloha
    stav: StavUzlu = StavUzlu.CEKA
    rozhodnuti: Optional[Rozhodnuti] = None
    vysledek: Optional[VysledekUkolu] = None
    duvod_zastaveni: str = ""
    deti: list["Uzel"] = field(default_factory=list)


@dataclass
class ZaznamVolani:
    """Append-only stopa jednoho volání švu — materiál k pozdější analýze."""
    cas: str            # UTC ISO 8601 Z
    druh: str           # "rozhodovac" | "vykonavatel" | "politika"
    vstup: str
    vystup: str
    latence_ms: float
    meta: dict = field(default_factory=dict)


@dataclass
class KontextBehu:
    """Neměnné parametry běhu — experimentální knoflíky drží zde."""
    max_hloubka: int = 3
    max_poduloh_na_uzel: int = 4
    max_kol: int = 1000                              # fail-safe proti zacyklení smyčky
    max_preroz_na_uzel: int = 1                      # kolikrát smí manažer týž uzel znovu rozložit/přeposlat
    akce_pri_vycerpani: Akce = Akce.VZDAT            # co udělat, když dojde strop přerozdělení
    pouzij_cache: bool = True
    nazev_experimentu: str = "bez_nazvu"


@dataclass
class VysledekBehu:
    koren: Uzel
    metriky: dict
    trajektorie: list[tuple]                         # (uloha_id, uspech, akce, oduvodneni)
    zaznam: list[ZaznamVolani]
    pocet_kol: int
    zastaveno_stropem: bool


# --------------------------------------------------------------------------
# Vyměnitelné švy (protokoly)
# --------------------------------------------------------------------------

class Rozhodovac(Protocol):
    def rozhodni(self, uloha: Uloha, kontext: KontextBehu, vynutit: bool = False) -> Rozhodnuti: ...


class Vykonavatel(Protocol):
    def zpracuj(self, uloha: Uloha, kontext: KontextBehu) -> VysledekUkolu: ...


class RidiciPolitika(Protocol):
    def vyhodnot(self, uloha: Uloha, vysledek: VysledekUkolu, kontext: KontextBehu) -> RozhodnutiManazera: ...


# --------------------------------------------------------------------------
# Fake implementace (deterministické, zdarma, okamžité)
# --------------------------------------------------------------------------

@dataclass
class FakeRozhodovac:
    """
    Rozdělí úlohu na souvislé části jejího textu, dokud je co dělit a nejsme
    příliš hluboko. `vynutit=True` (manažer chce přerozdělit) obejde měkká
    pravidla a rozdělí, pokud to vůbec jde — atomický text (1 slovo) nelze.
    """
    pocet_deti: int = 2
    prah_delky: int = 12

    def rozhodni(self, uloha: Uloha, kontext: KontextBehu, vynutit: bool = False) -> Rozhodnuti:
        slova = uloha.text.split()
        if len(slova) <= 1:
            return Rozhodnuti(False, oduvodneni="nelze_dale_delit")
        if not vynutit:
            if uloha.hloubka >= kontext.max_hloubka:
                return Rozhodnuti(False, oduvodneni="dosazena_max_hloubka")
            if len(uloha.text) <= self.prah_delky:
                return Rozhodnuti(False, oduvodneni="rozhodovac_rekl_ne")
        casti = _rozdel_na_casti(slova, self.pocet_deti)
        podulohy = [" ".join(c) for c in casti if c]
        if len(podulohy) <= 1:
            return Rozhodnuti(False, oduvodneni="rozhodovac_rekl_ne")
        return Rozhodnuti(True, podulohy, oduvodneni=f"rozdeleno_na_{len(podulohy)}"
                          + ("_vynuceno" if vynutit else ""))


@dataclass
class FakeVykonavatel:
    """Stub zpracování listu: uspěje, pokud text neobsahuje slovo 'fail'."""
    def zpracuj(self, uloha: Uloha, kontext: KontextBehu) -> VysledekUkolu:
        uspech = "fail" not in uloha.text.lower()
        return VysledekUkolu(uloha.id, f"zpracovano: {uloha.text}", uspech)


@dataclass
class FakePolitika:
    """
    Manažer: úspěch → přijmout; neúspěch → zkus znovu rozložit
    (strop přerozdělení hlídá smyčka manažera, ne politika).
    """
    def vyhodnot(self, uloha: Uloha, vysledek: VysledekUkolu, kontext: KontextBehu) -> RozhodnutiManazera:
        if vysledek.uspech:
            return RozhodnutiManazera(Akce.PRIJMOUT, "vysledek_ok")
        return RozhodnutiManazera(Akce.ZNOVU_ROZLOZIT, "neuspech_zkus_rozlozit")


# --------------------------------------------------------------------------
# Manažer — sekvenční orchestrační smyčka
# --------------------------------------------------------------------------

@dataclass
class Manazer:
    rozhodovac: Rozhodovac
    vykonavatel: Vykonavatel
    politika: RidiciPolitika

    def zpracuj(self, koren_text: str, kontext: KontextBehu) -> VysledekBehu:
        zaznam: list[ZaznamVolani] = []
        cache: dict[str, Rozhodnuti] = {}

        koren = Uloha("U-0", koren_text, 0, None)
        koren_uzel = Uzel(koren)
        uzly: dict[str, Uzel] = {koren.id: koren_uzel}
        preroz: dict[str, int] = {}
        vynutit_priste: set[str] = set()
        trajektorie: list[tuple] = []

        fronta: list[str] = [koren.id]
        kola = 0
        zastaveno_stropem = False

        while fronta:
            if kola >= kontext.max_kol:
                zastaveno_stropem = True
                break
            kola += 1

            uid = fronta.pop(0)
            uzel = uzly[uid]
            uloha = uzel.uloha
            vynutit = uid in vynutit_priste
            vynutit_priste.discard(uid)

            # 1) rozhodni o dekompozici
            rozh = self._rozhodovac(uloha, kontext, vynutit, cache, zaznam)
            if rozh is None:
                uzel.stav, uzel.duvod_zastaveni = StavUzlu.CHYBA, "chyba_rozhodovace"
                continue
            uzel.rozhodnuti = rozh

            muze_delit = rozh.rozdelit and (vynutit or uloha.hloubka < kontext.max_hloubka) and rozh.podulohy
            if muze_delit:
                uzel.stav = StavUzlu.VETEV
                uzel.deti = []
                for i, txt in enumerate(rozh.podulohy[: kontext.max_poduloh_na_uzel]):
                    d_id = f"{uid}.{i + 1}"
                    d_uzel = Uzel(Uloha(d_id, txt, uloha.hloubka + 1, uid))
                    uzly[d_id] = d_uzel
                    uzel.deti.append(d_uzel)
                    fronta.append(d_id)
                continue

            # chtěli jsme vynutit rozklad, ale nejde → terminální akce
            if vynutit and not rozh.rozdelit:
                self._uzavri(uzel, kontext.akce_pri_vycerpani, "nelze_prerozdelit")
                trajektorie.append((uid, False, kontext.akce_pri_vycerpani.value, "nelze_prerozdelit"))
                continue

            # 2) list → zpracuj
            vysledek = self._vykonavatel(uloha, kontext, zaznam)
            if vysledek is None:
                uzel.stav, uzel.duvod_zastaveni = StavUzlu.CHYBA, "chyba_vykonavatele"
                continue
            uzel.vysledek = vysledek

            # 3) manažer vyhodnotí výsledek
            rozh_man = self._politika(uloha, vysledek, kontext, zaznam)
            akce = rozh_man.akce if rozh_man else Akce.VZDAT
            duvod = rozh_man.oduvodneni if rozh_man else "politika_selhala"

            # přerozdělení/přeposlání podléhá stropu (pojistka proti zacyklení)
            if akce in (Akce.ZNOVU_ROZLOZIT, Akce.PREPOSLAT):
                if preroz.get(uid, 0) >= kontext.max_preroz_na_uzel:
                    akce, duvod = kontext.akce_pri_vycerpani, "strop_preroz_vycerpan"
                else:
                    preroz[uid] = preroz.get(uid, 0) + 1
                    uzel.stav = StavUzlu.CEKA
                    if akce == Akce.ZNOVU_ROZLOZIT:
                        vynutit_priste.add(uid)
                    fronta.append(uid)
                    trajektorie.append((uid, vysledek.uspech, akce.value, duvod))
                    continue

            self._uzavri(uzel, akce, duvod)
            trajektorie.append((uid, vysledek.uspech, akce.value, duvod))

        metriky = self._metriky(koren_uzel, trajektorie, kola)
        return VysledekBehu(koren_uzel, metriky, trajektorie, zaznam, kola, zastaveno_stropem)

    # --- aplikace terminální akce na uzel ---
    @staticmethod
    def _uzavri(uzel: Uzel, akce: Akce, duvod: str) -> None:
        if akce == Akce.PRIJMOUT:
            uzel.stav = StavUzlu.HOTOVO
        elif akce == Akce.ESKALOVAT:
            uzel.stav = StavUzlu.ESKALOVANO
        else:  # ZAMITNOUT, VZDAT, nebo konvertované přerozdělení
            uzel.stav = StavUzlu.VZDANO
        uzel.duvod_zastaveni = duvod

    # --- volání švů s cache, záznamem a odolností vůči chybě ---
    def _rozhodovac(self, uloha, kontext, vynutit, cache, zaznam) -> Optional[Rozhodnuti]:
        klic = _cache_klic("rozhodovac", uloha.text, vynutit)
        if kontext.pouzij_cache and klic in cache:
            rozh = cache[klic]
            zaznam.append(ZaznamVolani(_ted_utc(), "rozhodovac", _strucne(uloha.text),
                                       _strucne(rozh.oduvodneni), 0.0, {"cache": True}))
            return rozh
        t0 = time.perf_counter()
        try:
            rozh = self.rozhodovac.rozhodni(uloha, kontext, vynutit)
        except Exception as e:  # odolnost: chybu zachyť, zaznamenej, pokračuj
            zaznam.append(ZaznamVolani(_ted_utc(), "rozhodovac", _strucne(uloha.text),
                                       f"CHYBA: {e}", (time.perf_counter() - t0) * 1000, {"chyba": True}))
            return None
        lat = (time.perf_counter() - t0) * 1000
        if kontext.pouzij_cache:
            cache[klic] = rozh
        zaznam.append(ZaznamVolani(_ted_utc(), "rozhodovac", _strucne(uloha.text),
                                   _strucne(rozh.oduvodneni), lat, {"cache": False}))
        return rozh

    def _vykonavatel(self, uloha, kontext, zaznam) -> Optional[VysledekUkolu]:
        t0 = time.perf_counter()
        try:
            v = self.vykonavatel.zpracuj(uloha, kontext)
        except Exception as e:
            zaznam.append(ZaznamVolani(_ted_utc(), "vykonavatel", _strucne(uloha.text),
                                       f"CHYBA: {e}", (time.perf_counter() - t0) * 1000, {"chyba": True}))
            return None
        zaznam.append(ZaznamVolani(_ted_utc(), "vykonavatel", _strucne(uloha.text),
                                   f"uspech={v.uspech}", (time.perf_counter() - t0) * 1000, {}))
        return v

    def _politika(self, uloha, vysledek, kontext, zaznam) -> Optional[RozhodnutiManazera]:
        t0 = time.perf_counter()
        try:
            r = self.politika.vyhodnot(uloha, vysledek, kontext)
        except Exception as e:
            zaznam.append(ZaznamVolani(_ted_utc(), "politika", _strucne(uloha.text),
                                       f"CHYBA: {e}", (time.perf_counter() - t0) * 1000, {"chyba": True}))
            return None
        zaznam.append(ZaznamVolani(_ted_utc(), "politika", _strucne(uloha.text),
                                   r.akce.value, (time.perf_counter() - t0) * 1000, {}))
        return r

    # --- metriky ---
    @staticmethod
    def _metriky(koren: Uzel, trajektorie: list[tuple], kola: int) -> dict:
        uzly: list[Uzel] = []

        def projdi(u: Uzel):
            uzly.append(u)
            for d in u.deti:
                projdi(d)
        projdi(koren)

        listy = [u for u in uzly if not u.deti]
        vetve = [u for u in uzly if u.deti]
        poduloh = sum(len(u.deti) for u in vetve)

        tally_zast: dict[str, int] = {}
        for u in listy:
            k = u.duvod_zastaveni or u.stav.value
            tally_zast[k] = tally_zast.get(k, 0) + 1

        tally_akci: dict[str, int] = {}
        for _, _, akce, _ in trajektorie:
            tally_akci[akce] = tally_akci.get(akce, 0) + 1

        return {
            "pocet_uzlu": len(uzly),
            "pocet_listu": len(listy),
            "pocet_vetvi": len(vetve),
            "max_hloubka": max((u.uloha.hloubka for u in uzly), default=0),
            "pocet_poduloh_celkem": poduloh,
            "prumerne_vetveni": round(poduloh / len(vetve), 2) if vetve else 0.0,
            "pocet_kol": kola,
            "tally_zastaveni": tally_zast,
            "tally_akci": tally_akci,
        }


# --------------------------------------------------------------------------
# Pozorování — čitelný výpis
# --------------------------------------------------------------------------

def vypis_pozorovani(vysledek: VysledekBehu, nazev: str = "") -> None:
    print("=" * 70)
    print(f"BĚH: {nazev}")
    print("=" * 70)

    print("\n— Strom rozkladu —")
    def vykresli(u: Uzel, odsazeni: int = 0):
        znacka = "•" if u.deti else "·"
        print(f"{'  ' * odsazeni}{znacka} [{u.uloha.id}] ({u.stav.value}) "
              f"{_strucne(u.uloha.text, 44)}  «{u.duvod_zastaveni}»")
        for d in u.deti:
            vykresli(d, odsazeni + 1)
    vykresli(vysledek.koren)

    print("\n— Metriky —")
    for k, v in vysledek.metriky.items():
        print(f"  {k}: {v}")

    print("\n— Trajektorie smyčky (uloha → úspěch → akce manažera) —")
    if not vysledek.trajektorie:
        print("  (žádné zpracované listy)")
    for uid, uspech, akce, duvod in vysledek.trajektorie:
        print(f"  [{uid}] uspech={str(uspech):5} → {akce:14} «{duvod}»")

    print(f"\n— Záznam volání: {len(vysledek.zaznam)} (UTC) | "
          f"kol: {vysledek.pocet_kol} | zastaveno stropem: {vysledek.zastaveno_stropem}")
    print()


# --------------------------------------------------------------------------
# Demo — dvě konfigurace manažera vedle sebe (vidět rozdíl)
# --------------------------------------------------------------------------

if __name__ == "__main__":
    zadani = "navrhni a otestuj a nasad modul fail ktery zpracuje vstupni data"

    manazer = Manazer(
        rozhodovac=FakeRozhodovac(pocet_deti=2, prah_delky=12),
        vykonavatel=FakeVykonavatel(),
        politika=FakePolitika(),
    )

    # Konfigurace A: vyčerpaný pokus o přerozdělení → VZDAT
    kontext_a = KontextBehu(max_hloubka=3, max_preroz_na_uzel=1,
                            akce_pri_vycerpani=Akce.VZDAT, nazev_experimentu="A_vzdat")
    vypis_pozorovani(manazer.zpracuj(zadani, kontext_a), "A — manažer to nakonec vzdá")

    # Konfigurace B: stejné, ale vyčerpání → ESKALOVAT (jediná změněná podmínka)
    kontext_b = KontextBehu(max_hloubka=3, max_preroz_na_uzel=1,
                            akce_pri_vycerpani=Akce.ESKALOVAT, nazev_experimentu="B_eskalovat")
    vypis_pozorovani(manazer.zpracuj(zadani, kontext_b), "B — manažer eskaluje")
