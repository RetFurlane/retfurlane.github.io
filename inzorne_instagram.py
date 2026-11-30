#!/usr/bin/env python3
"""
Inzorne lis Novitâts dal sît de Rêt Furlane cui ultins post di Instagram.
Aggiorna le Novità del sito della Rêt Furlane con gli ultimi post di Instagram.

Al dopre dome la librarie standard di Python (nissune instalazion).
Usa solo la libreria standard di Python (nessuna installazione).

Variabilis di ambient / Variabili d'ambiente:
  IG_TOKEN        token di acès (obligatori / obbligatorio)
  IG_USER_ID      id dal account Instagram (facoltatîf: si lu cjate di bessôl)
  IG_API_VERSION  version de API (default v26.0)
  IG_MAX_POST     trops post leî (default 24)
  IG_ESCLUDI      peraulis che a escludin un post, separadis di virgulis (default "#nosit")

Usi / Uso:
  python inzorne_instagram.py                  lei i post e inzorne novitats.json
  python inzorne_instagram.py --mock prove.json   prove cun dâts fints, cence internet
  python inzorne_instagram.py --rinnove-token  rinnove il token e lu scrîf sul stdout
"""
import argparse
import json
import os
import pathlib
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent if HERE.name == "scripts" else HERE
DATA = ROOT / "novitats.json"
IMGDIR = ROOT / "assets" / "ig"
VERSION = os.environ.get("IG_API_VERSION", "v26.0")
HOST_FB = f"https://graph.facebook.com/{VERSION}"   # API setup with Unified login (aps gnovis)
HOST_IG = f"https://graph.instagram.com/{VERSION}"  # API setup with Instagram login (aps vecjis)
FIELDS = ("id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,"
          "children{media_type,media_url,thumbnail_url}")
MAX_POST = int(os.environ.get("IG_MAX_POST", "24"))
ESCLUDI = [s.strip().lower() for s in os.environ.get("IG_ESCLUDI", "#nosit").split(",") if s.strip()]
TITUL_MAX = 110
TEST_MAX = 420


def ferme(msg):
    print(f"ERÔR: {msg}", file=sys.stderr)
    sys.exit(1)


class ErorAPI(Exception):
    pass


def get_json(url, params=None):
    if params:
        url = url + ("&" if "?" in url else "?") + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": "ret-furlane-sit"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")
        # Il token nol ven mai stampât / Il token non viene mai stampato
        raise ErorAPI(f"Meta al à rispuindût {e.code}: {body[:400]}")
    except urllib.error.URLError as e:
        raise ErorAPI(f"Conession falide: {e.reason}")


def prin_id(obj):
    """Prin camp "id" cjatât (ancje dentri di ogjets nidificâts)."""
    if isinstance(obj, dict):
        if obj.get("id"):
            return str(obj["id"])
        for v in obj.values():
            r = prin_id(v)
            if r:
                return r
    if isinstance(obj, list):
        for v in obj:
            r = prin_id(v)
            if r:
                return r
    return None


def trove_account(token):
    """Torne (host, id dal account). Prime al prove cul Unified login, po cul Instagram login."""
    uid = os.environ.get("IG_USER_ID", "").strip()
    if uid:
        return HOST_FB, uid
    try:
        r = get_json(f"{HOST_FB}/me/assigned_instagram_accounts", {"access_token": token})
        uid = prin_id(r.get("data", []))
        if uid:
            print(f"Account Instagram cjatât (Unified login): {uid}")
            return HOST_FB, uid
        print("Nissun account assegnât cul Unified login, o prov cul Instagram login.")
    except ErorAPI as e:
        print(f"Unified login no disponibil ({e}); o prov cul Instagram login.")
    return HOST_IG, "me"


def lei_post(token):
    """Torne i ultins MAX_POST post dal account."""
    out = []
    host, uid = trove_account(token)
    url = f"{host}/{uid}/media"
    params = {"fields": FIELDS, "limit": min(MAX_POST, 50), "access_token": token}
    while url and len(out) < MAX_POST:
        page = get_json(url, params)
        out.extend(page.get("data", []))
        url = page.get("paging", {}).get("next")
        params = None  # il link "next" al à za ducj i parametris
    return out[:MAX_POST]


def url_imagjin(m):
    tipo = m.get("media_type")
    if tipo == "VIDEO":
        return m.get("thumbnail_url")
    if tipo == "CAROUSEL_ALBUM":
        if m.get("media_url"):
            return m["media_url"]
        for c in m.get("children", {}).get("data", []):
            u = c.get("thumbnail_url") if c.get("media_type") == "VIDEO" else c.get("media_url")
            if u:
                return u
        return None
    return m.get("media_url")


def taie(s, n):
    s = s.strip()
    if len(s) <= n:
        return s
    cut = s[:n].rsplit(" ", 1)[0].rstrip(",;:.-–")
    return cut + "…"


def divit_didascalie(caption):
    """Prime rie = titul; il rest = test. Lis riis fatis dome di hashtag a vegnin gjavadis."""
    righe = [r.strip() for r in (caption or "").splitlines()]
    righe = [r for r in righe if r and not re.fullmatch(r"(#\S+\s*)+", r)]
    if not righe:
        return "", ""
    titul = taie(righe[0], TITUL_MAX)
    test = taie(" ".join(righe[1:]), TEST_MAX)
    return titul, test


def discjame(url, dest):
    if dest.exists() and dest.stat().st_size > 0:
        return True
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "ret-furlane-sit"})
        with urllib.request.urlopen(req, timeout=60) as r:
            dest.write_bytes(r.read())
        return True
    except Exception as e:  # une imagjin che no rive no ferme dut
        print(f"  imagjin no discjamade ({dest.name}): {e}", file=sys.stderr)
        return False


def gnove_novitat(m, vecje, disc):
    titul, test = divit_didascalie(m.get("caption"))
    pid = str(m["id"])
    img = None
    u = url_imagjin(m)
    if u and disc:
        dest = IMGDIR / f"{pid}.jpg"
        if discjame(u, dest):
            img = f"assets/ig/{pid}.jpg"
    elif u:
        img = u
    item = {
        "id": f"ig-{pid}",
        "src": "ig",
        "date": str(m.get("timestamp", ""))[:10],
        "link": m.get("permalink"),
        "img": img,
        "fur": {"t": titul or "Rêt Furlane", "x": test},
    }
    # Une traduzion taliane zontade a man e reste / Una traduzione italiana aggiunta a mano resta
    if vecje and vecje.get("it"):
        item["it"] = vecje["it"]
    return item


def inzorne(posts, disc=True):
    IMGDIR.mkdir(parents=True, exist_ok=True)
    try:
        dati = json.loads(DATA.read_text(encoding="utf-8"))
    except FileNotFoundError:
        dati = []
    manuai = [n for n in dati if n.get("src") != "ig"]
    vecjis = {n["id"]: n for n in dati if n.get("src") == "ig"}

    gnovis = []
    for m in posts:
        cap = (m.get("caption") or "").lower()
        if any(k in cap for k in ESCLUDI):
            continue
        gnovis.append(gnove_novitat(m, vecjis.get(f"ig-{m['id']}"), disc))

    # Post plui vecjos de finestre lete: si tegnin. Post te finestre che no son plui su Instagram: si gjavin.
    plui_vieli = min((str(m.get("timestamp", ""))[:10] for m in posts), default="")
    ids = {n["id"] for n in gnovis}
    for vid, v in vecjis.items():
        if vid not in ids and plui_vieli and v.get("date", "") < plui_vieli:
            gnovis.append(v)

    dut = sorted(manuai + gnovis, key=lambda n: n.get("date", ""), reverse=True)
    nissun_cambi = json.dumps(dut, sort_keys=True) == json.dumps(dati, sort_keys=True)
    if not nissun_cambi:
        DATA.write_text(json.dumps(dut, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    # Gjave lis imagjins che no coventin plui / Rimuove le immagini non più usate
    dopradis = {pathlib.Path(n["img"]).name for n in dut if n.get("img", "") and str(n["img"]).startswith("assets/ig/")}
    for f in IMGDIR.glob("*.jpg"):
        if f.name not in dopradis:
            f.unlink()

    n_ig = sum(1 for n in dut if n.get("src") == "ig")
    print(f"Novitâts: {len(dut)} in dut ({n_ig} di Instagram, {len(manuai)} a man)."
          + ("" if not nissun_cambi else " Nissun cambiament."))


def rinnove_token(token):
    """Dome pai token dal Instagram login. Cul Unified login nol stampe nuie e nol cambie nuie."""
    try:
        r = get_json("https://graph.instagram.com/refresh_access_token",
                     {"grant_type": "ig_refresh_token", "access_token": token})
    except ErorAPI:
        print("Token no rinovabil cun chest sisteme (Unified login): nol covente.", file=sys.stderr)
        return
    nuf = r.get("access_token")
    if not nuf:
        print("Nissun token gnûf.", file=sys.stderr)
        return
    giorni = int(r.get("expires_in", 0)) // 86400
    print(f"Token rinovât, al scjât ca di {giorni} dîs.", file=sys.stderr)
    print(nuf)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--mock", help="file JSON cun post fints (stes formât de API)")
    ap.add_argument("--rinnove-token", action="store_true")
    a = ap.parse_args()

    if a.mock:
        posts = json.loads(pathlib.Path(a.mock).read_text(encoding="utf-8")).get("data", [])
        inzorne(posts, disc=False)
        return
    token = os.environ.get("IG_TOKEN", "").strip()
    if not token:
        ferme("Al mancje IG_TOKEN.")
    if a.rinnove_token:
        rinnove_token(token)
        return
    try:
        posts = lei_post(token)
    except ErorAPI as e:
        ferme(str(e))
    inzorne(posts)


if __name__ == "__main__":
    main()
