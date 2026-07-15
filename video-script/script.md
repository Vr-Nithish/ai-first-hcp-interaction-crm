# AI-First HCP CRM Interaction Screen Onboarding Video Script

**Duration**: 3 Minutes
**Audience**: Internal Product Managers & Medical Representatives

---

## 0:00 - Introduction & The Challenge
* **Visual**: Show the full dashboard on screen. Move the mouse to highlight the clean split-screen: Left Side has the structured log form, Right Side has the conversational AI assistant.
* **Audio**: "Welcome back. Logging HCP interactions with physicians is historically the most tedious part of a medical representative's day. Standard CRMs force you to manually click 20 dropdowns after a busy meeting. Today, we are launching our AI-First HCP Interaction Module—combining rigid corporate compliance with conversational agency."

---

## 0:45 - Scene 1: Manual Structured Logging with AI recommendations
* **Visual**: Select "Dr. Sarah Jenkins" from the doctor dropdown. Show how the Affiliated Hospital automatically populates. Add some samples.
* **Audio**: "On the left, we have our manual structured log mode. It is fully validated and reactive. If I select Dr. Jenkins, the St. Jude or Apollo affiliation resolves instantly. I can track the duration, check product topics like Repatha, and distribute samples. Notice how the AI recommendation engine suggests next steps that I can instantly copy into my plan with one click."

---

## 1:30 - Scene 2: Conversational Logging with LangGraph StateGraph
* **Visual**: Click the first preset text chip on the chat side: *"Today I met Dr. Sarah Jenkins at Apollo Children Hospital..."*. Watch the StateGraph trace nodes light up: `[PLANNER]` -> `[ROUTER]` -> `[TOOL_EXECUTOR]` -> `[MEMORY]` -> `[RESPONSE_GENERATOR]`.
* **Audio**: "Now let's look at the magic: Conversational Logging. If I dictate or type our meeting summary naturally: 'Today I met Dr. Sarah Jenkins... she liked our efficacy slides... I gave her 2 samples... follow up next Monday.' Watch the LangGraph state trace. The planner analyzes my intent, the router extracts the entities, the tool executor commits the log, the memory recalls past history, and the response generator fills the left form completely and accurately!"

---

## 2:15 - Scene 3: Insights and Search
* **Visual**: Change tabs to 'Saved History' to show the list of meetings. Select one to show how it reloads. Highlight the Bottom Analytics Insight panel.
* **Audio**: "Every saved meeting is committed to our Postgres ledger. Under our history tab, you can search past logs instantly. Selecting a physician launches the Actionable Insights panel, showing their physician segment tier, historical sentiment, and smart system recommendations for your next visit."

---

## 2:45 - Conclusion
* **Visual**: Back to the full dashboard, highlighting the FDA & HIPAA compliant banner.
* **Audio**: "This is how we transform enterprise data entry: frictionless, smart, and fully compliant. Thanks for watching, and let us know your feedback!"
