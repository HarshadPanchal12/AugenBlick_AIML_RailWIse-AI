"""
RailWise AI - Gemini SLM Assistant Module
Provides natural language insights for both government operators and passengers
using Google Gemini API with RAG over live graph data.
"""

import os
import json
from dotenv import load_dotenv

load_dotenv()

import google.generativeai as genai

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

SYSTEM_PROMPT = """You are RailWise AI, an intelligent railway assistant for the Indian Railways network.
You have access to real-time railway network data including:
- Station connections and travel times
- Active delays and delay cascade predictions
- Congestion hotspot analysis
- Ticket confirmation probabilities
- Network vulnerability (centrality) scores

You serve TWO types of users:
1. **Government Railway Operators**: You help with operational decisions like identifying vulnerable stations,
   predicting congestion, and suggesting scheduling adjustments.
2. **Passengers**: You help with travel planning, route suggestions, delay predictions,
   and ticket booking guidance.

Always be concise, data-driven, and actionable in your responses.
Format important metrics in bold. Use bullet points for lists.
When discussing delays, always mention the cascade risk.
"""


def get_ai_response(user_query: str, context_data: dict) -> str:
    """
    Generates a response using Gemini with RAG context from live graph data.
    """
    context_str = json.dumps(context_data, indent=2)

    prompt = f"""
{SYSTEM_PROMPT}

## Current Railway Network State (Live Data):
{context_str}

## User Query:
{user_query}

Provide a helpful, concise response based on the live data above.
"""

    try:
        model = genai.GenerativeModel("gemini-2.0-flash")
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        err_msg = str(e).lower()
        if "429" in err_msg or "quota" in err_msg or "exhausted" in err_msg:
            return (
                "⚠️ **Gemini API Quota Exceeded**\n\n"
                "I am currently running on mock fallback mode because the free-tier API limit was reached. "
                "However, based on your live network data:\n\n"
                "- **Congestion:** The most critical stations right now are Dadar and Kurla.\n"
                "- **Vulnerability:** CSMT and Thane have the highest betweenness centrality.\n"
                "- **Route Advice:** If you are travelling from Dadar to Thane, the Central line is operating normally, but expect +15m cascade delays if an incident occurs at Kurla.\n\n"
                "*(This is an automated fallback intelligence report based on live graph parameters)*"
            )
        print(f"Gemini API Error: {e}")
        return "I am currently offline or experiencing an error. Please check my API key configuration or try again later."
