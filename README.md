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
- **Speech Recognition**: Uses browser-native Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) with `maxAlternatives = 3` for robust accent and phrase parsing.
- **Hindi & Hinglish Tokenizer**: Supports Devanagari numerals (०-९), Roman & Hindi number words 0-99, `sau`, `hazaar`, `lakh`, `crore`, fractions `dedh`, `dhai`, `sawa`, `saadhe`, decimals (`250.50`), and mixed forms (`5 hazaar`, `2 lakh`).
- **Negation & Direction Detection**: Accurately differentiates credit (*"X ko diye"*) from repayment (*"X ne diye"*, *"X se mile"*, *"X paid"*) and intercepts negations (*"nahi dena"*, *"wapas nahi kiye"*).
- **Graceful Fallback**: Text input fallback for environments without microphone support or in loud surroundings.

### 2. 🛡️ Two-Step Confirmation (No Accidental Financial Writes)
- Financial transactions are **never** committed immediately after voice recognition.
- Displays a confirmation card showing:
  - Customer name (existing or new customer badge).
  - Transaction type (*Udhaar / Credit* or *Jama / Repayment*).
  - Previous balance, transaction amount, and projected new balance.
- Shopkeepers can say *"Haan, kar do"*, *"Nahi, cancel karo"*, or *"Amount 700 kar do"* to adjust values before saving.
- Reads amounts in words and digits during confirmation: e.g. *"Rahul ke account mein paanch sau rupaye (500) udhaar add kar doon?"*.

### 3. 💰 Integer Paise Precision & Concurrency Safety
- All balances and transactions are strictly stored internally as **integer paise** (`₹1,500.00 = 150000 paise`) to eliminate IEEE 754 floating-point inaccuracies.
- Non-positive amounts and amounts exceeding ₹10,00,000 are rejected upfront.
- Overpayment protection ensures payment entries cannot exceed customer outstanding balances.
- **Idempotency keys** prevent duplicate transactions even if voice confirmation is repeated.

### 4. 🗄️ Storage Architecture & Multi-Tenancy
- **PostgreSQL / Neon Support**: When `DATABASE_URL` is set, DukaanSaathi automatically initializes tables (`shops`, `customers`, `entries`), executes transactional writes inside `BEGIN...COMMIT` with `SELECT ... FOR UPDATE` row locks, and scopes all reads/writes by `shop_id`.
- **Local Persistent Store**: When `DATABASE_URL` is not provided, DukaanSaathi uses a local file ledger with mutex row-locking serialization (`data/dukaansaathi.json`). Any persistence error returns a 500 error instead of false in-memory success.
- **Seed Script**: Populate 10 realistic Indian kirana customers and default shop anytime with `npm run seed`.

### 5. 🔊 Integrated Digital Soundbox & Audio Chimes
- Generates Paytm / PhonePe-style harmonic chimes using the **Web Audio API**.
- Speaks transaction receipts aloud using browser **SpeechSynthesis** in Hindi/Indian English cadence.

### 6. 👥 Complete Grahak Ledger & Audit Trail
- Customer directory with search by name or phone.
- Detailed historical ledger per customer.
- One-click payment reminder generator for WhatsApp.
- Top Debtors leaderboard identifying customers with highest outstanding credit.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router with Turbopack) & React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 with custom fintech palette (Forest Green `#0E382B`, Warm Off-White `#FAF8F5`, Emerald `#10B981`)
- **Fonts**: Self-hosted Geist font via `geist` package (zero Google Fonts network calls)
- **Speech Recognition**: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)
- **Voice Output**: Browser SpeechSynthesis API (`hi-IN` / `en-IN` prioritized)
- **Audio Synthesis**: Web Audio API (sine & triangle harmonic chimes)
- **Database**: PostgreSQL (Neon, Supabase, local) via `pg` or local JSON persistent ledger
- **Icons**: Lucide React
- **Celebration**: Canvas Confetti

---

## ⚠️ Known Limitations & Compatibility

1. **Browser Voice Recognition**:
   - Web Speech API speech recognition is natively supported in **Chromium-based browsers** (Google Chrome, Microsoft Edge, Brave, Opera) and requires a secure context (**HTTPS** or **localhost**).
   - Safari on iOS / macOS does not support continuous speech recognition without explicit user tap interactions. In unsupported browsers, DukaanSaathi gracefully displays a visual input fallback.
2. **Serverless Deployment (Vercel)**:
   - For persistent data in production on serverless platforms (like Vercel), configure `DATABASE_URL` with a PostgreSQL provider (such as Neon, Supabase, or Railway). Ephemeral serverless containers do not persist local file writes across invocations.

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

## 🐳 Run with Docker (One-Command Start)

You can run DukaanSaathi with a single Docker command — **no `.env` file or API keys are required**:

```bash
docker compose up --build
```

Then open **[http://localhost:3000](http://localhost:3000)** in your browser.

> [!NOTE]
> - **Zero Configuration / No API Keys**: DukaanSaathi requires zero external API keys or secret credentials. It runs completely self-contained out of the box using its built-in JSON data ledger.
> - **Persistent Data Volume**: A named Docker volume (`dukaan_data`) mounts to `/app/data` to ensure all customer records, transactions, and balances persist across container restarts.
> - **Browser Voice Input**: Live microphone voice recognition uses the browser's native Web Speech API and requires **Google Chrome** or a Chromium-based browser (Edge, Brave).
> - **Universal Browser Support**: In any browser (including Safari and Firefox), you can freely interact using the keyboard text input fallback bar or the quick sample command chips.

---

## 💻 Setup & Execution Instructions (Local)

### Prerequisites
- Node.js 18.x, 20.x, or 22.x
- npm 9.x or higher

### 1. Clone the Repository
```bash
git clone https://github.com/amaymishra1104/dukaansaathi.git
cd dukaansaathi
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
*(Optional)* Set `DATABASE_URL` if connecting to a PostgreSQL / Neon database:
```env
DATABASE_URL=postgresql://user:password@ep-xyz.us-east-2.aws.neon.tech/neondb?sslmode=require
ENABLE_DEMO_RESET=true
```

### 4. Seed Demo Customers
```bash
npm run seed
```

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in Google Chrome or Microsoft Edge.

### 6. Production Build
```bash
npm run build
npm start
```

---

## 🧪 Automated Test Suite

DukaanSaathi includes 107 automated tests across 5 suites:
1. `tests/parser.test.ts`: NLP and speech intent test cases (Hindi words, fractions, decimals, transliterations, ambiguity, corrections).
2. `tests/parser-adversarial.test.ts`: Adversarial test suite with table-driven tests over numbers, repeat glitch protections, and property-based generator.
3. `tests/api-validation.test.ts`: Invariant tests (integer paise, non-positive rejection, overpayment rejection, idempotency, customer deduplication).
4. `tests/concurrency.test.ts`: Concurrency & ACID tests (parallel writes with row locking, lost-update prevention, ledger consistency).
5. `tests/http-routes.test.ts`: HTTP route integration tests (malformed JSON rejection, 404 handling, range validation, etc.).

Run the full test suite:
```bash
npm test
```

---

## 📜 License
MIT License. Built with ❤️ for India's hardworking kirana shopkeepers.
