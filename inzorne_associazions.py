#!/usr/bin/env python3
"""
Inzorne la mape de Rêt Furlane cu lis associazions de schede "Public" dal fuei Google.
Aggiorna la mappa della Rêt Furlane con le associazioni della scheda "Public" del foglio Google.

Al dopre dome la librarie standard di Python. / Usa solo la libreria standard di Python.

Variabilis / Variabili:
  RET_CSV_URL   colegament CSV de schede Public publicade sul web (obligatori)

Usi / Uso:
  python inzorne_associazions.py                 lei il fuei e inzorne associazions.json
  python inzorne_associazions.py --csv prove.csv prove cun t un file CSV locâl
"""
import argparse
import csv
import datetime
import io
import json
import os
import pathlib
import re
import sys
import unicodedata
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent
COMUNS = ROOT / "comuns.json"
OUT = ROOT / "associazions.json"

# Nons furlans plui comuns -> non uficiâl dal Comun (si pues zontâ altris)
# Nomi friulani più comuni -> nome ufficiale del Comune (se ne possono aggiungere)
ALIAS = {
    "udin": "Udine", "pordenon": "Pordenone", "gurize": "Gorizia", "cividat": "Cividale del Friuli",
    "codroip": "Codroipo", "glemone": "Gemona del Friuli", "tumiec": "Tolmezzo",
    "san danel": "San Daniele del Friuli", "spilimberc": "Spilimbergo", "mania": "Maniago",
    "palme": "Palmanova", "cervignan": "Cervignano del Friuli", "tarvis": "Tarvisio", "sacil": "Sacile",
    "gardiscje": "Gradisca d'Isonzo", "latisane": "Latisana", "puart": "Portogruaro", "buje": "Buja",
    "feagne": "Fagagna", "tresesin": "Tricesimo", "basilian": "Basiliano", "mortean": "Mortegliano",
    "pontebe": "Pontebba", "scluse": "Chiusaforte", "vile di sante": "Villa Santina",
    "meret di tombe": "Mereto di Tomba", "faedis": "Faedis",
}

# Frazions -> Comun (si pues zontâ altris; tal fuei si pues ancje scrivi "Frazion (Comun)")
# Frazioni -> Comune (se ne possono aggiungere; nel foglio si può anche scrivere "Frazione (Comune)")
FRAZIONS = {
    "godia": "Udine", "rizzi": "Udine", "malisana": "Torviscosa", "blessano": "Basiliano",
    "rivolto": "Codroipo", "castions delle mura": "Bagnaria Arsa", "ceresetto": "Martignacco",
    "colugna": "Tavagnacco", "feletto umberto": "Tavagnacco", "lavariano": "Mortegliano",
    "dolegnano": "San Giovanni al Natisone", "pantianicco": "Mereto di Tomba",
    "colloredo di montalbano": "Colloredo di Monte Albano", "teor": "Rivignano Teor", "rivignano": "Rivignano Teor",
}


def norm(s):
    s = unicodedata.normalize("NFKD", str(s or "")).encode("ascii", "ignore").decode()
    s = re.sub(r"[^a-z0-9]+", " ", s.lower())
    return re.sub(r"\s+", " ", s).strip()


def indis_comuns():
    data = json.loads(COMUNS.read_text(encoding="utf-8"))
    idx = {}
    for c in data["c"]:
        idx[norm(c["n"])] = c["id"]
        if c.get("f"):  # non furlan uficiâl
            idx.setdefault(norm(c["f"]), c["id"])
        for part in re.split(r"-", c["n"]):  # nons bilengâi: "Doberdò del Lago-Doberdob"
            idx.setdefault(norm(part), c["id"])
    for k, v in list(ALIAS.items()) + list(FRAZIONS.items()):
        if norm(v) in idx:
            idx.setdefault(norm(k), idx[norm(v)])
    return idx


def cjate_comun(testo, idx):
    """Cîr il Comun: non precîs, frazion, "Frazion (Comun)", o prin toc univoc ("Cervignano")."""
    t = norm(testo)
    if not t:
        return None
    if t in idx:
        return idx[t]
    m = re.match(r"^(.*?)\s*\((.*)\)\s*$", testo or "")
    if m:
        for part in (m.group(1), m.group(2)):  # prime la frazion, po il Comun tra parentesis
            if norm(part) in idx:
                return idx[norm(part)]
    cand = {v for k, v in idx.items() if k.startswith(t + " ")}
    return cand.pop() if len(cand) == 1 else None


def slug(s):
    """Non dal file dal logo: «ASD Pallavolo Faedis» -> «asd-pallavolo-faedis»."""
    return norm(s).replace(" ", "-")


def social(v, kind):
    """Al ten dome colegaments vêrs (https://…) o non utent Instagram scrit cun @."""
    v = (v or "").strip()
    if re.match(r"^https?://", v, re.I):
        return v
    if kind == "instagram" and re.fullmatch(r"@[A-Za-z0-9._]{2,30}", v):
        return "https://www.instagram.com/" + v[1:] + "/"
    return ""


def lei_csv(url):
    req = urllib.request.Request(url, headers={"User-Agent": "ret-furlane-sit"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8-sig")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv", help="file CSV locâl par provâ")
    a = ap.parse_args()
    if a.csv:
        text = pathlib.Path(a.csv).read_text(encoding="utf-8-sig")
    else:
        url = os.environ.get("RET_CSV_URL", "").strip()
        if not url:
            print("ERÔR: al mancje RET_CSV_URL.", file=sys.stderr)
            sys.exit(1)
        try:
            text = lei_csv(url)
        except Exception as e:
            print(f"ERÔR: no rivi a lei il fuei: {e}", file=sys.stderr)
            sys.exit(1)

    rows = list(csv.DictReader(io.StringIO(text)))
    if rows and "Non" not in rows[0]:
        print("ERÔR: il CSV nol à la colone «Non»: ise la schede Public?", file=sys.stderr)
        sys.exit(1)
    idx = indis_comuns()
    out, viodudis, no_cjatats = [], set(), []
    for r in rows:
        non = (r.get("Non") or "").strip()
        if not non or norm(non) in viodudis:
            continue
        viodudis.add(norm(non))
        comun = (r.get("Comun") or "").strip()
        cid = cjate_comun(comun, idx)
        if comun and not cid:
            no_cjatats.append(f"{non} ({comun})")
        out.append({"n": non, "g": (r.get("Gjenar") or "").strip(), "s": (r.get("Setor") or "").strip(),
                    "c": cid, "cr": comun, "id": slug(non),
                    "fb": social(r.get("Facebook"), "facebook"), "ig": social(r.get("Instagram"), "instagram")})
    out.sort(key=lambda x: norm(x["n"]))

    try:
        vecje = json.loads(OUT.read_text(encoding="utf-8"))
    except FileNotFoundError:
        vecje = {}
    if vecje.get("a") == out:
        print(f"Associazions: {len(out)}. Nissun cambiament.")
        return
    OUT.write_text(json.dumps({"agg": datetime.date.today().isoformat(), "a": out},
                              ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    sul = sum(1 for x in out if x["c"])
    print(f"Associazions: {len(out)} ({sul} su la mape).")
    for x in no_cjatats:
        print(f"  Comun no ricognossût: {x}")


if __name__ == "__main__":
    main()
