"""
Build the verified motorcycle catalog (GP Bikes + BeamNG.drive) and TuCarro
motorcycle market profiles from the 4 profiled shards in scratch/.

Outputs:
  - src/data/motosCatalog.json
  - src/data/motoMarketProfiles.json
  - public/thumbnails/motos/* (BeamNG in-game previews where present)
"""

from __future__ import annotations

import concurrent.futures
import html
import json
import re
import threading
import urllib.parse
import urllib.request
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

WORKSPACE = Path(r"C:\Users\johan\orca\workspaces\GlobalBerrs\BeamNG")
SCRATCH = Path(
    r"C:\Users\johan\.gemini\antigravity-cli\brain\6e4d0edc-c889-4359-a7f7-1a68e2c77300\scratch"
)
BNG_MODS_DIR = Path(r"C:\Users\johan\AppData\Local\BeamNG\BeamNG.drive\current\mods")
MOTO_THUMBS_DIR = WORKSPACE / "public" / "thumbnails" / "motos"
PHOTO_CACHE_PATH = SCRATCH / "motos_photo_cache.json"

USER_AGENT = "BeamNGModsCatalog/1.7 (https://beamng-mods-villadav-2026.web.app)"
BROWSER_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)

BR_CUSTOM_HINTS = (
    "desacato",
    "244",
    "montadinha",
    "rocam",
    "malada",
    "maladinha",
    "grau",
    "artigo",
    "sacada",
    "natalina",
    "natal",
    "depenada",
    "chapa",
    "do j",
    "modelão",
    "modelao",
    "bebek modif",
    "cabrito",
    "foguete",
    "bololo",
    "puxou",
    "corte",
)

BAD_COMMONS_WORDS = (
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
    "cover",
    "brochure",
    "manual",
    "helmet",
    "trophy",
    "podium",
    "portrait",
    "crash",
    "accident",
    "wreck",
    "engine only",
    "speedometer",
    "dashboard",
    "instrument",
    "cockpit",
    "cr-v",
    "civic",
    "accord",
    "prologue",
    "pilot",
    "odyssey",
    "ridgeline",
    "sedan",
    "hatchback",
    "suv",
    "pickup",
)

BAD_BING_WORDS = (
    "cr-v",
    "civic",
    "accord",
    "prologue",
    "hr-v",
    "wr-v",
    "city sedan",
    "fit ",
    "logo",
    "vector",
    "clipart",
    "coloring",
    "sticker",
    "decal",
    "manual",
    "ficha tecnica",
    "capacete",
    "peça",
    "escapamento avulso",
)

cache_lock = threading.Lock()


def load_cache() -> dict[str, Any]:
    if PHOTO_CACHE_PATH.exists():
        try:
            return json.loads(PHOTO_CACHE_PATH.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}


def save_cache(cache: dict[str, Any]) -> None:
    PHOTO_CACHE_PATH.write_text(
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
    }
    toks = re.findall(r"[a-z0-9]{2,}", text.lower())
    return [t for t in toks if t not in stop and not re.fullmatch(r"(19|20)\d{2}", t)]


def search_commons(query: str, brand: str, model_hint: str, limit: int = 8) -> list[dict[str, Any]]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrnamespace": "6",
            "gsrsearch": query,
            "gsrlimit": "16",
            "prop": "imageinfo",
            "iiprop": "url|size|mime",
            "iiurlwidth": "960",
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

    must_tokens = set(clean_tokens(f"{brand} {model_hint}"))
    results: list[dict[str, Any]] = []
    seen_urls: set[str] = set()

    for p in pages:
        title = str(p.get("title", ""))
        t_low = title.lower()
        if any(bad in t_low for bad in BAD_COMMONS_WORDS):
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
        if w < 480 or h < 320:
            continue
        ratio = w / h if h else 1.0
        if ratio < 0.62 or ratio > 2.35:
            continue
        thumb_url = ii.get("thumburl") or ii.get("url") or ""
        if not thumb_url or thumb_url in seen_urls:
            continue

        # Score relevance by token overlap in filename
        overlap = sum(1 for tok in must_tokens if tok in t_low)
        if overlap == 0:
            continue
        seen_urls.add(thumb_url)
        tw = int(ii.get("thumbwidth") or w)
        th = int(ii.get("thumbheight") or h)
        results.append(
            {
                "url": thumb_url,
                "width": tw,
                "height": th,
                "score": overlap * 10 + (2 if ratio >= 1.15 else 0),
                "source": "commons",
                "title": title,
            }
        )

    results.sort(key=lambda r: r["score"], reverse=True)
    return results[:limit]


def search_bing_images(
    query: str,
    brand: str,
    model_hint: str,
    brazil_mode: bool = False,
    limit: int = 8,
) -> list[dict[str, Any]]:
    params = {
        "q": query,
        "first": "1",
        "count": "20",
        "mmasync": "1",
        "qft": "+filterui:photo-photo+filterui:imagesize-medium",
    }
    if brazil_mode:
        params["setlang"] = "pt-br"
        params["cc"] = "BR"

    url = "https://www.bing.com/images/async?" + urllib.parse.urlencode(params)
    headers = {
        "User-Agent": BROWSER_UA,
        "Accept-Language": "pt-BR,pt;q=0.9,es;q=0.8,en;q=0.7"
        if brazil_mode
        else "en-US,en;q=0.9,es;q=0.8",
    }
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            body = resp.read().decode("utf-8", errors="ignore")
    except Exception:
        return []

    brand_low = brand.lower()
    model_tokens = set(clean_tokens(model_hint))
    results: list[dict[str, Any]] = []
    seen: set[str] = set()

    for m_raw in re.findall(r'm="([^"]+)"', body):
        try:
            obj = json.loads(html.unescape(m_raw))
        except Exception:
            continue
        turl = str(obj.get("turl") or "").strip()
        title = str(obj.get("t") or "").strip()
        purl = str(obj.get("purl") or "").strip()
        if not turl or "mm.bing.net" not in turl:
            continue
        # Skip low-res OIF / tiny AAAA thumbs
        if "id=OIF." in turl or "AAAA&" in turl or turl.endswith("AAAA"):
            continue
        text_low = f"{title} {purl}".lower()
        if any(bad in text_low for bad in BAD_BING_WORDS):
            continue

        # Must match brand or at least one distinctive model token
        tok_hits = sum(1 for tok in model_tokens if tok in text_low)
        has_brand = brand_low in text_low or (brand_low == "ktm" and "ktm" in text_low)
        if not has_brand and tok_hits == 0:
            continue
        # Extra guard for Honda/BMW/Suzuki/Yamaha so cars never sneak in
        if brand_low in ("honda", "bmw", "suzuki", "peugeot") and tok_hits == 0:
            continue

        # Upgrade Bing CDN thumbnail nicely to 760px width while preserving natural aspect
        clean_turl = re.sub(r"&w=\d+|&h=\d+|&c=\d+|&rs=\d+|&p=\d+", "", turl)
        hi_url = f"{clean_turl}&w=760&c=7&rs=1&p=0"
        if hi_url in seen:
            continue
        seen.add(hi_url)

        # Estimate aspect from Bing OIP suffix when available (HaFj=4:3, HaEK=16:9, HaE8=3:2, HaHa=1:1)
        w, h = 760, 506
        if "HaEK" in clean_turl or "HaE7" in clean_turl:
            w, h = 760, 428
        elif "HaFj" in clean_turl or "HaFV" in clean_turl:
            w, h = 760, 570
        elif "HaE8" in clean_turl or "HaFe" in clean_turl:
            w, h = 760, 507
        elif "HaHa" in clean_turl:
            w, h = 640, 640
        elif "HaLH" in clean_turl or "HaJ4" in clean_turl or "HaNK" in clean_turl:
            w, h = 540, 720

        score = tok_hits * 10 + (6 if has_brand else 0)
        if any(k in text_low for k in ("moto", "motorcycle", "superbike", "motogp", "wsbk", "grau", "rocam", "montadinha")):
            score += 4

        results.append(
            {
                "url": hi_url,
                "width": w,
                "height": h,
                "score": score,
                "source": "bing",
                "title": title,
            }
        )

    results.sort(key=lambda r: r["score"], reverse=True)
    return results[:limit]


def is_brazilian_custom(custom_tag: str, raw_name: str, display_name: str) -> bool:
    blob = f"{custom_tag} {raw_name} {display_name}".lower()
    return any(h in blob for h in BR_CUSTOM_HINTS) or any(
        m in display_name.lower()
        for m in ("cg 160", "cg 150", "pop 110", "sahara 300", "xre 300", "lander", "crosser", "ml 125", "calibmatic")
    )


def fetch_photos_for_moto(item: dict[str, Any], cache: dict[str, Any]) -> list[dict[str, Any]]:
    moto_id = item["id"]
    with cache_lock:
        if moto_id in cache and len(cache[moto_id]) >= 2:
            return cache[moto_id]

    brand = item["brand"]
    display_name = item["displayName"]
    custom_tag = item.get("customTag", "")
    raw_name = item.get("rawName", "")
    photo_q = item.get("photoQuery") or display_name
    fallback_q = item.get("fallbackPhotoQuery") or display_name
    br_custom = is_brazilian_custom(custom_tag, raw_name, display_name)

    candidates: list[dict[str, Any]] = []
    seen: set[str] = set()

    def add_all(items: list[dict[str, Any]]) -> None:
        for c in items:
            if c["url"] not in seen:
                seen.add(c["url"])
                candidates.append(c)

    if br_custom:
        # User explicitly wants Brazilian custom-styled photos searched with the nickname first!
        br_q = photo_q if "moto" in photo_q.lower() else f"{photo_q} moto"
        add_all(search_bing_images(br_q, brand, display_name, brazil_mode=True, limit=6))
        if len(candidates) < 4:
            fb_q = fallback_q if "moto" in fallback_q.lower() else f"{fallback_q} moto"
            add_all(search_bing_images(fb_q, brand, display_name, brazil_mode=True, limit=6))
        if len(candidates) < 5:
            add_all(search_commons(fallback_q, brand, display_name, limit=4))
    else:
        # International / race / street / supermoto / classic / electric
        add_all(search_commons(photo_q, brand, display_name, limit=6))
        if len(candidates) < 3 and fallback_q.lower() != photo_q.lower():
            add_all(search_commons(fallback_q, brand, display_name, limit=6))
        if len(candidates) < 4:
            bing_q = photo_q if any(w in photo_q.lower() for w in ("moto", "bike", "scooter", "wsbk", "bsb", "supermoto")) else f"{photo_q} motorcycle"
            add_all(search_bing_images(bing_q, brand, display_name, brazil_mode=False, limit=6))
        if len(candidates) < 3:
            bing_fb = f"{fallback_q} motorcycle"
            add_all(search_bing_images(bing_fb, brand, display_name, brazil_mode=False, limit=6))

    # Last-resort clean fallback if a very obscure bike got 0 hits
    if not candidates:
        add_all(search_bing_images(f"{display_name} motorcycle", brand, display_name, brazil_mode=False, limit=4))
    if not candidates:
        add_all(search_commons(f"{brand} motorcycle", brand, brand, limit=4))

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
                chosen = sorted(img_candidates, key=lambda x: (0 if "default" in x.lower() else 1, len(x)))[0]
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
        shard = json.loads(shard_path.read_text(encoding="utf-8"))
        profiles.update(shard)

    print(f"Loaded {len(raw_list)} raw motos and {len(profiles)} profiled entries.")
    missing = [m["id"] for m in raw_list if m["id"] not in profiles]
    if missing:
        raise RuntimeError(f"Missing profiled IDs: {missing[:10]}")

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
    print("Fetching & verifying photos across 220 motorcycles...")
    photo_pools: dict[str, list[dict[str, Any]]] = {}

    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        fut_map = {ex.submit(fetch_photos_for_moto, m, cache): m["id"] for m in merged_items}
        done_count = 0
        for fut in concurrent.futures.as_completed(fut_map):
            mid = fut_map[fut]
            try:
                photo_pools[mid] = fut.result()
            except Exception as e:
                print(f"  WARN {mid}: {e}")
                photo_pools[mid] = []
            done_count += 1
            if done_count % 40 == 0 or done_count == len(merged_items):
                print(f"  Progress: {done_count}/{len(merged_items)}")
                with cache_lock:
                    save_cache(cache)

    save_cache(cache)

    # Deduplicate primary photos across variants of the same bike model
    used_primary: set[str] = set()
    motos_catalog_list: list[dict[str, Any]] = []
    market_profiles_out: dict[str, Any] = {}

    zero_photo_ids: list[str] = []
    commons_primaries = 0
    bing_primaries = 0

    for m in merged_items:
        pool = photo_pools.get(m["id"], [])
        if not pool:
            zero_photo_ids.append(m["id"])

        # Choose first candidate not yet used as another bike's primary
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
            if primary.get("source") == "commons":
                commons_primaries += 1
            else:
                bing_primaries += 1

        real_img = primary["url"] if primary else ""
        gallery_urls = [c["url"] for c in ordered_pool[:4]]
        ar_name, ar_w, ar_h = aspect_bucket(
            primary["width"] if primary else 760,
            primary["height"] if primary else 507,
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

    # Sort gallery nicely alphabetically by brand + displayName + customTag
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

    print(f"\nDONE! Built motosCatalog.json ({len(motos_catalog_list)} motos: {gp_count} GP Bikes + {bng_count} BeamNG)")
    print(f"  Primaries -> Wikimedia Commons: {commons_primaries} | Bing CDN: {bing_primaries}")
    print(f"  Unique primaries: {len(used_primary)}/{len(motos_catalog_list)}")
    print(f"  Zero-photo IDs ({len(zero_photo_ids)}): {zero_photo_ids}")
    avg_gal = sum(len(x["galleryUrls"]) for x in motos_catalog_list) / max(1, len(motos_catalog_list))
    print(f"  Avg gallery photos/moto: {avg_gal:.2f}")


if __name__ == "__main__":
    main()
