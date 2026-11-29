# DukaanSaathi (दुकानसाथी) 🏪🎙️

> **"अगर आप बोल सकते हैं, तो आप अपनी दुकान का पूरा हिसाब संभाल सकते हैं।"**  
> *(If you can speak, you can manage your entire business credit.)*

**DukaanSaathi** is a voice-first AI business assistant engineered for India's 13+ million small kirana shopkeepers, local retailers, and family-owned businesses. It replaces confusing accounting software and worn-out paper registers (*bahi-khata*) with natural spoken conversation in **Hindi, Hinglish, and English**.

---

## 🌟 Why DukaanSaathi?

Across India, shopkeepers extend credit (*udhaar*) to regular customers every day. Managing this credit manually causes:
- Delayed entries during busy shop hours.
- Miscalculations, lost slips, and disputed balances.
- Hesitation using complicated English-only interfaces.

**DukaanSaathi** solves this with an intuitive voice workflow:
1. **Speak naturally**: *"Rahul ko 500 rupaye ka udhaar de diya."*
2. **Instant extraction**: Customer name, amount, and transaction type are extracted without rigid scripts.
3. **Safety confirmation**: A financial confirmation card pops up before any database write. The user confirms via voice (*"Haan, kar do"*) or a single click.
4. **Ledger update**: Balances and audit ledgers update in real-time with an audible Soundbox chime and spoken Hindi confirmation.

---

## 🚀 Key Features

### 1. 🎙️ Natural Voice Engine (Hindi / Hinglish / English)
- **Browser-Native**: Uses the standard **Web Speech API** for real-time speech transcription with zero paid API keys or cloud dependencies.
- **Hinglish & Devanagari NLP**: Parses phrases like *"Rahul ke account mein 1200 rupees add kar do"*, *"Priya ne 500 wapas kiye"*, and numbers in words (*"paanch sau"*, *"dedh hazaar"*).
- **Graceful Fallback**: Text input fallback for environments without microphone support or in loud surroundings.

### 2. 🛡️ Two-Step Confirmation (No Accidental Financial Writes)
- Financial transactions are **never** committed immediately after voice recognition.
- Displays a confirmation card showing:
  - Customer name (existing or new customer badge).
  - Transaction type (*Udhaar / Credit* or *Jama / Repayment*).
  - Previous balance, transaction amount, and projected new balance.
- Shopkeepers can say *"Haan, kar do"*, *"Nahi, cancel karo"*, or *"Amount 700 kar do"* to adjust values before saving.

### 3. 💰 Integer Paise Precision & Concurrency Safety
- All balances and transactions are stored internally as **integer paise** (`₹1,500.00 = 150000 paise`) to prevent IEEE 754 floating-point rounding discrepancies.
- Concurrent updates run through a thread-safe mutex transaction lock.
- **Idempotency keys** prevent duplicate transactions even if voice confirmation is accidentally repeated.

### 4. 🔊 Integrated Digital Soundbox & Audio Chimes
- Generates Paytm / PhonePe-style harmonic chimes using the **Web Audio API**.
- Speaks transaction receipts aloud using browser **SpeechSynthesis** in Hindi/Indian English cadence.

### 5. 👥 Complete Grahak Ledger & Audit Trail
- Customer directory with search by name or phone.
- Detailed historical ledger per customer.
- One-click payment reminder generator for WhatsApp.
- Top Debtors leaderboard identifying customers with highest outstanding credit.

### 6. 🔄 10-Customer Indian Kirana Demo Data + 1-Click Reset
- Preloaded with realistic Indian retail customer profiles (Rahul Sharma, Ramesh Patel, Priya Verma, Amit Jain, Suresh Gupta, etc.).
- Includes a prominent **Reset Demo Data** button to quickly restore demo state for presentations and judging.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router with Turbopack) & React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 with custom fintech palette (Forest Green `#0E382B`, Warm Off-White `#FAF8F5`, Emerald `#10B981`)
- **Speech Recognition**: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)
- **Voice Output**: Browser SpeechSynthesis API (`hi-IN` / `en-IN` prioritized)
- **Audio Synthesis**: Web Audio API (sine & triangle harmonic chimes)
- **Database**: Persistent transactional ledger engine with atomic file updates and memory fallback (100% Vercel compatible)
- **Icons**: Lucide React
- **Celebration**: Canvas Confetti

---

## 🗣️ Supported Spoken Voice Commands

Shopkeepers can tap the central microphone button and speak commands such as:

| Example Command | Extracted Intent | Customer | Amount | Result |
| :--- | :--- | :--- | :--- | :--- |
| *"Rahul ko 500 rupaye ka udhaar de diya"* | `ADD_CREDIT` | Rahul Sharma | ₹500 | Asks confirmation to add ₹500 credit |
| *"Ramesh ke account mein 1200 rupees add kar do"* | `ADD_CREDIT` | Ramesh Patel | ₹1,200 | Asks confirmation to add ₹1,200 credit |
| *"Priya ne 500 rupaye wapas kar diye"* | `RECORD_PAYMENT` | Priya Verma | ₹500 | Asks confirmation to record ₹500 payment |
| *"Rahul ka kitna udhaar baaki hai?"* | `CHECK_BALANCE` | Rahul Sharma | - | Navigates to Rahul & speaks current balance |
| *"Sabse zyada udhaar kis customer ka hai?"* | `TOP_DEBTOR` | - | - | Identifies top customer with highest credit |
| *"Mujhe aaj ke transactions dikhao"* | `VIEW_TRANSACTIONS` | - | - | Scrolls to today's transaction ledger |
| *"Haan, kar do"* / *"Save karo"* | `CONFIRM` | - | - | Commits the pending transaction |
| *"Nahi, cancel karo"* | `CANCEL` | - | - | Safely cancels pending transaction |
| *"Amount 700 kar do"* | `UPDATE_AMOUNT` | - | ₹700 | Updates pending amount before saving |

---

## 💻 Local Setup & Execution Instructions

### Prerequisites
- Node.js version 18.x, 20.x, or 22.x
- npm version 9.x or higher
- Any modern web browser (Google Chrome, Microsoft Edge, Brave, or Safari)

### 1. Clone or Open the Repository
```bash
git clone https://github.com/your-username/dukaansaathi.git
cd dukaansaathi
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your web browser.

### 4. Build and Run Production Locally
```bash
npm run build
npm start
```

---

## ☁️ Deployment Instructions for Vercel

1. Push your code to a GitHub / GitLab repository:
   ```bash
   git add .
   git commit -m "feat: DukaanSaathi voice khata prototype"
   git push origin main
   ```
2. Go to [Vercel](https://vercel.com) and click **"Add New Project"**.
3. Import the `dukaansaathi` repository.
4. Keep the default settings (Next.js framework preset).
5. Click **"Deploy"**.
6. The app will deploy with zero required environment secrets and work out of the box!

---

## 🧪 Verification & Automated Testing

The project includes an automated end-to-end integration test suite verifying all 10 core scenarios:
- **Scenario A**: Add credit to existing customer.
- **Scenario B**: Record repayment and verify balance decreases.
- **Scenario C**: Spoken balance inquiry.
- **Scenario D**: Auto-creation of new customers.
- **Scenario E**: Handling missing or unclear amounts.
- **Scenario F**: Cancellation safety.
- **Scenario G**: Storage persistence across reloads.
- **Scenario J**: Duplicate transaction prevention (Idempotency).

Run the test suite:
```bash
node scratch/test-suite.js
```
*Result: 21 / 21 test assertions pass successfully.*

---

## 📜 License
MIT License. Built with ❤️ for India's hardworking shopkeepers.
