# AI-First HCP Interaction CRM - Module

An enterprise-grade, production-ready Healthcare Professional (HCP) Interaction Log and Analytical Companion. This system replaces legacy, high-friction pharmaceutical CRMs (such as Veeva or Salesforce Health Cloud) with an intuitive dual-input workspace: an interactive structured compliance form and a stateful conversational AI assistant built using **LangGraph** and **Groq (gemma2-9b-it)**.

---

## 🎨 Visual Identity & Interface Architecture

The application implements a high-contrast corporate slate theme optimizing medical representative workflows:
* **Left Column (Log Interaction Form)**: Handles manual entries, strict FDA medical validation, interactive material sharing checklists, and real-time sample distribution tracking.
* **Right Column (LangGraph Copilot Chat)**: Dictates or processes raw clinical logs, executes actual state transitions, displays active execution traces (Planner ➔ Router ➔ Executor ➔ Memory ➔ Generator), and outputs copy-ready, compliance-friendly suggestions.
* **HCP Analytics Insights**: Automatically displays physician segment tiers (e.g. Segment A, B, C prescribers) and calculates recommended visitation timelines based on cycle logs.

---

## 🏗️ Technical Stack

### Frontend Client
* **React 19 & TypeScript 5** (Strict typing and custom hook abstractions)
* **Redux Toolkit** (Global state management for rapid manual and conversational form synchronizations)
* **Tailwind CSS & Motion** (Fluid dashboard grids, micro-animations, and entry transitions)
* **Google Inter & JetBrains Mono Fonts** (Inter for primary layouts, JetBrains Mono for system traces)

### Backend Services
* **Python 3.10 & FastAPI** (Async high-performance REST routes)
* **LangGraph (StateGraph)** (Stateful multi-node conversation planning and routing)
* **LangChain Groq (gemma2-9b-it)** (Accurate clinical terminology extraction)
* **SQLAlchemy & PostgreSQL** (Highly normalized relational data tables)
* **Express & Node.js (Live Container Ingress)** (Vite development and static production server running on Port 3000)

---

## 📁 Repository Folder Structure

```text
├── .env.example                # Declared environment variables
├── package.json                # React/Vite/Express dev requirements
├── server.ts                   # Express full-stack proxy running on port 3000
├── index.html                  # Main SPA entry point
├── metadata.json               # Platform capabilities metadata
├── tsconfig.json               # Strict compiler configs
│
├── src/                        # React Frontend Codebase
│   ├── App.tsx                 # Main Interactive Dashboard
│   ├── index.css               # Global tailwind styles & Inter font declaration
│   ├── main.tsx                # Client bootstraper (Redux Wrapped)
│   ├── types.ts                # Structured TS models (HCP, Interaction, ChatMessage)
│   └── store/                  # Redux State Management
│       ├── index.ts            # Global store setup
│       └── crmSlice.ts         # Syncing form and chat states
│
├── backend/                    # Python API Codebase
│   ├── Dockerfile              # Container deployment spec
│   ├── docker-compose.yml      # Multi-container orchestration (DB, API, Client)
│   ├── requirements.txt        # Backend dependencies
│   ├── schema.sql              # Normalized PostgreSQL DB tables
│   ├── HCP_CRM_Postman_Collection.json  # Pre-made API test suites
│   └── app/
│       ├── main.py             # FastAPI entry routes & CRUD endpoints
│       ├── agent.py            # LangGraph StateGraph (Planner ➔ Router ➔ Executor)
│       ├── database.py         # SQLAlchemy DB connection setup
│       └── models.py           # Relational schemas (HCPs, Interactions, Samples)
│
├── docs/
│   └── api.md                  # REST & Agent endpoint documentation
├── video-script/
│   └── script.md               # 3-minute medical rep onboarding voiceover guide
└── architecture/
    └── architecture_diagram.txt # ASCII dataflow diagram
```

---

## 🔄 StateGraph Agent Workflow (LangGraph)

When a medical representative types or dictates a meeting, the raw string is channeled into our LangGraph StateGraph engine:

```text
[ START ]
   │
   ▼
1. Planner Node  ────► Analyzes text, identifies user intent, maps strategy.
   │
   ▼
2. Router Node   ────► Extracts doctor, hospital, sample counts, and products.
   │
   ▼
3. Tool Executor ────► Invokes specialized CRM API tools:
   │                     - log_interaction
   │                     - edit_interaction
   │                     - search_interaction
   │                     - generate_followup
   │                     - hcp_insights
   │
   ▼
4. Memory Node   ────► Retrieves physician preferences & historical tier.
   │
   ▼
5. Response Gen  ────► Formulates conversational summary & updates form state.
   │
   ▼
 [ END ]
```

---

## ⚡ Setup & Run Instructions

### 1. Fast Full-Stack Local Execution (Port 3000)

Your workspace is pre-configured with a custom Express + Vite server that handles API proxy routing and serves as the primary ingress node.

1. **Install Base Dependencies**:
   ```bash
   npm install
   ```

2. **Run in Development Mode**:
   ```bash
   npm run dev
   ```
   *Your browser preview will load at `http://localhost:3000` with the fully operational interactive client, live data ledger, and smart simulated AI fallback.*

3. **Build and Compile**:
   ```bash
   npm run build
   ```

---

### 2. Standalone Python Backend Setup (Port 8000)

To launch the independent Python FastAPI backend with LangGraph and Groq:

1. **Create Virtual Environment**:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Set Environment Variables**:
   Create a `.env` file inside the `backend/` directory:
   ```env
   DATABASE_URL=postgresql://postgres:postgrespassword@localhost:5432/hcp_crm
   GROQ_API_KEY=your_actual_groq_api_key_here
   ```

4. **Launch Server**:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   *FastAPI docs will render at `http://localhost:8000/docs`.*

---

### 3. Docker Compose Multi-Container Orchestration

To run the complete PostgreSQL DB, Python FastAPI Backend, and Vite Frontend together:

```bash
docker-compose up --build
```
This boots:
* **Postgres Database**: `localhost:5432`
* **FastAPI Backend**: `localhost:8000`
* **Vite Frontend**: `localhost:3000`

---

## 🗄️ Relational Database Schema (PostgreSQL)

The system is fully normalized to avoid data redundancies and maintain enterprise compliance integrity:

1. **`users`**: Medical Representatives tracking roles and email indices.
2. **`hcps`**: Professional profiles containing physician specialties, titles, affiliations, and prescriber segments.
3. **`products`**: Clinical pharmaceuticals (e.g. Repatha, Keytruda) map details.
4. **`interactions`**: The central meeting ledger recording times, durations, outcomes, and sentiments.
5. **`materials_shared`**: Association mapping Brochures and Trial Papers shared in meetings.
6. **`samples_distributed`**: Transaction histories tracking sample counts allocated to physicians.
7. **`followups`**: Pending/Completed actions mapped directly to meetings.

To initialize database schemas, run the raw queries in `backend/schema.sql` directly inside your Postgres editor.

---

## 🔤 Google Inter Font Installation Instructions

To verify typography consistency across different web clients, Inter is imported directly in `src/index.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}
```

This guarantees crisp display quality and legibility across high-density enterprise displays.

---

## 🛡️ Enterprise Troubleshooting

#### 1. "Vite Failed to Connect to WebSocket"
* **Reason**: Hot Module Replacement (HMR) is disabled in the container environment via `DISABLE_HMR=true`.
* **Fix**: This console warning is fully harmless and should be ignored; state refreshes are handled sequentially by the compiler.

#### 2. "Groq API Key / Gemini API Key Missing"
* **Reason**: Secret keys were not supplied in the `.env` or system variables.
* **Fix**: The client automatically boots into a **Smart Simulation Mode**, ensuring all tool extractions, dropdown syncs, and historical saves are 100% interactive for user testing without requiring live API keys.
