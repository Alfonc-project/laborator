#!/usr/bin/env bash
# Stáhne vývěsku Knihovny do projektu a ověří ji proti MANIFEST.json (Řád dokumentace §5).
# Použití:  bash stahni-vyvesku.sh <repo-knihovny> <cilova-slozka>
# Příklad:  bash stahni-vyvesku.sh X:/zalohy/git/knihovna.git docs/ekosystem
# Po stažení vývěsku v projektu commitni: commit říká, s jakou verzí vývěsky projekt pracuje.
set -euo pipefail

zdroj="${1:?Chybí repo Knihovny (např. X:/zalohy/git/knihovna.git)}"
cil="${2:?Chybí cílová složka (např. docs/ekosystem)}"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# Jen složka vyveska/: repo Knihovny nese i velké artefakty (a na Windows příliš dlouhé cesty).
# Lokální cesta jde přes file://, jinak git ignoruje --depth a --filter.
case "$zdroj" in
  *://*|*@*:*) url="$zdroj" ;;
  /*)          url="file://$zdroj" ;;
  *)           url="file:///$zdroj" ;;
esac
# Repo na NAS patří jinému uživateli (git: „dubious ownership“) a přes ssh odmítá stahovat jednotlivé soubory
# („unadvertised object“). Výjimka platí jen pro tohle jedno repo a jen pro toto čtení, nastavení gitu se nemění.
volby=()
case "$url" in
  *github.com*) ;;
  *)
    case "$url" in
      file:///[A-Za-z]:/*) cesta_repa="${url#file:///}" ;;
      file://*)            cesta_repa="${url#file://}" ;;
      *://*)               cesta_repa="/${url#*://*/}" ;;
      *)                   cesta_repa="${url#*:}" ;;
    esac
    # Cesta jde do příkazu pro shell na druhé straně: jiné znaky než běžné v cestě nepouštět.
    if [[ "$cesta_repa" =~ ^[A-Za-z0-9_./:~-]+$ ]]; then
      cteni="git -c safe.directory=$cesta_repa -c uploadpack.allowFilter=true -c uploadpack.allowAnySHA1InWant=true upload-pack"
      volby=(--upload-pack "$cteni" -c "remote.origin.uploadpack=$cteni")
    fi ;;
esac
git clone -q --depth 1 --filter=blob:none --no-checkout ${volby[@]+"${volby[@]}"} "$url" "$tmp/knihovna"
# Režim cone se jménem bez lomítka: Git Bash na Windows by "/vyveska/" přepsal na cestu do instalace Gitu.
git -C "$tmp/knihovna" sparse-checkout set vyveska
git -C "$tmp/knihovna" checkout -q
src="$tmp/knihovna/vyveska"
[ -f "$src/MANIFEST.json" ] || { echo "Ve vývěsce chybí MANIFEST.json, stahování přerušeno." >&2; exit 1; }

# Ověří složku proti jejímu manifestu, vypíše počet ověřených souborů.
over() {
  local slozka="$1" pocet=0 cesta hash
  while IFS=$'\t' read -r cesta hash; do
    [ -f "$slozka/$cesta" ] || { echo "Chybí soubor: $cesta" >&2; return 1; }
    [ "$(sha256sum "$slozka/$cesta" | cut -d' ' -f1)" = "$hash" ] || { echo "Nesouhlasí hash: $cesta" >&2; return 1; }
    pocet=$((pocet + 1))
  done < <(grep -oE '"path": "[^"]+", "sha256": "[0-9a-f]{64}"' "$slozka/MANIFEST.json" \
             | sed -E 's/"path": "([^"]+)", "sha256": "([0-9a-f]{64})"/\1\t\2/')
  [ "$pocet" -gt 0 ] || { echo "Manifest je prázdný." >&2; return 1; }
  echo "$pocet"
}

pocet=$(over "$src")

# Cíl smí být jen prázdný, nebo dřívější vývěska (pozná se podle MANIFEST.json). Nic jiného se nepřepíše.
if [ -d "$cil" ] && [ -n "$(ls -A "$cil")" ] && [ ! -f "$cil/MANIFEST.json" ]; then
  echo "Složka $cil není prázdná a není to vývěska. Nic jsem nepřepsal." >&2
  exit 1
fi

rm -rf "$cil"
mkdir -p "$cil"
cp -r "$src/." "$cil/"
over "$cil" > /dev/null

verze=$(git -C "$tmp/knihovna" rev-parse --short HEAD)
echo "Vývěska stažena do $cil: $pocet souborů ověřeno (Knihovna $verze). Teď ji commitni."
