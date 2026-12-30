"""Generate Thai MP3 voice clips for การ์ดหัวเชื้อ using Microsoft Edge Neural TTS.

Usage:
    python generate_audio.py
    python generate_audio.py --voice th-TH-NiwatNeural
"""
from __future__ import annotations

import argparse
import asyncio
from pathlib import Path

import edge_tts

DEFAULT_VOICE = "th-TH-NiwatNeural"
OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "audio"

H = [
    'พูดลงท้ายว่า "เพคะ" ทุกประโยค',
    'เป็นนักข่าว สัมภาษณ์คนที่จั่วต่อจากคุณ',
    'ห้ามพูดคำว่า "ไม่"',
    'พูดเสียงเหมือนพากย์หนัง',
    'ยกนิ้วโป้งทุกครั้งที่พูด',
    'เป็นเชฟ บรรยายทุกอย่างเป็นอาหาร',
    'เรียกทุกคนว่า "ท่านประธาน"',
    'พูดเป็นคำคล้องจอง',
    'หัวเราะก่อนพูดทุกครั้ง',
    'เป็นหุ่นยนต์ ขยับตัวแข็ง ๆ',
    'ห้ามเรียกชื่อใครเลย',
    'พูดถึงตัวเองด้วยชื่อเล่น',
]

C = [
    'เลียนแบบเพื่อนหนึ่งคนให้วงทายใน 30 วินาที',
    'บอกชื่อผลไม้ไทยวนรอบวง ใครซ้ำหรือคิดนานแพ้',
    'ร้องเพลงอะไรก็ได้ด้วยเสียงหุ่นยนต์',
    'เล่าเรื่องเปิ่นของตัวเองหนึ่งเรื่อง',
    'ทำท่าสัตว์ให้วงทาย',
    'จ้องตาคนซ้ายมือ ใครหัวเราะก่อนแพ้',
    'ชมทุกคนในวงคนละหนึ่งข้อ',
    'พูด "ยักษ์ใหญ่ไล่ยักษ์เล็ก" เร็ว ๆ 3 รอบ',
    'โฆษณาของใกล้ตัวให้น่าซื้อใน 20 วินาที',
    'เต้นท่าประจำตัว 10 วินาที',
    'บอกชื่อจังหวัดที่ขึ้นต้นด้วย "น" 3 จังหวัด',
    'ให้คนขวามือตั้งฉายาให้คุณจนจบรอบ',
]

PENS = ['ยกแก้ว 1 ที', '1 ช็อต', '2 ช็อต', '3 ช็อต']


def build_jobs() -> list[tuple[str, str]]:
    jobs: list[tuple[str, str]] = [
        ("intro_h.mp3", "ได้ไพ่คาแรคเตอร์"),
        ("intro_c.mp3", "ได้ไพ่ท้าทาย"),
    ]
    for i, text in enumerate(H, start=1):
        jobs.append((f"h_{i:02d}.mp3", text))
    for i, text in enumerate(C, start=1):
        jobs.append((f"c_{i:02d}.mp3", text))
    for i, pen in enumerate(PENS, start=1):
        jobs.append((f"pen_h_{i:02d}.mp3", f"หลุดบทบาท {pen}"))
    for i, pen in enumerate(PENS, start=1):
        jobs.append((f"pen_c_{i:02d}.mp3", f"ไม่ทำ {pen}"))
    return jobs


async def generate_one(
    sem: asyncio.Semaphore,
    filename: str,
    text: str,
    voice: str,
    rate: str,
) -> None:
    dest = OUT_DIR / filename
    async with sem:
        for attempt in range(1, 4):
            try:
                communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
                await communicate.save(str(dest))
                if dest.exists() and dest.stat().st_size > 0:
                    print(f"[OK] {filename} ({dest.stat().st_size} bytes) <- {text}")
                    return
                raise RuntimeError("Empty output file")
            except Exception as exc:
                if attempt == 3:
                    raise RuntimeError(f"Failed {filename}: {exc}") from exc
                await asyncio.sleep(1.5 * attempt)


async def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--voice", default=DEFAULT_VOICE)
    parser.add_argument("--rate", default="+0%")
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    jobs = build_jobs()
    sem = asyncio.Semaphore(1)
    print(f"Generating {len(jobs)} MP3 files with {args.voice} (rate={args.rate})...")
    for name, text in jobs:
        await generate_one(sem, name, text, args.voice, args.rate)
        await asyncio.sleep(0.25)
    print(f"Done! All {len(jobs)} files saved to {OUT_DIR}")


if __name__ == "__main__":
    asyncio.run(main())
