import asyncio
import os
import subprocess
import edge_tts

VOICE = "en-IN-PrabhatNeural"

SCENES = [
    # Scene 1: Problem & DukaanSaathi Overview (0:00 - 0:30)
    {
        "id": "scene_1_1",
        "text": "Welcome to DukaanSaathi, the voice-first AI khata assistant designed for millions of local kirana store owners across India.",
    },
    {
        "id": "scene_1_2",
        "text": "For generations, shopkeepers have relied on paper khatas and manual registers. But paper books get lost, ink spills, and handwritten entries cause bitter disputes with customers at closing time.",
    },
    {
        "id": "scene_1_3",
        "text": "Most shopkeepers find complicated modern accounting software intimidating. DukaanSaathi solves this with one simple philosophy: If you can speak, you can manage your business.",
    },

    # Scene 2: Onboarding & Dashboard Walkthrough (0:30 - 1:15)
    {
        "id": "scene_2_1",
        "text": "Here is the DukaanSaathi dashboard for Shree Ganesh Kirana Store, run by Ramesh Ji. It works seamlessly in Hindi, Hinglish, and English.",
    },
    {
        "id": "scene_2_2",
        "text": "At a glance, the shopkeeper sees total outstanding credit, active customer count, today's credit given, and cash collections.",
    },
    {
        "id": "scene_2_3",
        "text": "Below, we have the customer directory, top debtors alerts, and the full transaction audit ledger.",
    },
    {
        "id": "scene_2_4",
        "text": "At the center is our voice console with the glowing microphone. Please note: in this automated demo, I will type the exact voice transcripts into the fallback input. Here I type what the microphone would hear; on a phone, the shopkeeper simply speaks naturally.",
    },

    # Scene 3: Happy Path Transactions (1:15 - 2:15)
    {
        "id": "scene_3_1",
        "text": "Let us see our first happy-path transaction. Customer Rahul Sharma buys five hundred rupees worth of daily groceries on credit.",
    },
    {
        "id": "scene_3_2",
        "text": "The shopkeeper says: Rahul ko paanch sau rupaye udhaar de do. DukaanSaathi instantly extracts the customer Rahul Sharma, the amount five hundred rupees, and the credit intent.",
    },
    {
        "id": "scene_3_3",
        "text": "Crucially, DukaanSaathi never writes silently. It displays a crystal-clear confirmation modal showing current balance fifteen hundred rupees, five hundred added, and projected balance two thousand rupees.",
    },
    {
        "id": "scene_3_4",
        "text": "The shopkeeper clicks Save Karo, or simply speaks 'Haan save karo'. The transaction is committed, our digital Soundbox chimes, confetti celebrates, and Rahul's balance updates in real time.",
    },
    {
        "id": "scene_3_5",
        "text": "Next, Priya Verma comes to repay two hundred rupees. The shopkeeper speaks: Priya ne do sau rupaye diye.",
    },
    {
        "id": "scene_3_6",
        "text": "DukaanSaathi identifies the payment intent and customer Priya Verma. We see her balance decrease from seven hundred fifty to five hundred fifty rupees. With one click, it is verified and saved.",
    },

    # Scene 4: Safety & Refusal to Guess (2:15 - 3:15)
    {
        "id": "scene_4_1",
        "text": "Now, let us examine DukaanSaathi's critical differentiator: absolute refusal to guess financial numbers.",
    },
    {
        "id": "scene_4_2",
        "text": "First, Negation Safety. If the shopkeeper says: Rahul ko paanch sau udhaar nahi dena. A naive parser might see Rahul and five hundred and write credit. DukaanSaathi detects negation, refuses to record, and asks for clarification.",
    },
    {
        "id": "scene_4_3",
        "text": "Second, Direction Safety. If the shopkeeper mutters: Rahul paanch sau, with no verb. Is it credit or cash deposit? DukaanSaathi refuses to guess, asking: Rahul ko udhaar likhna hai ya Rahul ne jama kiye?",
    },
    {
        "id": "scene_4_4",
        "text": "Third, Speech Glitch Repeats. In noisy markets, speech recognition often duplicates numbers: Rahul ko 500 500 udhaar. Ordinary parsers dangerously sum this to one thousand! DukaanSaathi catches the repetition and asks: Kul kitna: 500 ya 1000?",
    },
    {
        "id": "scene_4_5",
        "text": "Every unclear or ambiguous phrase safely prompts a clarifying question, never writing wrong money to the ledger.",
    },

    # Scene 5: Devanagari Hindi & New Customer (3:15 - 3:50)
    {
        "id": "scene_5_1",
        "text": "DukaanSaathi natively supports pure Devanagari script. Let us ask for a balance inquiry in Hindi: अमित का हिसाब बताओ.",
    },
    {
        "id": "scene_5_2",
        "text": "DukaanSaathi parses the Devanagari query and retrieves Amit Jain's exact balance without modifying any data.",
    },
    {
        "id": "scene_5_3",
        "text": "Now, what if a new customer visits? The shopkeeper says: Naya grahak Vikram Singh ko teen sau udhaar.",
    },
    {
        "id": "scene_5_4",
        "text": "DukaanSaathi highlights this as a New Customer confirmation, allowing the shopkeeper to create Vikram Singh's account and record three hundred rupees credit in one seamless action.",
    },

    # Scene 6: Financial Integrity (3:50 - 4:30)
    {
        "id": "scene_6_1",
        "text": "Behind this delightful UI lies enterprise-grade financial engineering.",
    },
    {
        "id": "scene_6_2",
        "text": "Every monetary calculation is handled strictly in integer paise. There are zero floating-point rounding errors anywhere in the application.",
    },
    {
        "id": "scene_6_3",
        "text": "Balance updates utilize atomic database operations and row-level locks, eliminating race conditions even with simultaneous entries.",
    },
    {
        "id": "scene_6_4",
        "text": "Furthermore, every transaction uses idempotency keys, guaranteeing that network retries or double taps will never duplicate a financial entry.",
    },
    {
        "id": "scene_6_5",
        "text": "Let us refresh the page. Every balance, customer record, and audit entry reloads with rock-solid persistence.",
    },

    # Scene 7: Limitations, Roadmap & Closing (4:30 - 5:00)
    {
        "id": "scene_7_1",
        "text": "In the spirit of honest engineering: high-noise market environments require a quality microphone or dedicated noise cancellation, and local regional dialect models are currently being expanded.",
    },
    {
        "id": "scene_7_2",
        "text": "Our upcoming roadmap includes automated WhatsApp audio receipts for customers, offline SQLite sync for rural connectivity, and biometric voice-print authorization.",
    },
    {
        "id": "scene_7_3",
        "text": "Thank you for watching! DukaanSaathi is fully tested and open-source on GitHub at github dot com slash amaymishra1104 slash dukaansaathi.",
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
    os.makedirs("demo/audio_parts", exist_ok=True)
    srt_entries = []
    current_time = 0.5  # start 0.5s into video
    audio_files = []

    print(f"Generating {len(SCENES)} narration lines using {VOICE}...")
    for idx, scene in enumerate(SCENES):
        part_path = f"demo/audio_parts/part_{idx:02d}.mp3"
        communicate = edge_tts.Communicate(scene["text"], VOICE, rate="+18%")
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
        
        # Add slight pause between sentences (0.4s)
        current_time = end_time + 0.4

        srt_entry = f"{idx + 1}\n{format_srt_time(start_time)} --> {format_srt_time(end_time)}\n{scene['text']}\n"
        srt_entries.append((start_time, end_time, srt_entry))
        audio_files.append((part_path, duration))
        print(f"[{idx+1}/{len(SCENES)}] {format_srt_time(start_time)} -> {format_srt_time(end_time)}: {scene['text'][:50]}...")

    # Write SRT
    with open("demo/narration.srt", "w", encoding="utf-8") as f:
        for _, _, entry in srt_entries:
            f.write(entry + "\n")
    print(f"Written demo/narration.srt with {len(srt_entries)} entries.")

    # Create ffmpeg concat file
    concat_list_path = "demo/audio_parts/concat_list.txt"
    with open(concat_list_path, "w", encoding="utf-8") as f:
        # Initial silence (0.5s)
        for idx, (path, dur) in enumerate(audio_files):
            # Write file
            clean_path = os.path.abspath(path).replace('\\', '/')
            f.write(f"file '{clean_path}'\n")

    # Let's concatenate audio files with proper spacing
    # Better yet, build an ffmpeg filter complex to concatenate with 0.6s silence between them
    print("Stitching audio segments...")
    inputs = []
    filter_complex = []
    for i, (path, _) in enumerate(audio_files):
        inputs.extend(["-i", path])
        # Pad each input with 400ms silence at the end
        filter_complex.append(f"[{i}:a]apad=pad_dur=0.4[a{i}];")
    
    concat_inputs = "".join(f"[a{i}]" for i in range(len(audio_files)))
    filter_complex.append(f"{concat_inputs}concat=n={len(audio_files)}:v=0:a=1[outa]")

    cmd = [
        "ffmpeg", "-y",
        *inputs,
        "-filter_complex", "".join(filter_complex),
        "-map", "[outa]",
        "demo/narration.mp3"
    ]
    subprocess.run(cmd, check=True)

    # Get final narration audio duration
    probe = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", "demo/narration.mp3"
        ],
        capture_output=True,
        text=True,
        check=True
    )
    total_audio_dur = float(probe.stdout.strip())
    print(f"Total narration audio duration: {total_audio_dur:.2f} seconds ({total_audio_dur/60:.2f} minutes)")
    return total_audio_dur

if __name__ == "__main__":
    asyncio.run(generate_speech())
