# AI-First HCP CRM Interaction Module - API Documentation

The server exposes REST and AI agent endpoints on port `3000` (live proxy) and `8000` (FastAPI backend).

---

## 1. Conversational Agent Copilot

### `POST /api/chat`
Invokes the LangGraph StateGraph engine to analyze meeting summaries and extract structured fields.

* **Request Body**:
  ```json
  {
    "message": "Today I met Dr. Sarah Jenkins at Apollo Children Hospital. We discussed Repatha. She requested clinical trial papers. I gave her 3 samples.",
    "history": []
  }
  ```

* **Response Structure (200 OK)**:
  ```json
  {
    "success": true,
    "message": "I've processed your meeting with Dr. Jenkins and extracted the details into your log form...",
    "toolUsed": "log_interaction",
    "toolOutput": "Successfully logged interaction for Dr. Sarah Jenkins.",
    "extractedFields": {
      "hcpName": "Dr. Sarah Jenkins",
      "hospital": "Apollo Children Hospital",
      "type": "Face-to-Face",
      "date": "2026-07-08",
      "duration": 20,
      "topics": ["Repatha Efficacy"],
      "summary": "Discussed pediatric vaccine supplies and Repatha lipid trials.",
      "sentiment": "positive",
      "outcomes": "HCP requested hardcopy clinical studies.",
      "followupActions": "Send study results via follow-up next Monday.",
      "materialsShared": ["FOURIER Trial Paper"],
      "samplesDistributed": [
        { "product": "Repatha 140mg/mL Syringe", "quantity": 3 }
      ],
      "aiSuggestedFollowups": [
        "Email digital link to lipid results",
        "Deliver hardcopy printed trial sheets"
      ]
    }
  }
  ```

---

## 2. Interaction Ledger CRUD

### `GET /api/interactions`
Retrieve all logged medical representative meetings from the database.

* **Response Structure**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "int-1",
        "hcpId": "hcp-1",
        "hcpName": "Dr. Evelyn Martinez",
        "hospital": "St. Jude Heart Institute",
        "type": "Face-to-Face",
        "date": "2026-06-25",
        "time": "14:30",
        "duration": 30,
        "summary": "Met with Dr. Martinez to discuss lipid trial outcomes...",
        "sentiment": "very-positive"
      }
    ]
  }
  ```

### `POST /api/interactions`
Commits a new meeting log to the secure ledger.

* **Request Body**: (Identical to `extractedFields` schema above)

---

## 3. Search and Analytical Insights

### `GET /api/search?q={query}`
Performs a full-text SQL ILIKE search through doctor names, hospital names, and summaries.

### `GET /api/insights/{hcpId}`
Calculates pharmaceutical representative insights, segment tier classifications, and historical sentiment metrics.
