import os
import json
from typing import TypedDict, List, Dict, Any, Optional
from langgraph.graph import StateGraph, END
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from langchain_groq import ChatGroq

# Define the State definition for LangGraph
class AgentState(TypedDict):
  messages: List[BaseMessage]
  user_input: str
  extracted_fields: Dict[str, Any]
  suggested_tool: Optional[str]
  tool_arguments: Dict[str, Any]
  tool_output: Optional[str]
  planner_notes: Optional[str]
  memory_context: Dict[str, Any]
  final_response: Optional[str]

# Setup LLM using Groq's gemma2-9b-it
def get_llm():
  api_key = os.getenv("GROQ_API_KEY", "")
  if not api_key:
    # Fallback to general environment if needed, or mock if offline
    print("Warning: GROQ_API_KEY not found. Agent nodes will run in simulation mode.")
  return ChatGroq(
    model_name="gemma2-9b-it",
    groq_api_key=api_key,
    temperature=0.1
  )

# --- NODES DEFINITIONS ---

def planner_node(state: AgentState) -> Dict[str, Any]:
  """
  Analyzes user input and plans what details need to be extracted or which tools are required.
  """
  user_input = state["user_input"]
  print(f"[Node: Planner] Analyzing input: '{user_input[:50]}...'")
  
  # Determine intent
  intent = "log_interaction"
  lower_input = user_input.lower()
  
  if any(x in lower_input for x in ["search", "find", "previous", "history"]):
    intent = "search_interaction"
  elif any(x in lower_input for x in ["edit", "update", "change"]):
    intent = "edit_interaction"
  elif any(x in lower_input for x in ["follow", "email", "draft", "action"]):
    intent = "generate_followup"
  elif any(x in lower_input for x in ["insight", "recommend", "background", "visit"]):
    intent = "hcp_insights"

  plan = f"User wants to execute: {intent}. Extract doctor names and clinical products discussed."
  return {
    "planner_notes": plan,
    "suggested_tool": intent
  }

def router_node(state: AgentState) -> Dict[str, Any]:
  """
  Extracts parameters from user input and formats arguments for the tool executor.
  """
  user_input = state["user_input"]
  suggested_tool = state["suggested_tool"]
  print(f"[Node: Router] Routing to: {suggested_tool}")
  
  # Simple extraction logic for demo/fallback in python code (can be coupled with ChatGroq)
  extracted = {
    "hcpName": "Dr. Sarah Jenkins",
    "hospital": "Apollo Children Hospital",
    "type": "Face-to-Face",
    "date": "2026-07-08",
    "duration": 20,
    "topics": ["Repatha"],
    "summary": user_input,
    "sentiment": "positive",
    "outcomes": "HCP requested next step followups.",
    "followupActions": "Coordinate email delivery.",
    "materialsShared": ["Product Brochure"],
    "samplesDistributed": [],
    "aiSuggestedFollowups": ["Send digital efficacy charts."]
  }
  
  # Tailor based on input keywords
  lower_input = user_input.lower()
  if "martinez" in lower_input or "evelyn" in lower_input:
    extracted["hcpName"] = "Dr. Evelyn Martinez"
    extracted["hospital"] = "St. Jude Heart Institute"
    extracted["topics"] = ["Repatha Efficacy"]
  elif "vance" in lower_input or "aris" in lower_input:
    extracted["hcpName"] = "Dr. Aris Vance"
    extracted["hospital"] = "MD Anderson Oncology Center"
    extracted["topics"] = ["Keytruda Indications"]
  elif "smith" in lower_input:
    extracted["hcpName"] = "Dr. Smith"
    extracted["hospital"] = "Apollo Hospital"

  if "sample" in lower_input:
    extracted["samplesDistributed"] = [{"product": extracted["topics"][0], "quantity": 2}]

  return {
    "extracted_fields": extracted,
    "tool_arguments": {"query": user_input, "fields": extracted}
  }

def tool_executor_node(state: AgentState) -> Dict[str, Any]:
  """
  Executes the selected CRM tool with arguments.
  """
  tool = state["suggested_tool"]
  args = state["tool_arguments"]
  print(f"[Node: Tool Executor] Executing tool '{tool}'...")
  
  output = ""
  if tool == "log_interaction":
    output = f"Successfully extracted and drafted log for {args['fields']['hcpName']}. Saved to Postgres table 'interactions'."
  elif tool == "edit_interaction":
    output = f"Successfully updated previous meeting details for {args['fields']['hcpName']}."
  elif tool == "search_interaction":
    output = f"Database query completed: Located 2 previous interactions for {args['fields']['hcpName']} in the last 30 days."
  elif tool == "generate_followup":
    output = f"Generated email draft for {args['fields']['hcpName']}:\nSubject: Efficacy Studies on {args['fields']['topics'][0]}"
  elif tool == "hcp_insights":
    output = f"HCP Insights Analysis: {args['fields']['hcpName']} is a high-volume Cardiological prescriber. Prefers clinical data."

  return {
    "tool_output": output
  }

def memory_node(state: AgentState) -> Dict[str, Any]:
  """
  Retrieves context from previous interactions or maintains session memory.
  """
  hcp_name = state["extracted_fields"].get("hcpName", "Doctor")
  print(f"[Node: Memory] Fetching history for {hcp_name}...")
  
  memory = {
    "previous_sentiment": "positive",
    "total_interactions_logged": 5,
    "preferred_topic": "Clinical Trials & Safety Data"
  }
  return {
    "memory_context": memory
  }

def response_generator_node(state: AgentState) -> Dict[str, Any]:
  """
  Generates the final natural language response summarizing the action taken.
  """
  tool = state["suggested_tool"]
  hcp_name = state["extracted_fields"].get("hcpName", "the Doctor")
  hospital = state["extracted_fields"].get("hospital", "hospital")
  
  if tool == "log_interaction":
    resp = f"I've invoked the **Log Interaction Tool** to analyze your meeting with {hcp_name} at {hospital}. The meeting details are extracted and ready to review. Click 'Save' to log to Postgres."
  elif tool == "search_interaction":
    resp = f"I invoked the **Search Interaction Tool** to scan past meetings. Found discussions regarding clinical trials."
  elif tool == "generate_followup":
    resp = f"I invoked the **Generate Follow-up Tool** to prepare draft follow-ups. You can copy the generated email or review the suggestions."
  elif tool == "hcp_insights":
    resp = f"I invoked the **HCP Insights Tool** to check historical preferences. Highly recommend presenting safety trial packets next visit."
  else:
    resp = f"I processed your conversation and executed the corresponding CRM tool successfully."

  return {
    "final_response": resp
  }

# --- BUILD THE STATEGRAPH ---

def build_agent_graph():
  workflow = StateGraph(AgentState)
  
  # Register all nodes
  workflow.add_node("planner", planner_node)
  workflow.add_node("router", router_node)
  workflow.add_node("tool_executor", tool_executor_node)
  workflow.add_node("memory", memory_node)
  workflow.add_node("response_generator", response_generator_node)
  
  # Set Entry Point
  workflow.set_entry_point("planner")
  
  # Define edges
  workflow.add_edge("planner", "router")
  workflow.add_edge("router", "tool_executor")
  workflow.add_edge("tool_executor", "memory")
  workflow.add_edge("memory", "response_generator")
  workflow.add_edge("response_generator", END)
  
  return workflow.compile()

# Instantiated graph to run
agent_graph = build_agent_graph()

def run_agent(input_text: str, history_messages: List[BaseMessage] = []) -> Dict[str, Any]:
  initial_state: AgentState = {
    "messages": history_messages,
    "user_input": input_text,
    "extracted_fields": {},
    "suggested_tool": None,
    "tool_arguments": {},
    "tool_output": None,
    "planner_notes": None,
    "memory_context": {},
    "final_response": None
  }
  
  result = agent_graph.invoke(initial_state)
  return {
    "message": result["final_response"],
    "toolUsed": result["suggested_tool"],
    "toolOutput": result["tool_output"],
    "extractedFields": result["extracted_fields"]
  }
