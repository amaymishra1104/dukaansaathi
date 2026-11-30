# DukaanSaathi Demo Walkthrough Video

This directory contains the automated walkthrough script, timed subtitles, narration generation, and final video demo for **DukaanSaathi**, a voice-first AI khata assistant for kirana store owners.

---

## Deliverables

- `demo/dukaansaathi-demo-3min.mp4`: Final concise competition walkthrough (2 minutes 51 seconds, 1280x720, H.264 video, AAC audio, burned subtitles, strictly under 3:00 limit). Note: Video binaries are gitignored per repository guidelines; generate locally using instructions below.
- `demo/dukaansaathi-demo.mp4`: Extended walkthrough video (5 minutes 18 seconds, 1280x720).
- `demo/record_3min.ts`: Playwright script driving the 3-minute concise competition walkthrough.
- `demo/make_narration_3min.py`: Python script synthesizing the 3-minute Indian English narration and synchronized subtitles.
- `demo/narration_3min.srt`: Timed subtitles for the 3-minute video.
- `demo/narration_3min.mp3`: Master narration audio track for the 3-minute video.
- `demo/record.ts`: Playwright script that drives Chromium for the 5-minute extended walkthrough.
- `demo/make_narration.py`: Python script synthesizing voiceover for the 5-minute walkthrough.
- `demo/narration.srt`: Timed SubRip subtitles for the 5-minute video.
- `demo/narration.mp3`: Master narration audio track for the 5-minute video.

---

## 3-Minute Competition Video Structure (2m 51s)

1. **0:00 – 0:15 | The Kirana Problem & Solution**
   - Lost books, ink spills, end-of-month customer disputes.
   - DukaanSaathi: Voice-first khata powered by safety-first AI.
2. **0:15 – 0:45 | Voice Credit & Payment Workflow**
   - Note on browser testing: Typed transcripts simulate microphone input.
   - `"Rahul ko paanch sau rupaye udhaar de do"` -> Modal preview, confirmation, soundbox chime, balance ₹1,500 to ₹2,000.
   - `"Priya ne do sau rupaye diye"` -> Payment recorded, balance ₹750 to ₹550.
3. **0:45 – 1:50 | Safety & Refusal to Guess (Zero Financial Hallucination)**
   - High value: `"Suresh ko ek hazaar udhaar"` -> confirmed.
   - Negation: `"Rahul ko paanch sau udhaar nahi dena"` -> refusal to write.
   - Ambiguity / Multiple Targets: `"Ramesh aur Suresh ko 500"` -> asks to record one customer at a time.
   - Verbless Direction: `"Rahul paanch sau"` -> asks credit or payment.
   - Glitch Repeat: `"Rahul ko 500 500 udhaar"` -> asks "Kul kitna: 500 ya 1000?"
   - Devanagari Hindi: `"अमित का हिसाब बताओ"` -> opens profile, zero balance modification.
4. **1:50 – 2:25 | Enterprise Integrity & Persistence**
   - Integer paise everywhere (₹0.00 drift).
   - Atomic audit ledger inspection, page refresh demonstrating persistent JSON store.
5. **2:25 – 2:51 | Docker Deployment & Open Source Wrap-up**
   - One-command docker deployment: `docker compose up`.
   - Complete GitHub source link: `github.com/amaymishra1104/dukaansaathi`.

---

## Walkthrough Structure & Script Milestones

1. **0:00 – 0:34 | Problem & DukaanSaathi Overview**
   - The failure modes of traditional paper khatas: lost books, ink spills, disputed credit entries at closing.
   - Bridging the literacy and tech comfort gap for kirana shopkeepers.
   - Core philosophy: *"If you can speak, you can manage your business."*

2. **0:34 – 1:16 | Onboarding & Dashboard Walkthrough**
   - Shree Ganesh Kirana Store profile (run by Ramesh Ji).
   - Dashboard KPIs: Total Outstanding Udhaar (₹14,550), active customer count, today's credit given, cash collected.
   - Customer directory, top debtors alerts, and the glowing voice assistant console.
   - Explicit note: *Browsers under automated test runners cannot access synthetic microphones without hardware virtualization; here the prompt is entered via the manual text fallback input to show what the microphone would hear, while on a phone the shopkeeper simply speaks naturally.*

3. **1:16 – 2:24 | Happy Path Transactions**
   - **Transaction 1 (Add Credit)**: `"Rahul ko paanch sau rupaye udhaar de do"`
     - Extracted customer: Rahul Sharma, amount: ₹500, intent: `ADD_CREDIT`.
     - Confirmation modal displays current balance (₹1,500), added amount (₹500), and projected balance (₹2,000).
     - Confirmed via `"Haan, Save Karo"`, digital soundbox audio chime, confetti celebration, and real-time ledger update.
   - **Transaction 2 (Record Payment)**: `"Priya ne do sau rupaye diye"`
     - Extracted customer: Priya Verma, amount: ₹200, intent: `RECORD_PAYMENT`.
     - Shows balance reduction from ₹750 to ₹550. Confirmed and saved with soundbox chime.

4. **2:24 – 3:30 | Safety & Refusal to Guess (Zero Financial Hallucination)**
   - **Negation Safety**: `"Rahul ko paanch sau udhaar nahi dena"`
     - The parser detects negation, refuses to record credit, and prompts for clarification.
   - **Direction Safety**: `"Rahul paanch sau"` (verbless ambiguous amount)
     - Refuses to assume credit: asks *"Rahul ko udhaar likhna hai ya Rahul ne jama kiye?"*
   - **Speech Recognition Glitch Repeat**: `"Rahul ko 500 500 udhaar"`
     - Ordinary parsers dangerously sum repeats to ₹1,000. DukaanSaathi detects adjacent repeat tokens and asks: *"Kul kitna: 500 ya 1000?"*

5. **3:30 – 4:03 | Native Devanagari Hindi & New Customer Flow**
   - **Devanagari Balance Query**: `"अमित का हिसाब बताओ"`
     - Correctly queries Amit Jain's outstanding balance without altering financial state, opening his customer profile with WhatsApp payment reminder option.
   - **New Customer Flow**: `"Naya grahak Vikram Singh ko teen sau udhaar"`
     - Automatically flags "Naya Grahak" in the modal, allowing customer creation and ₹300 credit entry in one atomic step (cancelled in demo to show shopkeeper control).

6. **4:03 – 4:45 | Enterprise Financial Integrity**
   - Integer paise representation throughout (`balancePaise`, `amountPaise`) with zero floating-point drift.
   - Atomic database transactions with row-level balance locking.
   - Idempotency key protection preventing double submissions on network retries.
   - Full transaction audit ledger inspection with exact running balances, followed by page reload confirming persistent storage.

7. **4:45 – 5:18 | Honest Limitations, Roadmap & Closing**
   - Limitations: Extreme market background noise benefits from directional microphones; regional dialect fine-tuning is expanding.
   - Upcoming Roadmap: Automated WhatsApp audio and text receipts, offline sync for rural connectivity, voice-print authentication.
   - Open-source repository link: `github.com/amaymishra1104/dukaansaathi`.

---

## How to Regenerate the Video

### Prerequisites

- **Node.js** (v20+) and **npm**
- **Python** (v3.10+) with `edge-tts`:
  ```bash
  pip install edge-tts
  ```
- **FFmpeg** and **ffprobe** available in `PATH`.
- **Playwright** Chromium browser:
  ```bash
  npx playwright install chromium
  ```

### Steps

1. **Start the local server**:
   ```bash
   npm run build
   npm run start
   ```
   (Server runs on `http://localhost:3000` using the local JSON data store in `data/dukaansaathi.json`).

2. **Generate the voice narration and subtitles**:
   ```bash
   python demo/make_narration.py
   ```
   This generates `demo/narration.mp3` and `demo/narration.srt`.

3. **Record the browser interaction**:
   ```bash
   npx tsx demo/record.ts
   ```
   This records the full walkthrough in Chromium (1920x1080) and writes raw WebM video to `demo/raw/`.

4. **Composite final MP4 with burned subtitles**:
   ```bash
   ffmpeg -y -i "demo/raw/<generated-file>.webm" -i "demo/narration.mp3" \
     -vf "scale=1280:720,subtitles=demo/narration.srt:force_style='FontSize=16,FontName=Arial,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=3,Outline=2,Shadow=1,MarginV=25'" \
     -c:v libx264 -preset veryfast -crf 23 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest demo/dukaansaathi-demo.mp4
   ```

5. **Verify with ffprobe**:
   ```bash
   ffprobe -i demo/dukaansaathi-demo.mp4
   ```
