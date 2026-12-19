---
type: document
schema_version: 1
kind: vyhlaska
project: knihovna
version: null
updated: 2026-10-23
status: active
superseded_by: null
ustava: 0.7.0
number: V0012
issued: 2026-10-23
severity: povinne
applies_to: [domov, edo]
deadline: null
relates_to: S21
---

# V0012 — Nic s Google Diskem; cloud pro zálohy se teprve vybírá

## Co se mění

1. **Google Disk se v ekosystému nepoužívá.** Žádná záloha, synchronizace, konektor ani OAuth aplikace v Google
   konzoli, a to ani na zkoušku. Google cloud se nijak neautomatizuje (Adam 2026-10-23).
2. **Cloud pro zálohy mimo dům se řešit bude, ale ne Google Disk.** Adam projde další možnosti a jejich podmínky
   používání. Do jeho rozhodnutí se **žádný cloud nevybírá ani nepřipojuje**.
3. **Šifrování u sebe platí dál** (restic, rclone crypt, Cryptomator) — na volbě cloudu nezávisí.
4. Gemini API (Google jako LLM provider) se to **netýká**.

## Proč

Rozhodnutí Adama 2026-10-23. Sleduje se jako synchronizační bod **S21** (`SYNC_BODY_A_RIZIKA.md`); uzavře ho výběr cloudu.

## Co má udělat který projekt

### Domov — hned (nic se nestaví, jen se nezačne)
- [ ] Nic s Google Diskem nedělat: nezakládat OAuth aplikaci, nenastavovat rclone na Google, nic tam nezálohovat.
- [ ] V `NAVRH_DOMOV.md` (oddíl „Šifrovaná záloha na Google Disk", tabulka záloh a seznam externích API) označit Google Disk
      jako **zrušený**; cíl zálohy mimo dům = „cloud podle S21 (vybírá Adam)". Šifrování u sebe ponechat.
- [ ] Potvrdit v profilu `V0012: provedeno` (až profil vznikne po F2; do té doby stačí řádek v deníku).

### Edo — po obnovení
- [ ] Žádná integrace s Google Diskem.

## Potvrzení

`vyhlasky: { V0012: precteno }` v hlavičce `docs/PROFIL.md`.
