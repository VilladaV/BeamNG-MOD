"""
Build the HD verified motorcycle catalog (GP Bikes + BeamNG.drive) and TuCarro
motorcycle market profiles from the 4 profiled shards in scratch/.

v2 HD Pipeline:
  - Uses 1280px Wikipedia/Wikimedia Commons photography for standard, classic,
    superbike, supermoto, and race bikes (matching the sharpness of the Cars tab).
  - Uses PIL-verified full-HD original URLs (`murl`, >= 720px wide, HTTP 200,
    no expiring CDN tokens, no game-mod screenshots, no watermarks) for
    Brazilian custom/grau builds and modern race liveries.
  - Gives each Brazilian custom build (Start 160 No Pelo / Na Chapa / Branca /
    Natalina / Pipoko / Desmiolada, Titan 160 244, 150 Montadinha de BH, XRE 300
    ROCAM / Natal / ADV Sacada, XT 660 ROCAM / Desacato, Crosser Depenada, etc.)
    a distinct custom-styled query and rejects stock dealership brochures.

Outputs:
  - src/data/motosCatalog.json
  - src/data/motoMarketProfiles.json
  - public/thumbnails/motos/* (BeamNG in-game previews)
"""

from __future__ import annotations

import concurrent.futures
import html
import io
import json
import re
import threading
import urllib.parse
import urllib.request
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from PIL import Image

WORKSPACE = Path(r"C:\Users\johan\orca\workspaces\GlobalBerrs\BeamNG")
SCRATCH = Path(
    r"C:\Users\johan\.gemini\antigravity-cli\brain\6e4d0edc-c889-4359-a7f7-1a68e2c77300\scratch"
)
BNG_MODS_DIR = Path(r"C:\Users\johan\AppData\Local\BeamNG\BeamNG.drive\current\mods")
MOTO_THUMBS_DIR = WORKSPACE / "public" / "thumbnails" / "motos"
HD_CACHE_PATH = SCRATCH / "motos_hd_cache_v2.json"

USER_AGENT = "BeamNGModsCatalog/1.7.1 (https://beamng-mods-villadav-2026.web.app)"
BROWSER_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)

# Hand-crafted distinct pt-br queries for every Brazilian / custom build so
# each CG 160, Titan 160, XRE 300, XT 660, etc. looks visibly different!
BRAZILIAN_CUSTOM_QUERIES: dict[str, list[str]] = {
    "gpb-150-montadinha-de-bh": [
        "CG 150 montadinha de BH grau",
        "Honda 150 montadinha Belo Horizonte rodas",
    ],
    "gpb-ml-montadinha-do-descatoj": [
        "Honda ML 125 montadinha modificada",
        "ML 125 preparada grau Brasil",
    ],
    "gpb-start-160-branca-desa244j": [
        "Start 160 branca 244 grau chave",
        "Honda CG 160 Start branca montadinha",
    ],
    "gpb-start-160-na-chapa": [
        "Start 160 na chapa rebaixada grau",
        "CG 160 na chapa escapamento estralador",
    ],
    "gpb-start-160-no-pelo-244": [
        "Start 160 no pelo 244 grau",
        "CG 160 Start sem retrovisor rabeta 244",
    ],
    "gpb-start-160-no-pelo-natalina": [
        "CG 160 Start role de natal luzes pisca",
        "moto 160 natalina role de natal grau",
    ],
    "gpb-start-160-nos-pipoko": [
        "Start 160 escapamento fortuna estralador grau",
        "CG 160 Start cortando giro pipoco escapamento",
    ],
    "gpb-start-160-2025-no-desacato": [
        "CG 160 Start 2025 modificada grau 244",
        "nova Start 160 2025 montadinha",
    ],
    "gpb-start-160-no-desacato": [
        "Start 160 no desacato 244 grau",
        "Start 160 montadinha escapamento esportivo",
    ],
    "gpb-start-da-live": [
        "Start 160 montadinha projeto personalizada",
        "CG 160 Start customizada roda liga leve",
    ],
    "gpb-start-desmiolada": [
        "CG 160 Start depenada sem carenagem grau",
        "Start 160 pelada montadinha 244",
    ],
    "gpb-start-no-modelin-brasileiro": [
        "Start 160 montadinha estilo brasileiro 244",
        "CG 160 Start personalizada rodas cromadas",
    ],
    "gpb-titan-160-modelo-244": [
        "Titan 160 244 grau empinando",
        "Honda CG 160 Titan 244 personalizada",
    ],
    "gpb-titan-160-no-modelin": [
        "Titan 160 montadinha chave escapamento",
        "CG 160 Titan modificada Brasil",
    ],
    "gpb-titan-no-modelin-244": [
        "Titan 160 montadinha roda dourada 244",
        "CG 160 Titan vermelha montadinha grau",
    ],
    "gpb-pop-110-maladaa": [
        "Honda Pop 110i montadinha grau 244",
        "Pop 110 modificada rebaixada rodas",
    ],
    "gpb-crosser-depenada": [
        "Yamaha Crosser 150 depenada grau 244",
        "XTZ 150 Crosser sem carenagem modificada",
    ],
    "gpb-dt-200r-maladinhaa": [
        "Yamaha DT 200R grau preparada 244",
        "Yamaha DT 200R restaurada escapamento",
    ],
    "gpb-calibmatic-200": [
        "Yamaha DT 175 Calibmatic Colombia",
        "Yamaha DT 175 modificada restaurada",
    ],
    "gpb-lander-250-do-j": [
        "Yamaha Lander 250 grau 244 montadinha",
        "XTZ 250 Lander modificada supermoto",
    ],
    "gpb-sahara-300-no-artigo": [
        "Honda Sahara 300 modificada grau 244",
        "Honda XRE 300 Sahara personalizada",
    ],
    "gpb-xre-300-adv-j": [
        "Honda XRE 300 Adventure personalizada",
        "Honda XRE 300 Rally modificada",
    ],
    "gpb-xre-300-adv-sacada": [
        "Honda XRE 300 grau 244 empinando",
        "XRE 300 montadinha escapamento esportivo",
    ],
    "gpb-xre-dos-rocam": [
        "Honda XRE 300 ROCAM PMESP policia militar",
        "moto ROCAM XRE 300 policia Sao Paulo",
    ],
    "gpb-xre-modelao-d-natal-j": [
        "XRE 300 role de natal luzes grau",
        "Honda XRE 300 natalina 244",
    ],
    "gpb-xt-660-dos-rocam": [
        "Yamaha XT 660R ROCAM PMESP policia militar",
        "Yamaha XT 660 policia ROCAM",
    ],
    "gpb-xt-660-no-desacato": [
        "Yamaha XT 660R grau 244 escapamento",
        "XT 660 meiota chave 244 Brasil",
    ],
    "gpb-f800-natalina-j": [
        "BMW F800 GS role de natal grau 244",
        "BMW F 800 GS personalizada escapamento grau",
    ],
    "gpb-r1200-do-desacato": [
        "BMW R1200 GS grau 244 escapamento",
        "BMW R 1200 GS personalizada Brasil",
    ],
    "gpb-tigger-no-modelao-natal-j": [
        "Triumph Tiger 900 grau 244 role de natal",
        "Triumph Tiger 800 900 personalizada grau",
    ],
    "gpb-tigger-sport-660-j": [
        "Triumph Tiger Sport 660 motorcycle",
        "Triumph Tiger Sport 660 Brasil",
    ],
    "gpb-twin-do-desacato": [
        "Honda Africa Twin 1100 grau 244 Brasil",
        "Honda CRF1100L Africa Twin personalizada",
    ],
    "gpb-xj6-no-desacato-j": [
        "Yamaha XJ6 so o cano grau 244",
        "Yamaha XJ6 N personalizada escapamento",
    ],
    "gpb-mt-07-desacato-244-jota": [
        "Yamaha MT 07 so o cano grau 244",
        "Yamaha MT-07 personalizada escapamento Akrapovic",
    ],
    "gpb-tracer-900-desacato-j": [
        "Yamaha Tracer 900 GT grau 244 Brasil",
        "Yamaha Tracer 900 personalizada escapamento",
    ],
    "gpb-bebekmodifktm130cc": [
        "bebek modif grasstrack KTM 130cc",
        "grasstrack bebek modif 4 tak KTM",
    ],
    "gpb-bebekmodifyz130cc": [
        "bebek modif grasstrack Yamaha YZ 130cc",
        "grasstrack bebek modif Yamaha YZ",
    ],
}

# Domains that MUST NEVER be used (game mods, watermarks, expiring signed URLs, ecommerce parts)
BLOCKED_DOMAINS = (
    "gta5-mods.com",
    "gtaall.com",
    "gtainside.com",
    "modland.net",
    "arikai.com",
    "mxb-mods.com",
    "gpb-mods.com",
    "gp-bikes.com",
    "piboso.com",
    "steamcommunity.com",
    "steamuserimages",
    "nexusmods.com",
    "roblox.com",
    "sketchfab.com",
    "turbosquid.com",
    "cgtrader.com",
    "renderhub.com",
    "shutterstock.com",
    "gettyimages.",
    "alamy.com",
    "123rf.com",
    "dreamstime.com",
    "istockphoto.com",
    "depositphotos.com",
    "vecteezy.com",
    "stock.adobe.com",
    "freepik.com",
    "fbcdn.net",
    "cdninstagram.com",
    "instagram.com",
    "tiktokcdn",
    "mercadolivre.com",
    "mercadolibre.com",
    "mlstatic.com",
    "shopee.",
    "aliexpress.",
    "amazon.",
    "ebayimg.com",
    "walmartimages.",
    "mm.bing.net",
)

# Stock press / official brochure domains to skip for Brazilian custom mods so we get real modified builds
BR_PRESS_DOMAINS = (
    "motonewsbrasil.com",
    "motoo.com.br",
    "honda.com.br",
    "yamaha-motor.com.br",
    "bmwmottorad",
    "bmw-motorrad.com.br",
    "triumphmotorcycles.com.br",
    "webmotors.com.br",
    "icarros.com.br",
)

BAD_TITLE_WORDS = (
    "logo",
    "emblem",
    "badge",
    "icon",
    "flag",
    "map",
    "diagram",
    "schema",
    "chart",
    "graph",
    "signature",
    "stamp",
    "poster",
    "brochure",
    "manual",
    "helmet",
    "trophy",
    "podium",
    "portrait",
    "crash",
    "accident",
    "wreck",
    "speedometer",
    "dashboard",
    "instrument",
    "gta 5",
    "gta5",
    "gta v",
    "gta sa",
    "san andreas",
    "fivem",
    "gp bikes",
    "mx bikes",
    "beamng",
    "ride 4",
    "ride 5",
    "motogp 23",
    "motogp 24",
    "assetto corsa",
    "cr-v",
    "civic",
    "accord",
    "prologue",
    "pilot",
    "odyssey",
    "ridgeline",
    "hr-v",
    "wr-v",
    "sedan",
    "hatchback",
    "suv",
    "pickup",
    "wallpaper",
    "vector",
    "clipart",
    "coloring",
    "sticker",
    "decal",
    "ficha tecnica",
    "capacete",
    "kit grafico",
    "adesivo",
)

cache_lock = threading.Lock()


def load_cache() -> dict[str, Any]:
    if HD_CACHE_PATH.exists():
        try:
            return json.loads(HD_CACHE_PATH.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}


def save_cache(cache: dict[str, Any]) -> None:
    HD_CACHE_PATH.write_text(
        json.dumps(cache, indent=2, ensure_ascii=False), encoding="utf-8"
    )


def aspect_bucket(w: int, h: int) -> tuple[str, int, int]:
    if w <= 0 or h <= 0:
        return ("medium", 4, 3)
    ratio = w / h
    if ratio >= 1.48:
        return ("wide", 16, 10)
    if ratio >= 1.15:
        return ("medium", 4, 3)
    if ratio >= 0.88:
        return ("square", 1, 1)
    return ("tall", 3, 4)


def clean_tokens(text: str) -> list[str]:
    stop = {
        "the",
        "and",
        "for",
        "moto",
        "motorcycle",
        "bike",
        "edition",
        "special",
        "racing",
        "team",
        "supermoto",
        "street",
        "sport",
        "mod",
        "replica",
        "custom",
        "factory",
        "worldsbk",
        "worldssp",
        "motogp",
        "bsb",
        "wsbk",
        "brasil",
        "grau",
        "244",
    }
    toks = re.findall(r"[a-z0-9]{2,}", text.lower())
    return [t for t in toks if t not in stop and not re.fullmatch(r"(19|20)\d{2}", t)]


def is_blocked_url(url: str, skip_br_press: bool = False) -> bool:
    u = url.lower()
    if not u.startswith("https://"):
        return True
    if any(b in u for b in BLOCKED_DOMAINS):
        return True
    if skip_br_press and any(p in u for p in BR_PRESS_DOMAINS):
        return True
    # Only allow crisp 1280x720 maxresdefault on YouTube (no black-barred hqdefault or tiny oar2)
    if "ytimg.com" in u and "maxresdefault.jpg" not in u:
        return True
    # Avoid tiny Pinterest crops
    if "pinimg.com" in u and any(s in u for s in ("/236x/", "/474x/", "/170x/")):
        return True
    return False


def probe_hd_image(url: str, min_w: int = 720, min_h: int = 440) -> tuple[int, int] | None:
    """Download image bytes without Referer and verify true pixel dimensions via Pillow."""
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": BROWSER_UA,
            "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=7) as resp:
            if resp.status != 200:
                return None
            ct = (resp.headers.get("Content-Type") or "").lower()
            if "image/" not in ct or "svg" in ct or "gif" in ct:
                return None
            # Read up to 600KB (enough for header + size verification, fast)
            data = resp.read(600_000)
            if len(data) < 26_000:
                return None
        with Image.open(io.BytesIO(data)) as im:
            w, h = im.size
        if w < min_w or h < min_h:
            return None
        ratio = w / h if h else 1.0
        if ratio < 0.65 or ratio > 2.25:
            return None
        return (w, h)
    except Exception:
        return None


def search_wikipedia_main_image(query: str, lang: str = "en") -> list[dict[str, Any]]:
    """Fetch 1280px Wikipedia main article image (same high quality as Cars tab)."""
    url = f"https://{lang}.wikipedia.org/w/api.php?" + urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrsearch": query,
            "gsrlimit": "3",
            "prop": "pageimages",
            "pithumbsize": "1280",
            "pilicense": "any",
        }
    )
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="ignore"))
    except Exception:
        return []

    pages = list(data.get("query", {}).get("pages", {}).values())
    pages.sort(key=lambda p: p.get("index", 999))
    results: list[dict[str, Any]] = []
    for p in pages:
        title = str(p.get("title", ""))
        if any(bad in title.lower() for bad in BAD_TITLE_WORDS):
            continue
        thumb = p.get("thumbnail") or {}
        src = str(thumb.get("source") or "")
        w = int(thumb.get("width") or 0)
        h = int(thumb.get("height") or 0)
        if not src.startswith("https://") or src.lower().endswith(".svg") or w < 640 or h < 400:
            continue
        ratio = w / h if h else 1.0
        if ratio < 0.65 or ratio > 2.25:
            continue
        results.append(
            {
                "url": src,
                "width": w,
                "height": h,
                "score": 100 - int(p.get("index", 0)) * 5,
                "source": f"wiki-{lang}",
                "title": title,
            }
        )
    return results


def search_commons_hd(query: str, brand: str, model_hint: str, limit: int = 8) -> list[dict[str, Any]]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrnamespace": "6",
            "gsrsearch": query,
            "gsrlimit": "18",
            "prop": "imageinfo",
            "iiprop": "url|size|mime",
            "iiurlwidth": "1280",
        }
    )
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="ignore"))
    except Exception:
        return []

    pages = list(data.get("query", {}).get("pages", {}).values())
    pages.sort(key=lambda p: p.get("index", 999))

    brand_low = brand.lower()
    model_tokens = set(clean_tokens(model_hint))
    results: list[dict[str, Any]] = []
    seen_urls: set[str] = set()

    for p in pages:
        title = str(p.get("title", ""))
        t_low = title.lower()
        if any(bad in t_low for bad in BAD_TITLE_WORDS):
            continue
        infos = p.get("imageinfo") or []
        if not infos:
            continue
        ii = infos[0]
        mime = str(ii.get("mime", "")).lower()
        if mime not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w = int(ii.get("width") or 0)
        h = int(ii.get("height") or 0)
        if w < 720 or h < 450:
            continue
        ratio = w / h if h else 1.0
        if ratio < 0.65 or ratio > 2.25:
            continue
        thumb_url = ii.get("thumburl") or ii.get("url") or ""
        if not thumb_url or thumb_url in seen_urls:
            continue

        tok_hits = sum(1 for tok in model_tokens if tok in t_low)
        has_brand = brand_low in t_low
        if tok_hits == 0 and not has_brand:
            continue
        # Guard multi-vehicle brands so cars never sneak in
        if brand_low in ("honda", "bmw", "suzuki", "peugeot", "yamaha") and tok_hits == 0:
            continue

        seen_urls.add(thumb_url)
        tw = int(ii.get("thumbwidth") or w)
        th = int(ii.get("thumbheight") or h)
        results.append(
            {
                "url": thumb_url,
                "width": tw,
                "height": th,
                "score": tok_hits * 15 + (8 if has_brand else 0) + (4 if tw >= 1000 else 0),
                "source": "commons",
                "title": title,
            }
        )

    results.sort(key=lambda r: r["score"], reverse=True)
    return results[:limit]


def search_bing_hd_murls(
    query: str,
    brand: str,
    model_hint: str,
    brazil_mode: bool = False,
    skip_br_press: bool = False,
    limit: int = 5,
) -> list[dict[str, Any]]:
    """Fetch Bing Large image results and verify actual full-HD `murl` images via PIL."""
    params = {
        "q": query,
        "first": "1",
        "count": "24",
        "mmasync": "1",
        "qft": "+filterui:photo-photo+filterui:imagesize-large",
    }
    if brazil_mode:
        params["setlang"] = "pt-br"
        params["cc"] = "BR"

    url = "https://www.bing.com/images/async?" + urllib.parse.urlencode(params)
    headers = {
        "User-Agent": BROWSER_UA,
        "Accept-Language": "pt-BR,pt;q=0.9,es;q=0.8"
        if brazil_mode
        else "en-US,en;q=0.9",
    }
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            body = resp.read().decode("utf-8", errors="ignore")
    except Exception:
        return []

    brand_low = brand.lower()
    model_tokens = set(clean_tokens(model_hint))
    raw_candidates: list[dict[str, Any]] = []
    seen: set[str] = set()

    for m_raw in re.findall(r'm="([^"]+)"', body):
        try:
            obj = json.loads(html.unescape(m_raw))
        except Exception:
            continue
        murl = str(obj.get("murl") or "").strip()
        title = str(obj.get("t") or "").strip()
        purl = str(obj.get("purl") or "").strip()
        if not murl or murl in seen or is_blocked_url(murl, skip_br_press=skip_br_press):
            continue
        text_low = f"{title} {purl} {murl}".lower()
        if any(bad in text_low for bad in BAD_TITLE_WORDS):
            continue

        tok_hits = sum(1 for tok in model_tokens if tok in text_low)
        has_brand = brand_low in text_low
        if tok_hits == 0 and not has_brand:
            continue
        if brand_low in ("honda", "bmw", "suzuki", "yamaha") and tok_hits == 0:
            continue

        seen.add(murl)
        score = tok_hits * 12 + (6 if has_brand else 0)
        if "i.pinimg.com/originals" in murl.lower():
            score += 8
        elif "maxresdefault.jpg" in murl.lower():
            score += 6
        if brazil_mode and any(
            k in text_low
            for k in ("244", "grau", "montadinha", "chapa", "pelo", "rocam", "natal", "depenada", "chave", "pipoco", "so o cano", "só o cano")
        ):
            score += 12

        raw_candidates.append({"url": murl, "title": title, "score": score})

    raw_candidates.sort(key=lambda r: r["score"], reverse=True)

    verified: list[dict[str, Any]] = []
    # Probe top candidates until we have `limit` verified HD images
    for cand in raw_candidates[:14]:
        dims = probe_hd_image(cand["url"], min_w=720, min_h=440)
        if not dims:
            continue
        w, h = dims
        verified.append(
            {
                "url": cand["url"],
                "width": w,
                "height": h,
                "score": cand["score"] + (6 if w >= 1000 else 0),
                "source": "hd-web",
                "title": cand["title"],
            }
        )
        if len(verified) >= limit:
            break

    return verified


def fetch_hd_photos_for_moto(item: dict[str, Any], cache: dict[str, Any]) -> list[dict[str, Any]]:
    moto_id = item["id"]
    with cache_lock:
        cached = cache.get(moto_id)
        if cached and len(cached) >= 2 and all(c.get("width", 0) >= 720 for c in cached[:2]):
            return cached

    brand = item["brand"]
    display_name = item["displayName"]
    photo_q = item.get("photoQuery") or display_name
    fallback_q = item.get("fallbackPhotoQuery") or display_name
    custom_br_queries = BRAZILIAN_CUSTOM_QUERIES.get(moto_id)

    candidates: list[dict[str, Any]] = []
    seen: set[str] = set()

    def add_all(items: list[dict[str, Any]]) -> None:
        for c in items:
            if c["url"] not in seen:
                seen.add(c["url"])
                candidates.append(c)

    if custom_br_queries:
        # Step 1: Strictly real-life modified Brazilian HD photos (rejecting stock dealership press renders)
        for q in custom_br_queries:
            if len(candidates) >= 5:
                break
            add_all(
                search_bing_hd_murls(
                    q,
                    brand,
                    display_name,
                    brazil_mode=True,
                    skip_br_press=True,
                    limit=4,
                )
            )
        # Step 2: Relax press filter ONLY if < 2 verified HD custom photos were found
        if len(candidates) < 2:
            add_all(
                search_bing_hd_murls(
                    f"{display_name} personalizada moto",
                    brand,
                    display_name,
                    brazil_mode=True,
                    skip_br_press=False,
                    limit=4,
                )
            )
        # Step 3: Supplement with Commons HD photo only as secondary gallery angle
        if len(candidates) < 4:
            add_all(search_commons_hd(fallback_q, brand, display_name, limit=3))
    else:
        # International / Superbike / MotoGP / WSBK / Supermoto / Classic / Electric
        is_race_livery = any(
            k in (item.get("customTag", "") + " " + photo_q).lower()
            for k in ("wsbk", "worldsbk", "worldssp", "bsb", "motogp", "motoe", "moto2", "moto3", "supermoto")
        )
        if is_race_livery:
            # Specific race liveries & 2024 teams: verified HD web + Commons race photos
            add_all(search_commons_hd(photo_q, brand, display_name, limit=4))
            if len(candidates) < 4:
                add_all(
                    search_bing_hd_murls(
                        f"{photo_q} motorcycle",
                        brand,
                        display_name,
                        brazil_mode=False,
                        limit=4,
                    )
                )
            if len(candidates) < 4:
                add_all(search_commons_hd(fallback_q, brand, display_name, limit=4))
        else:
            # Street / Classic / Adventure / Superbike: Wikipedia 1280px + Commons 1280px FIRST (just like Cars!)
            add_all(search_wikipedia_main_image(fallback_q, lang="en"))
            add_all(search_commons_hd(fallback_q, brand, display_name, limit=6))
            if len(candidates) < 4 and photo_q.lower() != fallback_q.lower():
                add_all(search_commons_hd(photo_q, brand, display_name, limit=4))
            if len(candidates) < 3:
                add_all(
                    search_bing_hd_murls(
                        f"{photo_q} motorcycle",
                        brand,
                        display_name,
                        brazil_mode=False,
                        limit=4,
                    )
                )
            if len(candidates) < 2:
                add_all(
                    search_bing_hd_murls(
                        f"{fallback_q} motorcycle",
                        brand,
                        display_name,
                        brazil_mode=False,
                        limit=4,
                    )
                )

    # Final fallback if a very rare/obscure bike still has 0 verified HD images
    if not candidates:
        add_all(search_wikipedia_main_image(display_name, lang="en"))
        add_all(search_commons_hd(display_name, brand, display_name, limit=4))
    if not candidates:
        add_all(
            search_bing_hd_murls(
                f"{display_name} moto",
                brand,
                display_name,
                brazil_mode=bool(custom_br_queries),
                skip_br_press=False,
                limit=4,
            )
        )

    with cache_lock:
        cache[moto_id] = candidates[:8]
    return candidates[:8]


def extract_beamng_moto_preview(source_name: str, moto_id: str) -> str | None:
    zip_path = BNG_MODS_DIR / source_name
    if not zip_path.exists():
        return None
    MOTO_THUMBS_DIR.mkdir(parents=True, exist_ok=True)
    try:
        with zipfile.ZipFile(zip_path, "r") as zf:
            img_candidates = [
                n
                for n in zf.namelist()
                if n.lower().startswith("vehicles/")
                and n.lower().endswith((".jpg", ".jpeg", ".png"))
                and any(
                    k in Path(n).name.lower()
                    for k in ("default", "preview", "thumb", "stock", "base", "street")
                )
            ]
            if not img_candidates:
                img_candidates = [
                    n
                    for n in zf.namelist()
                    if n.lower().startswith("vehicles/")
                    and n.lower().endswith((".jpg", ".jpeg", ".png"))
                    and "texture" not in n.lower()
                    and "skin" not in n.lower()
                ]
            if img_candidates:
                chosen = sorted(
                    img_candidates,
                    key=lambda x: (0 if "default" in x.lower() else 1, len(x)),
                )[0]
                ext = Path(chosen).suffix.lower()
                out_name = f"{moto_id}{ext}"
                out_path = MOTO_THUMBS_DIR / out_name
                out_path.write_bytes(zf.read(chosen))
                return f"/thumbnails/motos/{out_name}"
    except Exception:
        return None
    return None


def main() -> None:
    raw_list = json.loads((SCRATCH / "motos_raw_all.json").read_text(encoding="utf-8"))
    profiles: dict[str, Any] = {}
    for i in range(4):
        shard_path = SCRATCH / f"motos_out_{i}.json"
        profiles.update(json.loads(shard_path.read_text(encoding="utf-8")))

    merged_items: list[dict[str, Any]] = []
    for raw in raw_list:
        p = profiles[raw["id"]]
        y_min = max(1965, min(2026, int(p["yearMin"])))
        y_max = max(y_min, min(2026, int(p["yearMax"])))
        p_min = max(2_000_000, int(round(int(p["priceMinCop"]) / 500_000) * 500_000))
        p_max = max(p_min + 1_000_000, int(round(int(p["priceMaxCop"]) / 500_000) * 500_000))
        km_min = max(100, int(p["kmMin"]))
        km_max = max(km_min + 1000, int(p["kmMax"]))
        merged_items.append(
            {
                "id": raw["id"],
                "game": raw["game"],
                "rawName": raw["rawName"],
                "sourceName": raw["sourceName"],
                "displayName": str(p["displayName"]).strip(),
                "customTag": str(p.get("customTag") or "").strip(),
                "brand": str(p["brand"]).strip(),
                "cc": max(0, int(p.get("cc") or 0)),
                "bikeStyle": str(p["bikeStyle"]).strip(),
                "tier": str(p["tier"]).strip(),
                "yearMin": y_min,
                "yearMax": y_max,
                "priceMinCop": p_min,
                "priceMaxCop": p_max,
                "kmMin": km_min,
                "kmMax": km_max,
                "trims": list(p.get("trims") or ["Standard", "ABS"])[:3],
                "transmissions": list(p.get("transmissions") or ["Mecánica"]),
                "fuels": list(p.get("fuels") or ["Gasolina"]),
                "photoQuery": str(p.get("photoQuery") or p["displayName"]).strip(),
                "fallbackPhotoQuery": str(p.get("fallbackPhotoQuery") or p["displayName"]).strip(),
            }
        )

    cache = load_cache()
    print("Fetching & PIL-verifying true HD (>=720px) photos across 220 motorcycles...")
    photo_pools: dict[str, list[dict[str, Any]]] = {}

    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
        fut_map = {ex.submit(fetch_hd_photos_for_moto, m, cache): m["id"] for m in merged_items}
        done_count = 0
        for fut in concurrent.futures.as_completed(fut_map):
            mid = fut_map[fut]
            try:
                photo_pools[mid] = fut.result()
            except Exception as e:
                print(f"  WARN {mid}: {e}")
                photo_pools[mid] = []
            done_count += 1
            if done_count % 25 == 0 or done_count == len(merged_items):
                print(f"  Progress: {done_count}/{len(merged_items)}")
                with cache_lock:
                    save_cache(cache)

    save_cache(cache)

    # Deduplicate primary photos across variants so every card shows a unique HD photo
    used_primary: set[str] = set()
    motos_catalog_list: list[dict[str, Any]] = []
    market_profiles_out: dict[str, Any] = {}

    zero_photo_ids: list[str] = []
    source_counts: dict[str, int] = {}
    widths: list[int] = []

    for m in merged_items:
        pool = photo_pools.get(m["id"], [])
        if not pool:
            zero_photo_ids.append(m["id"])

        chosen_idx = 0
        for idx, cand in enumerate(pool):
            if cand["url"] not in used_primary:
                chosen_idx = idx
                break

        ordered_pool = (
            [pool[chosen_idx]] + [c for i, c in enumerate(pool) if i != chosen_idx]
            if pool
            else []
        )
        primary = ordered_pool[0] if ordered_pool else None
        if primary:
            used_primary.add(primary["url"])
            src = primary.get("source", "unknown")
            source_counts[src] = source_counts.get(src, 0) + 1
            widths.append(int(primary.get("width") or 0))

        real_img = primary["url"] if primary else ""
        gallery_urls = [c["url"] for c in ordered_pool[:4]]
        ar_name, ar_w, ar_h = aspect_bucket(
            primary["width"] if primary else 1280,
            primary["height"] if primary else 853,
        )

        game_preview = None
        if m["game"] == "BeamNG.drive":
            game_preview = extract_beamng_moto_preview(m["sourceName"], m["id"])

        entry: dict[str, Any] = {
            "id": m["id"],
            "sourceName": m["sourceName"],
            "game": m["game"],
            "displayName": m["displayName"],
            "brand": m["brand"],
            "cc": m["cc"],
            "bikeStyle": m["bikeStyle"],
            "yearRange": [m["yearMin"], m["yearMax"]],
            "realImageUrl": real_img,
            "galleryUrls": gallery_urls,
            "aspectRatio": ar_name,
            "aspectWidth": ar_w,
            "aspectHeight": ar_h,
        }
        if m["customTag"]:
            entry["customTag"] = m["customTag"]
        if game_preview:
            entry["gamePreviewUrl"] = game_preview

        motos_catalog_list.append(entry)

        market_profiles_out[m["id"]] = {
            "tier": m["tier"],
            "cc": m["cc"],
            "bikeStyle": m["bikeStyle"],
            "yearMin": m["yearMin"],
            "yearMax": m["yearMax"],
            "priceMinCop": m["priceMinCop"],
            "priceMaxCop": m["priceMaxCop"],
            "kmMin": m["kmMin"],
            "kmMax": m["kmMax"],
            "trims": m["trims"],
            "transmissions": m["transmissions"],
            "fuels": m["fuels"],
        }

    motos_catalog_list.sort(
        key=lambda x: (x["brand"].lower(), x["displayName"].lower(), x.get("customTag", "").lower())
    )

    gp_count = sum(1 for x in motos_catalog_list if x["game"] == "GP Bikes")
    bng_count = sum(1 for x in motos_catalog_list if x["game"] == "BeamNG.drive")
    custom_br_count = sum(1 for x in motos_catalog_list if x.get("customTag"))

    catalog_payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "stats": {
            "totalMotos": len(motos_catalog_list),
            "gpBikesMotos": gp_count,
            "beamngMotos": bng_count,
            "withCustomTag": custom_br_count,
        },
        "motos": motos_catalog_list,
    }

    (WORKSPACE / "src" / "data" / "motosCatalog.json").write_text(
        json.dumps(catalog_payload, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    (WORKSPACE / "src" / "data" / "motoMarketProfiles.json").write_text(
        json.dumps(market_profiles_out, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    avg_w = sum(widths) / max(1, len(widths))
    min_w_found = min(widths) if widths else 0
    avg_gal = sum(len(x["galleryUrls"]) for x in motos_catalog_list) / max(1, len(motos_catalog_list))
    print(f"\nDONE! Built HD motosCatalog.json ({len(motos_catalog_list)} motos)")
    print(f"  Primary sources: {source_counts}")
    print(f"  Avg primary width: {avg_w:.0f}px (min: {min_w_found}px)")
    print(f"  Unique primaries: {len(used_primary)}/{len(motos_catalog_list)}")
    print(f"  Zero-photo IDs ({len(zero_photo_ids)}): {zero_photo_ids}")
    print(f"  Avg gallery photos/moto: {avg_gal:.2f}")


if __name__ == "__main__":
    main()
