import asyncio
import os
import subprocess
import edge_tts

VOICE = "en-IN-PrabhatNeural"

SCENES = [
    # 0:00 - 0:15 | Problem
    {
        "id": "s01",
        "text": "Millions of Indian kirana stores still track customer credit in paper notebooks, causing lost registers and bitter disputes. DukaanSaathi lets shopkeepers manage business simply by speaking naturally.",
    },
    # 0:15 - 0:45 | Happy Path
    {
        "id": "s02",
        "text": "In this automated recording, commands are typed as the microphone transcript; on a mobile phone, the shopkeeper simply speaks. Watch: Rahul ko paanch sau rupaye udhaar de do.",
    },
    {
        "id": "s03",
        "text": "DukaanSaathi displays a confirmation card showing previous balance fifteen hundred, amount five hundred, and new balance two thousand. We confirm: the digital Soundbox chimes and the ledger updates.",
    },
    {
        "id": "s04",
        "text": "Now repayment: Priya ne do sau rupaye wapas kar diye. Payment is recognized, confirmed, and Priya's balance safely reduces from seven fifty to five fifty.",
    },
    # 0:45 - 1:50 | Safety (Main Segment)
    {
        "id": "s05",
        "text": "Now, safety: our core differentiator. First, a standard credit entry: Rahul ko ek hazaar udhaar. This safely queues one thousand rupees.",
    },
    {
        "id": "s06",
        "text": "Second, negation safety: Rahul ne 500 wapas nahi kiye. DukaanSaathi detects negation, refuses to record, and asks for clarification.",
    },
    {
        "id": "s07",
        "text": "Third, multi-target command: Sunita ko 100 aur Amit ko 200 udhaar. The parser refuses multi-target entries and asks for clarification.",
    },
    {
        "id": "s08",
        "text": "Fourth, verbless direction: Rahul 500. Without a verb, it refuses to guess, asking: Rahul ko udhaar likhna hai ya Rahul ne jama kiye?",
    },
    {
        "id": "s09",
        "text": "Fifth, speech glitch repeat: Rahul ko 500 500 udhaar. Instead of dangerously summing to one thousand, it catches the repeat and asks: Kul kitna: 500 ya 1000?",
    },
    {
        "id": "s10",
        "text": "We also support native Devanagari script: अमित का हिसाब बताओ instantly retrieves Amit's outstanding balance without altering financial data.",
    },
    # 1:50 - 2:25 | Financial Integrity
    {
        "id": "s11",
        "text": "Financial integrity is paramount: double-tapping confirmation uses idempotency keys to ensure only one entry is saved. Overpayments exceeding debt are strictly rejected.",
    },
    {
        "id": "s12",
        "text": "Refreshing the browser demonstrates rock-solid persistence. The engine operates strictly in integer paise, is backed by 107 passing tests, and uses row-level locking.",
    },
    # 2:25 - 2:50 | Docker, Limits & Close
    {
        "id": "s13",
        "text": "DukaanSaathi starts with a single command: docker compose up, with zero configuration. Browser voice requires Chrome, while typed input works anywhere. The full open-source repository is on GitHub.",
    },
]

def format_srt_time(seconds: float) -> str:
    millis = int(round((seconds - int(seconds)) * 1000))
    seconds = int(seconds)
    hours = seconds // 3600
    minutes = (seconds % 3600) // 60
    secs = seconds % 60
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"

async def generate_speech():
    parts_dir = "demo/audio_parts_3min"
    os.makedirs(parts_dir, exist_ok=True)
    srt_entries = []
    current_time = 0.5  # start 0.5s into video
    audio_files = []

    print(f"Generating {len(SCENES)} narration lines using {VOICE} for 3-minute video...")
    for idx, scene in enumerate(SCENES):
        part_path = f"{parts_dir}/part_{idx:02d}.mp3"
        communicate = edge_tts.Communicate(scene["text"], VOICE, rate="+3%")
        await communicate.save(part_path)

        # Get duration using ffprobe
        probe = subprocess.run(
            [
                "ffprobe", "-v", "error", "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1", part_path
            ],
            capture_output=True,
            text=True,
            check=True
        )
        duration = float(probe.stdout.strip())
        start_time = current_time
        end_time = current_time + duration
        
        # 0.45s pause between sentences
        current_time = end_time + 0.45

        srt_entry = f"{idx + 1}\n{format_srt_time(start_time)} --> {format_srt_time(end_time)}\n{scene['text']}\n"
        srt_entries.append((start_time, end_time, srt_entry))
        audio_files.append((part_path, duration))
        print(f"[{idx+1}/{len(SCENES)}] {format_srt_time(start_time)} -> {format_srt_time(end_time)} ({duration:.2f}s): {scene['text'][:55]}...")

    # Write SRT
    srt_path = "demo/narration_3min.srt"
    with open(srt_path, "w", encoding="utf-8") as f:
        for _, _, entry in srt_entries:
            f.write(entry + "\n")
    print(f"Written {srt_path} with {len(srt_entries)} entries.")

    # Concat audio files with 0.35s silence padding
    print("Stitching audio segments...")
    inputs = []
    filter_complex = []
    for i, (path, _) in enumerate(audio_files):
        inputs.extend(["-i", path])
        filter_complex.append(f"[{i}:a]apad=pad_dur=0.45[a{i}];")
    
    concat_inputs = "".join(f"[a{i}]" for i in range(len(audio_files)))
    filter_complex.append(f"{concat_inputs}concat=n={len(audio_files)}:v=0:a=1[outa]")

    out_mp3 = "demo/narration_3min.mp3"
    cmd = [
        "ffmpeg", "-y",
        *inputs,
        "-filter_complex", "".join(filter_complex),
        "-map", "[outa]",
        out_mp3
    ]
    subprocess.run(cmd, check=True)

    # Measure total audio duration
    probe = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", out_mp3
        ],
        capture_output=True,
        text=True,
        check=True
    )
    total_audio_dur = float(probe.stdout.strip())
    print(f"Total 3-minute narration audio duration: {total_audio_dur:.2f} seconds ({total_audio_dur/60:.2f} minutes)")
    return total_audio_dur

if __name__ == "__main__":
    asyncio.run(generate_speech())
