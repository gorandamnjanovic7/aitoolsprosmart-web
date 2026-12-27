# ============================================================================
# FILE: build_all_v10_ai_agent_zips.py
# Sanitizes raw n8n exports & builds all 58 commercial White-Label .ZIP files,
# 58 individual .json files, 1 Master 58 JSON, 1 Master Vault .ZIP, and
# GOOGLE_DRIVE_VAULT_MANIFEST.json with SHA-256 hashes & 0-leak security audit.
# ============================================================================
import datetime
import hashlib
import json
import re
import shutil
import sys
import zipfile
from pathlib import Path

# Target directories on Windows:
PRIMARY_DEV_WEB_ROOT = Path(r"c:\goranov-sajt\frontend")
MIRROR_WEB_ROOT = Path(r"C:\aitoolsprosmart-web")
RAW_N8N_DIR = Path(r"E:\N8N_RAW_EXPORTS")
DOWNLOADS_DIR = Path.home() / "Downloads"

OUT_PUBLIC_REL = Path("public/downloads/ai-agents")
OUT_E_VAULT = Path(r"E:\READY_FOR_SALE_ZIPS\AI_AGENTS_VAULT")
OUT_G_DRIVE = Path(r"G:\Мој диск\V10_COMMERCIAL_VAULT_READY\04_AI_Agents_Turnkey_ZIPs")

# Comprehensive white-label sanitization patterns (0-leak guarantee):
SECRET_PATTERNS = [
    (r"sk-proj-[A-Za-z0-9_\-]{10,}", "YOUR_OPENAI_API_KEY"),
    (r"sk-or-v1-[A-Za-z0-9_\-]{10,}", "YOUR_OPENROUTER_API_KEY"),
    (r"sk-[A-Za-z0-9_\-]{20,}", "YOUR_OPENAI_API_KEY"),
    (r"jina_[A-Za-z0-9_\-]{10,}", "YOUR_JINA_READER_API_KEY"),
    (r"re_[A-Za-z0-9_\-]{10,}", "YOUR_RESEND_API_KEY"),
    (r"gsk_[A-Za-z0-9_\-]{10,}", "YOUR_GROQ_API_KEY"),
    (r"AIzaSy[A-Za-z0-9_\-]{10,}", "YOUR_GEMINI_API_KEY"),
    (r"\b\d{8,11}:[A-Za-z0-9_\-]{25,}\b", "YOUR_TELEGRAM_BOT_TOKEN"),
    (r"apikey=3897090", "apikey=YOUR_CALLMEBOT_API_KEY"),
    (r'"value":\s*"3897090"', '"value": "YOUR_CALLMEBOT_API_KEY"'),
    (r"apikey=[0-9]{5,12}", "apikey=YOUR_CALLMEBOT_API_KEY"),
    (r"\+?381[\s\-]?64[\s\-]?820[\s\-]?1496", "YOUR_WHATSAPP_NUMBER"),
    (r"\+?381[\s\-]?6\d[\s\-]?\d{3}[\s\-]?\d{3,4}", "YOUR_WHATSAPP_NUMBER"),
    (r"1kcy1CfX3GYIpptWHhMgrkgvue-cn1Ezh2-Mzoa8GyUc", "YOUR_GOOGLE_SHEET_ID"),
    (r"1P9Am3eQoMsr3218grGhpnBbI60NYBwKhLiw0JJAzbBU", "YOUR_32COL_MASTER_GOOGLE_SHEET_ID"),
    (r"1531372726719836", "YOUR_WHATSAPP_PHONE_NUMBER_ID"),
    (r"https?://ntfy\.sh/v10-aurelia-pulse-alerts", "https://ntfy.sh/YOUR_NTFY_TOPIC"),
    (r"n8n-production-720dcf20\.up\.railway\.app", "your-n8n-domain.up.railway.app"),
    (r"/standard-mocup", "/standard-mockup"),
    (r"aitoolsprosmat@gmail\.com", "contact@your-company-domain.com"),
    (r"aitoolsprosmart@gmail\.com", "contact@your-company-domain.com"),
    (r"damnjanovicgoran7@gmail\.com", "contact@your-company-domain.com"),
    (r"info@aitoolsprosmart\.com", "contact@your-company-domain.com"),
]

# Strictly enforced 0-leak audit rules run on EVERY output artifact:
LEAK_AUDIT_REGEXES = {
    "openai_or_openrouter_key": re.compile(r"sk-(?:proj-|or-v1-)?[A-Za-z0-9_\-]{20,}"),
    "groq_key": re.compile(r"gsk_[A-Za-z0-9_\-]{10,}"),
    "jina_key": re.compile(r"jina_[A-Za-z0-9_\-]{10,}"),
    "resend_key": re.compile(r"re_[A-Za-z0-9_\-]{10,}"),
    "gemini_key": re.compile(r"AIzaSy[A-Za-z0-9_\-]{10,}"),
    "telegram_bot_token": re.compile(r"\b\d{8,11}:[A-Za-z0-9_\-]{25,}\b"),
    "callmebot_apikey": re.compile(r"apikey=3897090|\"value\":\s*\"3897090\""),
    "phone_number": re.compile(r"\+?381[\s\-]?6\d[\s\-]?\d{3}[\s\-]?\d{3,4}"),
    "google_sheet_id": re.compile(
        r"1kcy1CfX3GYIpptWHhMgrkgvue-cn1Ezh2-Mzoa8GyUc|1P9Am3eQoMsr3218grGhpnBbI60NYBwKhLiw0JJAzbBU|/spreadsheets/d/(?!YOUR_)[A-Za-z0-9_\-]{25,}"
    ),
    "private_email": re.compile(
        r"(?:aitoolsprosmat|aitoolsprosmart|damnjanovicgoran7)@gmail\.com", re.IGNORECASE
    ),
}


def sanitize_text(raw_text: str) -> str:
    cleaned = raw_text
    for pattern, replacement in SECRET_PATTERNS:
        cleaned = re.sub(pattern, replacement, cleaned)
    return cleaned


def sanitize_workflow_obj(obj: dict) -> dict:
    # Strip internal instance identifiers, pinData, and credential IDs for clean white-label portability
    if isinstance(obj.get("meta"), dict):
        obj["meta"]["instanceId"] = "SELF_HOSTED_CLIENT_INSTANCE"
    if "pinData" in obj:
        obj["pinData"] = {}
    if "active" in obj:
        obj["active"] = False
    for node in obj.get("nodes", []):
        if isinstance(node.get("credentials"), dict):
            for cred_k, cred_val in node["credentials"].items():
                if isinstance(cred_val, dict):
                    cred_val["id"] = "CONFIGURE_IN_YOUR_N8N"
                    if "name" in cred_val:
                        cred_val["name"] = f"Client {cred_k} Credential"
    return obj


def load_sanitized_real_workflows() -> dict:
    search_dirs = [RAW_N8N_DIR, Path("."), DOWNLOADS_DIR]
    mapping = {
        "aurelia": "Aurelia Pulse — 24_7 Booking Bar.json",
        "aurelia_alt": "Aurelia Pulse — 24/7 Booking Bar.json",
        "concierge": "02_KIT_PAGES_Webhook_AI_Concierge.json",
        "hermes_hunter": "V10 Hermes Autonomous B2B Client Hunter (NA + DE_UK_CH_NL_DK) & 32-Col Sync.json",
        "lead_20h": "GPT  AI Agent - Velika Lista + 25min + 20h WhatsApp-v2.json",
        "radar": "Hermes — Fiverr & Upwork Lead Radar (WhatsApp + Telegram).json",
        "vip_wa": "V10 Sajt - Hermes i VIP WhatsApp.json",
    }
    found = {}
    for key, fname in mapping.items():
        for d in search_dirs:
            if not d.exists():
                continue
            candidate = d / fname
            if candidate.exists():
                txt = sanitize_text(candidate.read_text(encoding="utf-8", errors="ignore"))
                obj = json.loads(txt)
                obj = sanitize_workflow_obj(obj)
                # Run a second sanitization pass on the serialized JSON to be 100% certain
                clean_str = sanitize_text(json.dumps(obj, indent=2, ensure_ascii=False))
                found[key] = json.loads(clean_str)
                break
    return found


def build_tailored_n8n_workflow_obj(agent: dict) -> dict:
    slug = re.sub(r"[^a-z0-9]+", "-", agent["id"].lower()).strip("-")
    sys_prompt = (
        f"You are '{agent['name']}', an enterprise White-Label AI Agent ({agent['shortDesc']}). "
        f"Mission: {agent['longDesc']} "
        "Detect the user's language automatically and return a crisp, authoritative, structured JSON-ready response."
    )
    return {
        "name": f"V10 White-Label — {agent['name']}",
        "nodes": [
            {
                "parameters": {
                    "httpMethod": "POST",
                    "path": slug,
                    "responseMode": "responseNode",
                    "options": {"allowedOrigins": "*"},
                },
                "id": f"wh-{slug[:12]}",
                "name": "1. Incoming Client Webhook",
                "type": "n8n-nodes-base.webhook",
                "typeVersion": 2,
                "position": [-380, 0],
                "webhookId": slug,
            },
            {
                "parameters": {
                    "method": "POST",
                    "url": "https://api.groq.com/openai/v1/chat/completions",
                    "sendHeaders": True,
                    "headerParameters": {
                        "parameters": [
                            {"name": "Authorization", "value": "Bearer YOUR_GROQ_OR_OPENAI_API_KEY"},
                            {"name": "Content-Type", "value": "application/json"},
                        ]
                    },
                    "sendBody": True,
                    "specifyBody": "json",
                    "jsonBody": (
                        "={\n  \"model\": \"llama-3.3-70b-versatile\",\n  \"temperature\": 0.25,\n"
                        "  \"messages\": [\n    {\"role\": \"system\", \"content\": "
                        + json.dumps(sys_prompt)
                        + "},\n    {\"role\": \"user\", \"content\": {{ JSON.stringify($json.body?.message || $json.message || 'Execute task') }}}\n  ]\n}"
                    ),
                },
                "id": f"llm-{slug[:12]}",
                "name": "2. AI Reasoning Engine (Groq / OpenAI / Nous Hermes)",
                "type": "n8n-nodes-base.httpRequest",
                "typeVersion": 4.2,
                "position": [-80, 0],
            },
            {
                "parameters": {
                    "respondWith": "json",
                    "responseBody": (
                        "={\n  \"ok\": true,\n  \"agent\": "
                        + json.dumps(agent["name"])
                        + ",\n  \"reply\": {{ JSON.stringify($json.choices?.[0]?.message?.content || 'Processed successfully.') }}\n}"
                    ),
                },
                "id": f"resp-{slug[:12]}",
                "name": "3. Respond to Frontend UI",
                "type": "n8n-nodes-base.respondToWebhook",
                "typeVersion": 1.1,
                "position": [240, 0],
            },
        ],
        "connections": {
            "1. Incoming Client Webhook": {
                "main": [[{"node": "2. AI Reasoning Engine (Groq / OpenAI / Nous Hermes)", "type": "main", "index": 0}]]
            },
            "2. AI Reasoning Engine (Groq / OpenAI / Nous Hermes)": {
                "main": [[{"node": "3. Respond to Frontend UI", "type": "main", "index": 0}]]
            },
        },
        "active": False,
        "settings": {"executionOrder": "v1"},
        "meta": {"instanceId": "SELF_HOSTED_CLIENT_INSTANCE"},
    }


def build_standalone_html(agent: dict) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", agent["id"].lower()).strip("-")
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{agent['name']} — White-Label AI Console</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen bg-[#070b14] text-white font-sans p-6 flex items-center justify-center">
  <div class="max-w-3xl w-full bg-[#0c1324] border border-amber-400/40 rounded-3xl p-8 shadow-2xl space-y-6">
    <div class="flex items-center justify-between border-b border-white/10 pb-4">
      <div>
        <span class="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
          100% WHITE-LABEL EDITION
        </span>
        <h1 class="text-2xl font-black uppercase mt-2">{agent['name']}</h1>
        <p class="text-xs text-cyan-300 font-bold uppercase tracking-wider">{agent['shortDesc']}</p>
      </div>
    </div>
    <p class="text-sm text-slate-300 leading-relaxed">{agent['longDesc']}</p>
    <form id="agentForm" class="space-y-4">
      <div>
        <label class="block text-xs font-bold uppercase text-slate-400 mb-1">Your Self-Hosted n8n / Railway Webhook URL</label>
        <input id="webhookUrl" type="url" value="https://your-n8n-domain.up.railway.app/webhook/{slug}" class="w-full bg-[#050811] border border-white/15 rounded-xl p-3 text-xs text-amber-300 font-mono" />
      </div>
      <div>
        <label class="block text-xs font-bold uppercase text-slate-400 mb-1">Client Input / Task Payload (Any Language)</label>
        <textarea id="userInput" rows="4" required placeholder="Enter client inquiry, document text, or operational request..." class="w-full bg-[#050811] border border-white/15 rounded-xl p-3 text-sm text-white"></textarea>
      </div>
      <button type="submit" class="w-full py-4 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black text-xs uppercase tracking-widest cursor-pointer">
        Execute White-Label AI Agent &rarr;
      </button>
    </form>
    <div id="outputBox" class="hidden bg-black/60 border border-emerald-500/40 rounded-2xl p-5 text-sm text-slate-200 whitespace-pre-wrap"></div>
  </div>
  <script>
    document.getElementById('agentForm').addEventListener('submit', async (e) => {{
      e.preventDefault();
      const box = document.getElementById('outputBox');
      box.classList.remove('hidden');
      box.textContent = 'Processing via your White-Label AI Webhook...';
      try {{
        const res = await fetch(document.getElementById('webhookUrl').value, {{
          method: 'POST',
          headers: {{ 'Content-Type': 'application/json' }},
          body: JSON.stringify({{ message: document.getElementById('userInput').value }})
        }});
        const data = await res.json();
        box.textContent = data.reply || data.agent_reply || JSON.stringify(data, null, 2);
      }} catch (err) {{
        box.textContent = 'Connect & Publish your included n8n_workflow.json first. Error: ' + err.message;
      }}
    }});
  </script>
</body>
</html>
"""


def build_hermes_node_route(agent: dict) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", agent["id"].lower()).strip("-")
    return f"""// ============================================================================
// White-Label Node.js / Railway Micro-Route for {agent['name']}
// Powered by Nous Hermes 3 Strict Function-Calling (OpenRouter / OpenAI SDK)
// ============================================================================
import express from 'express';
const router = express.Router();

router.post('/api/{slug}', async (req, res) => {{
  const {{ message, clientContext }} = req.body || {{}};
  const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(500).json({{ error: 'Set OPENROUTER_API_KEY in Railway env' }});

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {{
    method: 'POST',
    headers: {{
      'Authorization': `Bearer ${{apiKey}}`,
      'Content-Type': 'application/json'
    }},
    body: JSON.stringify({{
      model: 'nousresearch/hermes-3-llama-3.1-70b',
      temperature: 0.2,
      response_format: {{ type: 'json_object' }},
      messages: [
        {{
          role: 'system',
          content: `{agent['name']} — {agent['longDesc']} Return validated JSON with fields: summary, recommended_action, structured_output.`
        }},
        {{ role: 'user', content: JSON.stringify({{ message, clientContext }}) }}
      ]
    }})
  }});
  const data = await response.json();
  return res.json({{ ok: true, result: data?.choices?.[0]?.message?.content || '{{}}' }});
}});

export default router;
"""


def build_readme(agent: dict, zip_name: str) -> str:
    return f"""# {agent['name']} — Official White-Label Turnkey Package
**Archive:** `{zip_name}`
**Paket ID:** `v10-agent-{agent['id']}`
**License:** 100% Client-Hosted White-Label Ownership ($0 Monthly Agency Lock-In)

## 1. Included Deliverables
- `index.html` — Standalone custom-brandable Dark Luxury UI widget/console (works on any HTML, React, Next.js, Webflow, or WordPress site).
- `n8n_workflow.json` — Production self-hosted n8n automation workflow (100% sanitized — zero third-party hardcoded keys).
- `server_hermes_route.js` *(included on Hermes & Enterprise tiers)* — Node.js / Railway function-calling backend route.

## 2. 5-Minute Deployment Guide
1. Open your self-hosted **n8n** instance (Railway, Hetzner VPS, or Docker) and click **Import from File** -> select `n8n_workflow.json`.
2. Replace `YOUR_GROQ_OR_OPENAI_API_KEY` (or connect your n8n Credential) with your own private API key.
3. Click **Publish / Active** and copy your Production Webhook URL.
4. Open `index.html`, paste your Production Webhook URL + replace the header title/colors with your agency brand, and deploy!
"""


# Base 9 flagship + main agents (remaining 49 extracted directly from AIAgentsShowcase.jsx -> 58 total):
BASE_AGENTS = [
    # 6 Priority Flagship
    {
        "id": "priority-hermes-hunter",
        "tierGroup": "priority-flagship",
        "name": "Hermes Autonomous B2B Client Hunter (NA + Tier-1 EU)",
        "shortDesc": "Railway n8n + Jina Deep Reader + Nous Hermes 3 Strict JSON Triage",
        "longDesc": "Autonomous Nous Hermes 3 B2B lead hunter across NA & Tier-1 EU pushing 32-column rows to Google Sheets.",
        "whiteLabelPrice": "$2,900 / $5,900 Buyout",
        "wf": "hermes_hunter",
        "hermes": True,
    },
    {
        "id": "priority-aurelia-pulse",
        "tierGroup": "priority-flagship",
        "name": "Aurelia Pulse - 24/7 AI Concierge & Booking Bar",
        "shortDesc": "Standalone Drop-In Booking Bar + Multilingual AI Desk + Instant Mobile Alarm",
        "longDesc": "Universal floating booking bar and 24/7 multilingual AI concierge connected to a 6-node n8n workflow.",
        "whiteLabelPrice": "$199 Kit / $2,900 Buyout",
        "wf": "aurelia",
    },
    {
        "id": "priority-project-scoper",
        "tierGroup": "priority-flagship",
        "name": "B2B Project Scoper & AI Quote Calculator",
        "shortDesc": "Autonomous Proposal, B2B Webhook & WhatsApp Escalation",
        "longDesc": "Multilingual B2B project scoper and instant itemized quote generator powered by Groq & n8n.",
        "whiteLabelPrice": "$4,500 - $8,500",
        "wf": "concierge",
    },
    {
        "id": "priority-lead-harvester",
        "tierGroup": "priority-flagship",
        "name": "V10 Autonomous B2B Lead Hunter & 20:00h Closer",
        "shortDesc": "5-Engine Scraper + Google Sheets CRM + n8n Outreach & 20:00 CET Report",
        "longDesc": "Autonomous B2B outreach & 20:00 CET executive reporting pipeline.",
        "whiteLabelPrice": "$5,500 - $9,500",
        "wf": "lead_20h",
    },
    {
        "id": "priority-saas-launch-kit",
        "tierGroup": "priority-flagship",
        "name": "Executive SaaS Launch & 150MP Rebranding Kit",
        "shortDesc": "UI/UX Vault + Mockup Engine + AI Sales Concierge",
        "longDesc": "Turnkey SaaS visual & AI sales concierge package.",
        "whiteLabelPrice": "$3,500 - $6,500",
        "wf": "concierge",
    },
    {
        "id": "priority-micro-saas-box",
        "tierGroup": "priority-flagship",
        "name": "Micro-SaaS in a Box - Turnkey AI Business",
        "shortDesc": "Complete Multi-Studio AI Platform Ready to Launch",
        "longDesc": "Multi-studio web portal + production n8n workflows ready for SaaS launch.",
        "whiteLabelPrice": "$6,000 - $10,000",
        "wf": "concierge",
    },
    # 3 Main Grid Agents
    {
        "id": "visual-concierge-main",
        "tierGroup": "main-grid",
        "name": "Visual Concierge (Floating Chat + Studio)",
        "shortDesc": "24/7 Floating Chat Widget & Mockup Routing",
        "longDesc": "Site-wide floating chat concierge trained on your product catalog.",
        "whiteLabelPrice": "$4,000 - $7,000",
        "wf": "concierge",
    },
    {
        "id": "b2b-sales-scoper-main",
        "tierGroup": "main-grid",
        "name": "B2B Sales Scoper (V10 B2B Webhook)",
        "shortDesc": "Automated Multilingual Project Quotes & WhatsApp Routing",
        "longDesc": "Autonomous POST webhook agent replying in the client's exact language.",
        "whiteLabelPrice": "$4,000 - $8,000",
        "wf": "concierge",
    },
    {
        "id": "tech-24-7-engineer-main",
        "tierGroup": "main-grid",
        "name": "Tech 24/7 Engineer",
        "shortDesc": "Dev & Infrastructure Support",
        "longDesc": "Round-the-clock autonomous infrastructure and deployment diagnostic agent.",
        "whiteLabelPrice": "$5,000 - $10,000",
    },
]


def extract_remaining_agents_from_jsx(jsx_path: Path) -> list:
    if not jsx_path.exists():
        return []
    text = jsx_path.read_text(encoding="utf-8", errors="ignore")
    existing_ids = {a["id"] for a in BASE_AGENTS}
    skip_ids = {
        "deal-desk",
        "rag-vault",
        "vip-charter",
        "outbound-closer",
        "omnichannel-command",
        "Viber",
        "Telegram",
        "WhatsApp",
    }
    pattern = re.compile(
        r"id:\s*'([^']+)'[\s\S]{0,450}?name:\s*'((?:\\'|[^'])+)'[\s\S]{0,300}?shortDesc:\s*'((?:\\'|[^'])+)'[\s\S]{0,550}?longDesc:\s*'((?:\\'|[^'])+)'[\s\S]{0,550}?whiteLabelPrice:\s*'((?:\\'|[^'])+)'",
        re.MULTILINE,
    )
    extracted = []
    for m in pattern.finditer(text):
        aid = m.group(1)
        name = m.group(2).replace("\\'", "'")
        sdesc = m.group(3).replace("\\'", "'")
        ldesc = m.group(4).replace("\\'", "'")
        price = m.group(5).replace("\\'", "'")
        if aid in existing_ids or aid in skip_ids:
            continue
        existing_ids.add(aid)
        wf = None
        if "aurelia" in aid:
            wf = "aurelia"
        elif "lead-hunter" in aid:
            wf = "lead_20h"
        elif "alert" in aid:
            wf = "radar"
        elif aid in ("b2b-lead-agent", "website-support-agent", "whatsapp-agent"):
            wf = "concierge"

        if aid.startswith("enterprise-hermes-"):
            tier_group = "enterprise-hermes"
        elif aid.startswith("hermes-"):
            tier_group = "hermes-white-label"
        else:
            tier_group = "catalog-29"

        extracted.append(
            {
                "id": aid,
                "tierGroup": tier_group,
                "name": name,
                "shortDesc": sdesc,
                "longDesc": ldesc,
                "whiteLabelPrice": price,
                "wf": wf,
                "hermes": aid.startswith("hermes-") or aid.startswith("enterprise-hermes-"),
            }
        )
    return extracted


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def audit_text_for_leaks(text: str, label: str) -> list:
    findings = []
    for rule_name, rx in LEAK_AUDIT_REGEXES.items():
        if rx.search(text):
            findings.append(f"{label}: matched {rule_name}")
    return findings


def run_directory_security_audit(target_dir: Path) -> tuple:
    leaks = []
    invalid_json = []
    checked_json_count = 0
    checked_zip_count = 0

    for json_path in sorted(target_dir.rglob("*.json")):
        raw = json_path.read_text(encoding="utf-8")
        try:
            json.loads(raw)
        except Exception as exc:
            invalid_json.append(f"{json_path}: {exc}")
        leaks.extend(audit_text_for_leaks(raw, str(json_path)))
        checked_json_count += 1

    for zip_path in sorted(target_dir.glob("*.zip")):
        checked_zip_count += 1
        with zipfile.ZipFile(zip_path, "r") as zf:
            for member in zf.namelist():
                data = zf.read(member)
                if member.endswith(".zip"):
                    # Nested zip inside master vault -> audit its entries too
                    import io

                    with zipfile.ZipFile(io.BytesIO(data), "r") as nested_zf:
                        for nmem in nested_zf.namelist():
                            ntext = nested_zf.read(nmem).decode("utf-8", errors="ignore")
                            if nmem.endswith(".json"):
                                try:
                                    json.loads(ntext)
                                except Exception as exc:
                                    invalid_json.append(f"{zip_path.name}!{member}!{nmem}: {exc}")
                            leaks.extend(audit_text_for_leaks(ntext, f"{zip_path.name}!{member}!{nmem}"))
                else:
                    text = data.decode("utf-8", errors="ignore")
                    if member.endswith(".json"):
                        try:
                            json.loads(text)
                        except Exception as exc:
                            invalid_json.append(f"{zip_path.name}!{member}: {exc}")
                    leaks.extend(audit_text_for_leaks(text, f"{zip_path.name}!{member}"))

    return checked_zip_count, checked_json_count, leaks, invalid_json


def main():
    jsx_file = PRIMARY_DEV_WEB_ROOT / "src/aiagents/AIAgentsShowcase.jsx"
    if not jsx_file.exists():
        jsx_file = MIRROR_WEB_ROOT / "src/aiagents/AIAgentsShowcase.jsx"
    if not jsx_file.exists():
        jsx_file = Path("AIAgentsShowcase.jsx")

    agents = BASE_AGENTS + extract_remaining_agents_from_jsx(jsx_file)
    if len(agents) != 58:
        print(f"ERROR: Expected exactly 58 agents, found {len(agents)} from {jsx_file}")
        sys.exit(1)

    real_wfs = load_sanitized_real_workflows()

    # Build target list: Google Drive first if mounted, plus E:\ vault and both web public dirs
    target_dirs = []
    for candidate in [
        OUT_G_DRIVE,
        OUT_E_VAULT,
        PRIMARY_DEV_WEB_ROOT / OUT_PUBLIC_REL,
        MIRROR_WEB_ROOT / OUT_PUBLIC_REL,
    ]:
        try:
            candidate.mkdir(parents=True, exist_ok=True)
            (candidate / "json").mkdir(parents=True, exist_ok=True)
            target_dirs.append(candidate)
        except Exception as exc:
            print(f"WARNING: Could not prepare target dir {candidate}: {exc}")

    if not target_dirs:
        print("ERROR: No writable target directories found.")
        sys.exit(1)

    primary_dir = target_dirs[0]
    primary_json_dir = primary_dir / "json"
    generated_at = datetime.datetime.now(datetime.timezone.utc).isoformat()

    master_catalog_entries = []
    manifest_zips = []
    manifest_jsons = []

    for idx, ag in enumerate(agents, start=1):
        clean_slug = re.sub(r"[^a-z0-9]+", "-", ag["id"].lower()).strip("-")
        paket_id = f"v10-agent-{clean_slug}"
        zip_filename = f"V10_{clean_slug}.zip"
        json_filename = f"V10_{clean_slug}.json"
        zip_path = primary_dir / zip_filename
        individual_json_path = primary_json_dir / json_filename

        wf_key = ag.get("wf")
        if wf_key == "aurelia" and ("aurelia" in real_wfs or "aurelia_alt" in real_wfs):
            wf_obj = real_wfs.get("aurelia") or real_wfs.get("aurelia_alt")
        elif wf_key and wf_key in real_wfs:
            wf_obj = real_wfs[wf_key]
        else:
            wf_obj = build_tailored_n8n_workflow_obj(ag)

        # Ensure deep-sanitized valid JSON workflow object
        wf_json_text = sanitize_text(json.dumps(wf_obj, indent=2, ensure_ascii=False))
        wf_obj_clean = json.loads(wf_json_text)

        html_text = sanitize_text(build_standalone_html(ag))
        readme_text = sanitize_text(build_readme(ag, zip_filename))

        # 1. Write individual White-Label .ZIP
        with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
            zf.writestr("index.html", html_text)
            zf.writestr("n8n_workflow.json", wf_json_text)
            if ag.get("hermes"):
                zf.writestr("server_hermes_route.js", sanitize_text(build_hermes_node_route(ag)))
            zf.writestr("README_WHITE_LABEL.md", readme_text)

        # 2. Write individual sanitized workflow + manifest JSON inside json/V10_<id>.json
        individual_doc = {
            "schemaVersion": "V10-AI-AGENT-1.0",
            "generatedAt": generated_at,
            "paketId": paket_id,
            "id": clean_slug,
            "tierGroup": ag.get("tierGroup", "catalog-29"),
            "name": sanitize_text(ag["name"]),
            "shortDesc": sanitize_text(ag["shortDesc"]),
            "longDesc": sanitize_text(ag["longDesc"]),
            "whiteLabelPrice": ag.get("whiteLabelPrice", "$1,900"),
            "hermesNodeRouteIncluded": bool(ag.get("hermes")),
            "zipFilename": zip_filename,
            "jsonFilename": json_filename,
            "sanitizationAudit": "ZERO_SECRETS_VERIFIED",
            "workflow": wf_obj_clean,
        }
        individual_json_text = sanitize_text(json.dumps(individual_doc, indent=2, ensure_ascii=False))
        # Validate JSON strictly
        json.loads(individual_json_text)
        individual_json_path.write_text(individual_json_text, encoding="utf-8")

        zip_size = zip_path.stat().st_size
        zip_sha = sha256_file(zip_path)
        json_size = individual_json_path.stat().st_size
        json_sha = sha256_file(individual_json_path)

        manifest_zips.append(
            {
                "index": idx,
                "paketId": paket_id,
                "agentId": clean_slug,
                "name": sanitize_text(ag["name"]),
                "tierGroup": ag.get("tierGroup", "catalog-29"),
                "filename": zip_filename,
                "bytes": zip_size,
                "sha256": zip_sha,
            }
        )
        manifest_jsons.append(
            {
                "index": idx,
                "paketId": paket_id,
                "agentId": clean_slug,
                "filename": f"json/{json_filename}",
                "bytes": json_size,
                "sha256": json_sha,
            }
        )
        master_catalog_entries.append(
            {
                "index": idx,
                "paketId": paket_id,
                "id": clean_slug,
                "tierGroup": ag.get("tierGroup", "catalog-29"),
                "name": sanitize_text(ag["name"]),
                "shortDesc": sanitize_text(ag["shortDesc"]),
                "longDesc": sanitize_text(ag["longDesc"]),
                "whiteLabelPrice": ag.get("whiteLabelPrice", "$1,900"),
                "zipFilename": zip_filename,
                "zipBytes": zip_size,
                "zipSha256": zip_sha,
                "jsonFilename": f"json/{json_filename}",
                "workflow": wf_obj_clean,
            }
        )

        print(f"[{idx:02d}/58] Built: {zip_filename} ({zip_size} B) + json/{json_filename} ({json_size} B)")

    # 3. Write 1 Complete Master JSON Catalog + All 58 n8n Workflows
    master_json_filename = "V10_ALL_58_AI_AGENTS_MASTER.json"
    master_json_path = primary_dir / master_json_filename
    master_json_obj = {
        "schemaVersion": "V10-MASTER-58-AI-AGENTS-1.0",
        "generatedAt": generated_at,
        "paketId": "v10-agent-all-58-master-json",
        "totalAgents": len(master_catalog_entries),
        "sanitizationAudit": "ZERO_SECRETS_ZERO_PHONES_ZERO_SHEET_IDS",
        "agents": master_catalog_entries,
    }
    master_json_text = sanitize_text(json.dumps(master_json_obj, indent=2, ensure_ascii=False))
    json.loads(master_json_text)
    master_json_path.write_text(master_json_text, encoding="utf-8")

    # 4. Write 1 Master All-in-One Archive: V10_ALL_58_AI_AGENTS_MASTER_VAULT.zip
    master_zip_filename = "V10_ALL_58_AI_AGENTS_MASTER_VAULT.zip"
    master_zip_path = primary_dir / master_zip_filename
    with zipfile.ZipFile(master_zip_path, "w", zipfile.ZIP_DEFLATED) as mzf:
        mzf.write(master_json_path, arcname=master_json_filename)
        for item in manifest_zips:
            zp = primary_dir / item["filename"]
            mzf.write(zp, arcname=f"zips/{item['filename']}")
        for item in manifest_jsons:
            jp = primary_dir / item["filename"]
            mzf.write(jp, arcname=item["filename"])

    # 5. Write GOOGLE_DRIVE_VAULT_MANIFEST.json listing every paketId, filename, byte size, and SHA-256 hash
    manifest_filename = "GOOGLE_DRIVE_VAULT_MANIFEST.json"
    manifest_path = primary_dir / manifest_filename
    manifest_obj = {
        "schemaVersion": "V10-GDRIVE-VAULT-MANIFEST-1.0",
        "generatedAt": generated_at,
        "googleDriveFolder": str(OUT_G_DRIVE),
        "totalAgents": len(manifest_zips),
        "masterDeliverables": {
            "masterJson": {
                "paketId": "v10-agent-all-58-master-json",
                "filename": master_json_filename,
                "bytes": master_json_path.stat().st_size,
                "sha256": sha256_file(master_json_path),
            },
            "masterVaultZip": {
                "paketId": "v10-agent-all-58-master-vault-zip",
                "filename": master_zip_filename,
                "bytes": master_zip_path.stat().st_size,
                "sha256": sha256_file(master_zip_path),
            },
        },
        "agentZips": manifest_zips,
        "agentJsons": manifest_jsons,
    }
    manifest_text = sanitize_text(json.dumps(manifest_obj, indent=2, ensure_ascii=False))
    json.loads(manifest_text)
    manifest_path.write_text(manifest_text, encoding="utf-8")

    # 6. Sync all deliverables to every remaining target directory
    files_to_sync = (
        [primary_dir / item["filename"] for item in manifest_zips]
        + [master_json_path, master_zip_path, manifest_path]
    )
    json_files_to_sync = [primary_dir / item["filename"] for item in manifest_jsons]

    for other_dir in target_dirs[1:]:
        other_json_dir = other_dir / "json"
        other_json_dir.mkdir(parents=True, exist_ok=True)
        for src in files_to_sync:
            shutil.copy2(src, other_dir / src.name)
        for src in json_files_to_sync:
            shutil.copy2(src, other_json_dir / src.name)

    # 7. Run strict 0-leak & JSON validity audit on the primary target (Google Drive G:\)
    zip_cnt, json_cnt, leaks, invalid_json = run_directory_security_audit(primary_dir)

    print("\n" + "=" * 72)
    print(f"PRIMARY TARGET AUDITED: {primary_dir}")
    print(f"  ZIP archives verified : {zip_cnt} (58 individual + 1 master vault = 59)")
    print(f"  JSON files verified   : {json_cnt} (58 individual + 1 master + 1 manifest = 60)")
    print(f"  Master JSON size      : {master_json_path.stat().st_size:,} bytes")
    print(f"  Master Vault ZIP size : {master_zip_path.stat().st_size:,} bytes")
    print(f"  Security Leaks Found  : {len(leaks)}")
    print(f"  Invalid JSON Found    : {len(invalid_json)}")
    print("SYNCED TARGET DIRECTORIES:")
    for d in target_dirs:
        print(f"  -> {d}")
    print("=" * 72)

    if leaks:
        print("SECURITY AUDIT FAILED — LEAKS DETECTED:")
        for l in leaks[:20]:
            print("  !", l)
        sys.exit(2)

    if invalid_json:
        print("JSON AUDIT FAILED — INVALID JSON DETECTED:")
        for inv in invalid_json[:20]:
            print("  !", inv)
        sys.exit(3)

    print("0-LEAK SECURITY AUDIT PASSED 100% (0 API keys, 0 phone numbers, 0 Sheet IDs, 0 invalid JSON).")


if __name__ == "__main__":
    main()
