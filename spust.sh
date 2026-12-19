#!/usr/bin/env bash
# Spustí harness laboratoře na Dellu (Python 3.12, jen standardní knihovna). Soubor se pošle na stdin,
# na Dellu nic nevzniká. Použití: bash spust.sh [cesta k .py]   (výchozí: dekompozice)
set -euo pipefail
SKRIPT="${1:-$(dirname "$0")/dekompozice/laborator_dekompozice.py}"
ssh -o BatchMode=yes -o ConnectTimeout=10 dell "PYTHONIOENCODING=utf-8 python3 -" < "$SKRIPT"
