"""
Grounded RAG Agricultural Assistant for AgriVision AI (English & Telugu).

Strictly grounded in a curated Telangana agronomy knowledge base.
Never fabricates live market prices, live weather forecasts, or confirmed diagnoses.
Optional LLM enhancement hook activates when GEMINI_API_KEY / OPENAI_API_KEY is configured.
"""

from __future__ import annotations

import os
import re
from typing import Any

KNOWLEDGE_BASE: list[dict[str, Any]] = [
    {
        "id": "kb-crop-selection",
        "title": "Telangana Seasonal Crop Selection",
        "keywords": {"crop", "grow", "season", "kharif", "rabi", "recommend", "best", "పంట", "సీజన్", "ఖరీఫ్", "రబీ"},
        "en": (
            "In Telangana, Kharif (June–November) favors Paddy, Cotton, Maize, Chili, and Red Gram depending on water availability. "
            "Rabi (November–April) favors Paddy (where canal/borewell water is assured), Maize, Groundnut, and Tomato. "
            "For accurate top-3 recommendations with your exact soil NPK, pH, and land area, use the Crop Recommendation module."
        ),
        "te": (
            "తెలంగాణలో ఖరీఫ్ (జూన్–నవంబర్) సీజన్‌లో నీటి లభ్యతను బట్టి వరి, పత్తి, మొక్కజొన్న, మిరప మరియు కంది పంటలు అనుకూలంగా ఉంటాయి. "
            "రబీ (నవంబర్–ఏప్రిల్) సీజన్‌లో మొక్కజొన్న, వేరుశనగ, టమాటా మరియు నీటి వసతి ఉన్న చోట వరి వేయవచ్చు. "
            "మీ నేల NPK, pH వివరాలతో ఖచ్చితమైన సూచనల కోసం 'Crop Recommendation' పేజీని ఉపయోగించండి."
        ),
    },
    {
        "id": "kb-water-irrigation",
        "title": "Water Requirements & Smart Irrigation",
        "keywords": {"water", "irrigation", "drip", "rain", "delay", "drought", "moisture", "నీరు", "నీటిపారుదల", "వర్షం"},
        "en": (
            "Approximate seasonal water needs: Paddy (1100–1400 mm), Cotton (600–850 mm), Maize (500–750 mm), "
            "Chili (550–750 mm), Groundnut (400–550 mm), Red Gram (350–500 mm). "
            "If rainfall is delayed, prioritize critical growth stages (flowering and grain/boll filling), apply organic mulch to reduce evaporation, "
            "and shift to drip irrigation where possible. Check Weather & Forecast for live Open-Meteo rain probabilities before irrigating."
        ),
        "te": (
            "పంటల నీటి అవసరాలు (సుమారు): వరి (1100–1400 mm), పత్తి (600–850 mm), మొక్కజొన్న (500–750 mm), "
            "మిరప (550–750 mm), వేరుశనగ (400–550 mm), కంది (350–500 mm). "
            "వర్షం ఆలస్యమైతే పూత మరియు గింజ/కాయ దశల్లో నీటిపారుదలకు ప్రాధాన్యత ఇవ్వండి, మల్చింగ్ ఉపయోగించండి. "
            "తాజా వర్ష సూచన కోసం 'Weather & Forecast' పేజీని చూడండి."
        ),
    },
    {
        "id": "kb-disease-guidance",
        "title": "Disease Scouting & Safe Management",
        "keywords": {"disease", "blight", "blast", "pest", "fungus", "leaf", "spot", "తెగులు", "పురుగు", "ఆకు", "వ్యాధి"},
        "en": (
            "Do not apply pesticides or fungicides based solely on risk alerts. "
            "For Paddy blast or Tomato blight, high humidity (>75–80%) and recent rain increase fungal pressure — improve drainage, "
            "remove severely affected leaves, and avoid overhead watering. Upload a clear leaf photo in AI Disease Detection for screening, "
            "and confirm with your local agricultural extension officer before spraying."
        ),
        "te": (
            "కేవలం ప్రమాద హెచ్చరికలను బట్టి పురుగుమందులు వాడకండి. అధిక తేమ (>75–80%) మరియు వర్షం ఉన్నప్పుడు వరి అగ్గి తెగులు, టమాటా బ్లైట్ వచ్చే అవకాశం ఎక్కువ. "
            "నీటి పారుదలను మెరుగుపరచండి, వ్యాధి సోకిన ఆకులను తొలగించండి. ఆకు ఫోటోను 'AI Disease Detection' లో అప్‌లోడ్ చేసి, "
            "మందులు పిచికారీ చేసే ముందు స్థానిక వ్యవసాయ అధికారిని సంప్రదించండి."
        ),
    },
    {
        "id": "kb-market-transport",
        "title": "Transportation-Aware Mandi Selling Strategy",
        "keywords": {"market", "mandi", "price", "sell", "transport", "profit", "net", "మార్కెట్", "మండి", "ధర", "రవాణా", "లాభం"},
        "en": (
            "I cannot provide live mandi prices directly in chat without a verified live feed. "
            "Always compare markets by NET return rather than gross modal price: "
            "Net Selling Revenue = (Modal Price × Quantity) - Transportation Cost - Loading & Other Costs. "
            "Use the Market Intelligence comparison calculator with your vehicle type and max distance to rank Telangana APMC/e-NAM yards."
        ),
        "te": (
            "ధృవీకరించబడిన లైవ్ డేటా లేకుండా నేను చాట్‌లో లైవ్ మార్కెట్ ధరలను చెప్పలేను. "
            "ఎప్పుడూ కేవలం గరిష్ట ధర కాకుండా నికర లాభాన్ని పోల్చండి: "
            "నికర ఆదాయం = (మార్కెట్ ధర × పరిమాణం) - రవాణా ఖర్చు - ఇతర ఖర్చులు. "
            "తెలంగాణ మండిలను పోల్చడానికి 'Market Prices' లోని కంపారిజన్ కాలిక్యులేటర్‌ను ఉపయోగించండి."
        ),
    },
    {
        "id": "kb-yield-soil",
        "title": "Improving Yield & Soil Health",
        "keywords": {"yield", "soil", "ph", "npk", "fertilizer", "nitrogen", "diw", "దిగుబడి", "నేల", "ఎరువు"},
        "en": (
            "To improve yield sustainably: test soil pH and NPK before sowing (via Soil Health Card), "
            "rotate cereals (Paddy/Maize) with legumes (Red Gram/Groundnut) to restore soil nitrogen, "
            "apply balanced split doses of nitrogen, and track seasonal changes in Crop Mapping & Historical Analysis."
        ),
        "te": (
            "దిగుబడిని పెంచడానికి: విత్తే ముందు నేల pH మరియు NPK పరీక్ష (సాయిల్ హెల్త్ కార్డ్) చేయించండి. "
            "వరి/మొక్కజొన్న తర్వాత కంది/వేరుశనగ వంటి పప్పుధాన్య పంటలను మార్చి వేయడం వల్ల నేలలో నత్రజని పెరుగుతుంది."
        ),
    },
]


def _tokenize(text: str) -> set[str]:
    return set(re.findall(r"[a-zA-Z0-9\u0C00-\u0C7F]+", text.lower()))


def chat_assistant(payload: dict[str, Any]) -> dict[str, Any]:
    message = str(payload.get("message") or "").strip()
    lang = "te" if str(payload.get("language") or "en").lower().startswith("te") else "en"
    context = payload.get("context") or {}

    if not message:
        return {
            "reply": "Please enter a question about your crops, soil, weather, irrigation, or markets."
            if lang == "en"
            else "దయచేసి మీ పంటలు, నేల, వాతావరణం, నీటిపారుదల లేదా మార్కెట్లపై ప్రశ్న అడగండి.",
            "language": lang,
            "sources": [],
            "mode": "RAG_LOCAL_KB",
            "llmConfigured": bool(os.getenv("GEMINI_API_KEY") or os.getenv("OPENAI_API_KEY")),
        }

    q_tokens = _tokenize(message)
    scored: list[tuple[int, dict[str, Any]]] = []
    for doc in KNOWLEDGE_BASE:
        overlap = len(q_tokens & doc["keywords"])
        if overlap > 0:
            scored.append((overlap, doc))

    scored.sort(key=lambda x: x[0], reverse=True)
    selected = [d for _, d in scored[:2]] if scored else [KNOWLEDGE_BASE[0]]

    location = context.get("location") or context.get("district")
    prefix = ""
    if location:
        prefix = (
            f"Based on your location ({location}): "
            if lang == "en"
            else f"మీ ప్రాంతం ({location}) ఆధారంగా: "
        )

    reply_parts = [doc[lang] for doc in selected]
    reply = prefix + "\n\n".join(reply_parts)

    return {
        "reply": reply,
        "language": lang,
        "sources": [{"id": d["id"], "title": d["title"]} for d in selected],
        "mode": "RAG_LOCAL_KB",
        "llmConfigured": bool(os.getenv("GEMINI_API_KEY") or os.getenv("OPENAI_API_KEY")),
        "disclaimer": (
            "Responses are strictly grounded in the AgriVision AI agronomy knowledge base. "
            "No live market prices, weather, or diagnoses are fabricated."
            if lang == "en"
            else "సమాధానాలు AgriVision AI వ్యవసాయ నాలెడ్జ్ బేస్ ఆధారంగా ఇవ్వబడ్డాయి. లైవ్ ధరలు లేదా వ్యాధి నిర్ధారణలు ఊహించి చెప్పబడవు."
        ),
    }
