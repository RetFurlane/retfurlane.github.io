#!/usr/bin/env python3
"""
Inzorne l'Agjende dal sît de Rêt Furlane de schede "Agjende" dal fuei Google.
Aggiorna l'Agenda del sito della Rêt Furlane dalla scheda "Agjende" del foglio Google.

Variabilis / Variabili:
  AGJENDE_CSV_URL  colegament CSV de schede Agjende publicade sul web

Usi / Uso:
  python inzorne_agjende.py                 lei il fuei e inzorne agjende.json
  python inzorne_agjende.py --csv prove.csv prove cuntun file locâl
"""
import argparse
import csv
import io
import json
import os
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "agjende.json"


def date_iso(v):
    v = (v or "").strip()
    m = re.fullmatch(r"(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})", v)
    if m:
        return f"{int(m.group(3)):04d}-{int(m.group(2)):02d}-{int(m.group(1)):02d}"
    m = re.fullmatch(r"(\d{4})-(\d{1,2})-(\d{1,2})", v)
    if m:
        return f"{int(m.group(1)):04d}-{int(m.group(2)):02d}-{int(m.group(3)):02d}"
    return None


def col(r, start):
    """Prin valôr di une colone che e tache cun «start» (i titui a puedin cambiâ un pôc)."""
    for k, v in r.items():
        if k and k.strip().lower().startswith(start):
            return (v or "").strip()
    return ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv")
    a = ap.parse_args()
    if a.csv:
        text = pathlib.Path(a.csv).read_text(encoding="utf-8-sig")
    else:
        url = os.environ.get("AGJENDE_CSV_URL", "").strip()
        if not url:
            print("AGJENDE_CSV_URL nol è stât metût: l'agjende no ven inzornade.")
            return
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "ret-furlane-sit"})
            with urllib.request.urlopen(req, timeout=60) as r:
                text = r.read().decode("utf-8-sig")
        except Exception as e:
            print(f"ERÔR: no rivi a lei l'agjende: {e}", file=sys.stderr)
            sys.exit(1)

    rows = list(csv.DictReader(io.StringIO(text)))
    if rows and not any(k and k.lower().startswith("date") for k in rows[0]):
        print("ERÔR: il CSV nol à la colone «Date»: ise la schede Agjende?", file=sys.stderr)
        sys.exit(1)
    out, scartadis = [], []
    for r in rows:
        if col(r, "publiche").lower() not in ("sì", "si", "sí", "yes"):
            continue
        d = date_iso(col(r, "date"))
        fur = col(r, "titul")
        if not d or not fur:
            scartadis.append(fur or col(r, "date") or "?")
            continue
        out.append({"d": d, "h": col(r, "ore"), "fur": fur, "it": col(r, "titolo") or fur,
                    "luc": col(r, "lûc") or col(r, "luc"), "org": col(r, "organizad"), "link": col(r, "link")})
    out.sort(key=lambda x: (x["d"], x["h"]))
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"Agjende: {len(out)} apontaments.")
    for x in scartadis:
        print(f"  Rie scartade (date o titul no valits): {x}")


if __name__ == "__main__":
    main()
