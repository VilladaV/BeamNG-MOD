#!/usr/bin/env python3
"""
Merge & validate the 6 flash-subagent car market profile shards into
src/data/carMarketProfiles.json and apply every flagged `photoQueryFix`
against Wikimedia Commons to refresh mismatched car photos & galleries in
src/data/modsCatalog.json.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import build_mods_catalog as bmc  # noqa: E402

SCRATCH_DIR = Path(
    r"C:\Users\johan\.gemini\antigravity-cli\brain\6e4d0edc-c889-4359-a7f7-1a68e2c77300\scratch"
)
CATALOG_PATH = ROOT / "src" / "data" / "modsCatalog.json"
PROFILES_OUT = ROOT / "src" / "data" / "carMarketProfiles.json"

VALID_TIERS = {"masivo", "medio", "premium", "nicho", "coleccion", "exotico", "camion"}
VALID_TRANS = {"Automática", "Mecánica", "Secuencial"}
VALID_FUELS = {"Gasolina", "Diésel", "Híbrido", "Eléctrico"}
VALID_DRIVES = {"FWD", "RWD", "AWD", "4x4", "4x2"}


def main() -> None:
    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    cars = catalog["cars"]
    car_ids = {c["id"] for c in cars}

    merged_raw: dict[str, dict] = {}
    for i in range(6):
        shard_path = SCRATCH_DIR / f"profiles_out_{i}.json"
        shard = json.loads(shard_path.read_text(encoding="utf-8"))
        for k, v in shard.items():
            if k in car_ids:
                merged_raw[k] = v

    missing = sorted(car_ids - set(merged_raw.keys()))
    if missing:
        raise RuntimeError(f"Missing {len(missing)} car IDs in merged profiles: {missing[:10]}")

    clean_profiles: dict[str, dict] = {}
    photo_fixes: dict[str, str] = {}

    for cid, p in merged_raw.items():
        tier = p.get("tier") if p.get("tier") in VALID_TIERS else "medio"
        ymin = max(1930, min(2026, int(p.get("yearMin", 2010))))
        ymax = max(ymin, min(2026, int(p.get("yearMax", ymin))))
        pmin = max(8_000_000, int(round(int(p.get("priceMinCop", 35_000_000)) / 500_000) * 500_000))
        pmax = max(pmin, int(round(int(p.get("priceMaxCop", pmin + 20_000_000)) / 500_000) * 500_000))
        kmin = max(0, int(p.get("kmMin", 15_000)))
        kmax = max(kmin + 1_000, int(p.get("kmMax", 160_000)))
        trims = [str(t).strip() for t in (p.get("trims") or []) if str(t).strip()][:4] or ["Base", "Full Equipo"]
        trans = [t for t in (p.get("transmissions") or []) if t in VALID_TRANS] or ["Automática", "Mecánica"]
        fuels = [f for f in (p.get("fuels") or []) if f in VALID_FUELS] or ["Gasolina"]
        drives = [d for d in (p.get("drivetrains") or []) if d in VALID_DRIVES] or ["FWD"]
        doors = int(p.get("doors", 4))
        if doors not in (2, 3, 4, 5):
            doors = 4

        clean_profiles[cid] = {
            "tier": tier,
            "yearMin": ymin,
            "yearMax": ymax,
            "priceMinCop": pmin,
            "priceMaxCop": pmax,
            "kmMin": kmin,
            "kmMax": kmax,
            "trims": trims,
            "transmissions": trans,
            "fuels": fuels,
            "drivetrains": drives,
            "doors": doors,
        }

        fix_q = p.get("photoQueryFix")
        if isinstance(fix_q, str) and fix_q.strip():
            photo_fixes[cid] = fix_q.strip()

    PROFILES_OUT.write_text(
        json.dumps(clean_profiles, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"Wrote {len(clean_profiles)} validated profiles to {PROFILES_OUT}")
    print(f"Applying {len(photo_fixes)} photoQueryFix updates against Wikimedia Commons...")

    commons_cache = json.loads(bmc.COMMONS_CACHE_FILE.read_text(encoding="utf-8")) if bmc.COMMONS_CACHE_FILE.exists() else {}
    used_primary_urls = {c["realImageUrl"] for c in cars if c["id"] not in photo_fixes}
    updated_photos = 0

    for c in cars:
        cid = c["id"]
        if cid not in photo_fixes:
            # Also sync yearRange with curated exact generation years
            prof = clean_profiles[cid]
            c["yearRange"] = [prof["yearMin"], prof["yearMax"]]
            continue

        fix_q = photo_fixes[cid]
        prof = clean_profiles[cid]
        c["yearRange"] = [prof["yearMin"], prof["yearMax"]]
        c["realCarQuery"] = fix_q

        cands = bmc.fetch_commons_candidates(fix_q, commons_cache, limit=14)
        chosen = None
        for allow_detail in (False, True):
            for entry in cands:
                if not bmc.is_valid_photo_entry(entry, allow_rear_or_detail=allow_detail, is_map=False):
                    continue
                if entry["width"] >= entry["height"] and entry["url"] not in used_primary_urls:
                    chosen = entry
                    break
            if chosen:
                break

        if not chosen:
            for entry in cands:
                if bmc.is_valid_photo_entry(entry, allow_rear_or_detail=True, is_map=False):
                    chosen = entry
                    break

        if chosen:
            used_primary_urls.add(chosen["url"])
            c["realImageUrl"] = chosen["url"]
            c["aspectWidth"] = chosen["width"]
            c["aspectHeight"] = chosen["height"]

            gallery = [chosen["url"]]
            for allow_detail in (False, True):
                for entry in cands:
                    if len(gallery) >= 4:
                        break
                    if not bmc.is_valid_photo_entry(entry, allow_rear_or_detail=allow_detail, is_map=False):
                        continue
                    if entry["width"] < entry["height"]:
                        continue
                    if entry["url"] not in gallery:
                        gallery.append(entry["url"])
            c["galleryUrls"] = gallery
            updated_photos += 1

    bmc.COMMONS_CACHE_FILE.write_text(
        json.dumps(commons_cache, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    CATALOG_PATH.write_text(
        json.dumps(catalog, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print(f"Updated {updated_photos}/{len(photo_fixes)} car photos & galleries in {CATALOG_PATH}")

    # Spot-check key models from user's screenshots
    spot_keys = ["xj220", "williams", "911 (991)", "fh12", "supernova", "sharan", "piccolina", "moonhawk", "wigeon"]
    print("\n=== SPOT CHECK PROFILES & PHOTOS ===")
    for c in cars:
        dn = c["displayName"].lower()
        if any(k in dn for k in spot_keys):
            pr = clean_profiles[c["id"]]
            print(
                f"  {c['displayName']:42s} | {pr['tier']:9s} | {pr['yearMin']}-{pr['yearMax']} | "
                f"${pr['priceMinCop']//1_000_000}M-${pr['priceMaxCop']//1_000_000}M | "
                f"km {pr['kmMin']}..{pr['kmMax']} | {pr['transmissions']} | "
                f"img={c['realImageUrl'].split('/')[-1][:42]}"
            )


if __name__ == "__main__":
    main()
