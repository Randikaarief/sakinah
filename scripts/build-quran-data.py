"""Build bundled 30-juz Quran JSON dataset for offline-first PWA usage.

Sources:
- Utsmani script, Juz, Madani page (1-604), global ayah numbers:
  https://api.alquran.cloud/v1/quran/quran-uthmani
- Indonesian Kemenag translation, Latin transliteration, surah meanings & brief tafsir:
  https://equran.id/api/v2/surat/{1..114}
  https://equran.id/api/v2/tafsir/{1..114}
"""

from __future__ import annotations

import json
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "data" / "quran"
SURAH_DIR = OUT_DIR / "surah"


def fetch_json(url: str, retries: int = 4) -> dict:
    last_err: Exception | None = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "SakinahIbadahBuilder/1.0"},
            )
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as err:  # noqa: BLE001
            last_err = err
            time.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"Failed fetching {url}: {last_err}")


def shorten_tafsir(text: str, max_len: int = 380) -> str:
    clean = " ".join(text.split())
    if len(clean) <= max_len:
        return clean
    cut = clean[:max_len].rsplit(" ", 1)[0].rstrip(",;:")
    return f"{cut}..."


def fetch_surah_equran(surah_num: int) -> tuple[int, dict, dict[int, str]]:
    surat_resp = fetch_json(f"https://equran.id/api/v2/surat/{surah_num}")
    tafsir_resp = fetch_json(f"https://equran.id/api/v2/tafsir/{surah_num}")
    tafsir_map: dict[int, str] = {}
    for item in tafsir_resp.get("data", {}).get("tafsir", []):
        tafsir_map[int(item["ayat"])] = shorten_tafsir(item.get("teks", ""))
    return surah_num, surat_resp["data"], tafsir_map


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    SURAH_DIR.mkdir(parents=True, exist_ok=True)

    print("Fetching Utsmani metadata (Juz, Page, Utsmani text) from AlQuran Cloud...")
    uthmani_resp = fetch_json("https://api.alquran.cloud/v1/quran/quran-uthmani")
    uthmani_surahs = {
        int(s["number"]): s for s in uthmani_resp["data"]["surahs"]
    }

    print("Fetching 114 Indonesian surahs & tafsir from EQuran.id v2...")
    equran_data: dict[int, tuple[dict, dict[int, str]]] = {}
    with ThreadPoolExecutor(max_workers=10) as pool:
        futures = {pool.submit(fetch_surah_equran, n): n for n in range(1, 115)}
        for fut in as_completed(futures):
            num, sdata, tmap = fut.result()
            equran_data[num] = (sdata, tmap)
            if len(equran_data) % 20 == 0 or len(equran_data) == 114:
                print(f"  Fetched {len(equran_data)}/114 surahs")

    surah_metas: list[dict] = []
    search_index: list[dict] = []
    total_ayahs = 0

    for num in range(1, 115):
        u_surah = uthmani_surahs[num]
        e_surah, tafsir_map = equran_data[num]
        u_ayahs = u_surah["ayahs"]
        e_ayahs = e_surah["ayat"]

        if len(u_ayahs) != len(e_ayahs):
            raise ValueError(
                f"Ayah count mismatch on surah {num}: {len(u_ayahs)} vs {len(e_ayahs)}"
            )

        revelation_raw = str(e_surah.get("tempatTurun", "Mekah"))
        revelation = "Madinah" if "madin" in revelation_raw.lower() else "Mekah"

        meta = {
            "number": num,
            "nameArabic": e_surah["nama"],
            "nameLatin": e_surah["namaLatin"],
            "meaningId": e_surah["arti"],
            "revelationPlace": revelation,
            "ayahCount": len(u_ayahs),
            "juzStart": int(u_ayahs[0]["juz"]),
            "pageStart": int(u_ayahs[0]["page"]),
        }
        surah_metas.append(meta)

        combined_ayahs = []
        for idx, (ua, ea) in enumerate(zip(u_ayahs, e_ayahs), start=1):
            # AlQuran Cloud prepends Bismillah to ayah 1 of surahs 2..114 (except 9);
            # preserve exact Utsmani text from EQuran or AlQuran Cloud cleanly.
            uthmani_text = ua["text"].lstrip("\ufeff")
            if num not in (1, 9) and idx == 1:
                bismillah_prefix = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ "
                if uthmani_text.startswith(bismillah_prefix):
                    uthmani_text = uthmani_text[len(bismillah_prefix):].strip()

            ayah_obj = {
                "numberInSurah": idx,
                "numberGlobal": int(ua["number"]),
                "juz": int(ua["juz"]),
                "page": int(ua["page"]),
                "arabicUthmani": uthmani_text,
                "transliterationLatin": ea.get("teksLatin", ""),
                "translationId": ea.get("teksIndonesia", ""),
                "tafsirShort": tafsir_map.get(idx, ""),
            }
            combined_ayahs.append(ayah_obj)

            search_index.append(
                {
                    "s": num,
                    "a": idx,
                    "sn": e_surah["namaLatin"],
                    "tr": ea.get("teksIndonesia", ""),
                    "lt": ea.get("teksLatin", ""),
                }
            )
            total_ayahs += 1

        surah_payload = {"meta": meta, "ayahs": combined_ayahs}
        (SURAH_DIR / f"{num}.json").write_text(
            json.dumps(surah_payload, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )

    (OUT_DIR / "surahs.json").write_text(
        json.dumps(surah_metas, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    (OUT_DIR / "search-index.json").write_text(
        json.dumps(search_index, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    print(f"Done! Bundled {len(surah_metas)} surahs and {total_ayahs} ayahs into {OUT_DIR}")


if __name__ == "__main__":
    main()
