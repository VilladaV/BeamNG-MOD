"""
Targeted HD photo repair for all 75 auditor-flagged motorcycles from
motos_fixes_0.json + motos_fixes_1.json.

Applies strict domain/title guards (no parts stores, no diecast 1:12 toys,
no game screenshots, no stock press renders for Brazilian custom builds,
no unrelated Wikipedia articles) and PIL-verifies every replacement photo.
"""

from __future__ import annotations

import concurrent.futures
import html
import json
import re
import sys
import threading
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_motos_catalog as bmc

SCRATCH = bmc.SCRATCH

EXTRA_BLOCKED_DOMAINS = (
    "susercontent.com",
    "chapam.",
    "loja.",
    "mtgescapamentos",
    "ixomodels",
    "minichamps",
    "carmodel.com",
    "modelissimo",
    "olx.com.br",
    "carro.blog.br",
    "motoragora.com.br",
    "motos.net.br",
    "motonline.com.br",
    "quatrorodas",
    "autoesporte",
    "vrum.com.br",
)

EXTRA_BAD_WORDS = (
    "diecast",
    "1/12",
    "1:12",
    "1/18",
    "1:18",
    "minichamps",
    "maisto",
    "newray",
    "new-ray",
    "ixo ",
    "toy",
    "miniature",
    "miniatura",
    "ride 3",
    "ride 4",
    "ride 5",
    "motogp 17",
    "motogp 18",
    "motogp 19",
    "motogp 20",
    "motogp 21",
    "motogp 22",
    "motogp 23",
    "motogp 24",
    "gtasan",
    "san andreas",
    "gta sa",
    "porta corrente",
    "chave punho",
    "punho luz",
    "escapamento avulso",
    "ponteira",
    "ficha técnica",
    "ficha tecnica",
    "preço e fotos",
    "veja o preço",
    "novo painel",
    "top speed",
    "fuel tank",
    "headquarters",
    "fibonacci",
    "pottery",
    "list of ",
    "types of ",
    ".svg",
    "concept 2026",
    "finally returns",
)

lock = threading.Lock()


def is_clean_hd_candidate(url: str, title: str, purl: str, brazil_mode: bool) -> bool:
    u = url.lower()
    if bmc.is_blocked_url(url, skip_br_press=brazil_mode):
        return False
    if any(d in u for d in EXTRA_BLOCKED_DOMAINS):
        return False
    if brazil_mode and "1000ps.net" in u:
        return False
    blob = f"{title} {purl} {url}".lower()
    if any(w in blob for w in bmc.BAD_TITLE_WORDS) or any(w in blob for w in EXTRA_BAD_WORDS):
        return False
    return True


def search_strict_hd_bing(
    query: str,
    brand: str,
    model_hint: str,
    brazil_mode: bool,
    prefer_pinterest: bool,
    limit: int = 5,
) -> list[dict[str, Any]]:
    params = {
        "q": query,
        "first": "1",
        "count": "30",
        "mmasync": "1",
        "qft": "+filterui:photo-photo+filterui:imagesize-large",
    }
    if brazil_mode:
        params["setlang"] = "pt-br"
        params["cc"] = "BR"

    url = "https://www.bing.com/images/async?" + urllib.parse.urlencode(params)
    headers = {
        "User-Agent": bmc.BROWSER_UA,
        "Accept-Language": "pt-BR,pt;q=0.9,es;q=0.8" if brazil_mode else "en-US,en;q=0.9",
    }
    try:
        req = urllib.request.Request(url, headers=headers)
        body = urllib.request.urlopen(req, timeout=12).read().decode("utf-8", errors="ignore")
    except Exception:
        return []

    brand_low = brand.lower()
    model_tokens = set(bmc.clean_tokens(model_hint))
    raw_cands: list[dict[str, Any]] = []
    seen: set[str] = set()

    for m_raw in re.findall(r'm="([^"]+)"', body):
        try:
            obj = json.loads(html.unescape(m_raw))
        except Exception:
            continue
        murl = str(obj.get("murl") or "").strip()
        title = str(obj.get("t") or "").strip()
        purl = str(obj.get("purl") or "").strip()
        if not murl or murl in seen:
            continue
        if not is_clean_hd_candidate(murl, title, purl, brazil_mode=brazil_mode):
            continue

        blob = f"{title} {purl} {murl}".lower()
        tok_hits = sum(1 for tok in model_tokens if tok in blob)
        has_brand = brand_low in blob
        if tok_hits == 0 and not has_brand:
            continue
        if brand_low in ("honda", "bmw", "suzuki", "yamaha", "kawasaki", "ktm", "aprilia", "ducati") and tok_hits == 0:
            continue

        seen.add(murl)
        score = tok_hits * 15 + (8 if has_brand else 0)
        if "i.pinimg.com/originals" in murl.lower():
            score += 22 if prefer_pinterest else 10
        elif "i.pinimg.com/736x" in murl.lower():
            score += 18 if prefer_pinterest else 6
        elif "maxresdefault.jpg" in murl.lower():
            score += 5
        if brazil_mode and any(
            k in blob for k in ("244", "grau", "montadinha", "chave", "rocam", "natalina", "depenada", "pelo", "chapa", "só o cano", "so o cano")
        ):
            score += 16

        raw_cands.append({"url": murl, "title": title, "score": score})

    raw_cands.sort(key=lambda r: r["score"], reverse=True)

    verified: list[dict[str, Any]] = []
    for cand in raw_cands[:18]:
        dims = bmc.probe_hd_image(cand["url"], min_w=700, min_h=440)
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


def repair_one(
    mid: str,
    fix: dict[str, Any],
    meta: dict[str, Any],
) -> tuple[str, list[dict[str, Any]]]:
    brand = meta["brand"]
    display_name = meta["displayName"]
    fix_q = str(fix["fixQuery"]).strip()
    brazil_mode = bool(fix.get("brazilMode"))
    prefer_pin = bool(fix.get("preferPinterest"))

    candidates: list[dict[str, Any]] = []
    seen: set[str] = set()

    def add_all(items: list[dict[str, Any]]) -> None:
        for c in items:
            if c["url"] not in seen:
                seen.add(c["url"])
                candidates.append(c)

    # 1. Primary targeted HD web search with strict filters
    add_all(search_strict_hd_bing(fix_q, brand, display_name, brazil_mode, prefer_pin, limit=5))

    # 2. If Pinterest preferred and < 3 hits, try explicit Pinterest query
    if prefer_pin and len(candidates) < 3:
        pin_q = fix_q if "pinterest" in fix_q.lower() else f"{fix_q} pinterest"
        add_all(search_strict_hd_bing(pin_q, brand, display_name, brazil_mode, True, limit=4))

    # 3. For non-Brazilian bikes, also try strict Wikimedia Commons 1280px
    if not brazil_mode and len(candidates) < 4:
        commons = [
            c
            for c in bmc.search_commons_hd(fix_q, brand, display_name, limit=5)
            if not any(w in c["title"].lower() for w in EXTRA_BAD_WORDS)
        ]
        add_all(commons)

    # 4. Fallback clean query if still < 2 hits
    if len(candidates) < 2:
        fb = f"{display_name} {meta['yearRange'][1]} motorcycle" if not brazil_mode else f"{display_name} montadinha grau pinterest"
        add_all(search_strict_hd_bing(fb, brand, display_name, brazil_mode, prefer_pin, limit=4))

    return mid, candidates[:8]


def main() -> None:
    fixes: dict[str, Any] = {}
    for i in (0, 1):
        p = SCRATCH / f"motos_fixes_{i}.json"
        fixes.update(json.loads(p.read_text(encoding="utf-8")))

    cat = json.loads((bmc.WORKSPACE / "src" / "data" / "motosCatalog.json").read_text(encoding="utf-8"))
    meta_map = {m["id"]: m for m in cat["motos"]}
    cache = bmc.load_cache()

    print(f"Repairing {len(fixes)} auditor-flagged motorcycles with strict HD verification...")
    repaired = 0
    still_empty: list[str] = []

    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        futs = [
            ex.submit(repair_one, mid, fix, meta_map[mid])
            for mid, fix in fixes.items()
            if mid in meta_map
        ]
        for idx, fut in enumerate(concurrent.futures.as_completed(futs), 1):
            mid, pool = fut.result()
            if pool:
                with lock:
                    cache[mid] = pool
                repaired += 1
            else:
                still_empty.append(mid)
            if idx % 15 == 0 or idx == len(futs):
                print(f"  Repaired progress: {idx}/{len(futs)} (ok={repaired}, empty={len(still_empty)})")

    bmc.save_cache(cache)
    print(f"\nSaved repaired cache: {repaired}/{len(fixes)} replaced. Still empty: {still_empty}")

    # Rebuild motosCatalog.json from the repaired cache
    bmc.main()

    # Print sample repaired titles so we can verify every fix visually!
    cat_after = json.loads((bmc.WORKSPACE / "src" / "data" / "motosCatalog.json").read_text(encoding="utf-8"))
    after_map = {m["id"]: m for m in cat_after["motos"]}
    print("\n=== VERIFYING REPAIRED ENTRIES (SAMPLE 35) ===")
    for mid in list(fixes.keys())[:35]:
        m = after_map.get(mid)
        pool = cache.get(mid, [])
        prim = next((c for c in pool if c["url"] == m["realImageUrl"]), pool[0] if pool else {})
        print(f"  {m['displayName']:24s} ({m.get('customTag','')[:18]:18s}) | {prim.get('width',0)}x{prim.get('height',0)} | {prim.get('title','')[:46]:46s} | {m['realImageUrl'][:45]}")


if __name__ == "__main__":
    main()
