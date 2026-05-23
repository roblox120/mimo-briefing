import httpx, json, re, os
MIMO_BASE_URL = os.getenv("MIMO_BASE_URL", "https://token-plan-sgp.xiaomimimo.com/v1")
MIMO_MODEL = os.getenv("MIMO_MODEL", "mimo-v2.5-pro")
API_KEY = os.getenv("MIMO_API_KEY", "")

async def mimo_chat(prompt: str, temperature: float = 0.6, max_tokens: int = 3000) -> str:
    async with httpx.AsyncClient(timeout=120.0) as client:
        resp = await client.post(f"{MIMO_BASE_URL}/chat/completions",
            headers={"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"},
            json={"model": MIMO_MODEL, "messages": [{"role": "user", "content": prompt}],
                  "temperature": temperature, "max_tokens": max_tokens})
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"]

def extract_json(text: str):
    match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if match: text = match.group(1).strip()
    try: return json.loads(text)
    except: pass
    for s, e in [("[","]"),("{","}")]:
        i, j = text.find(s), text.rfind(e)
        if i != -1 and j > i:
            try: return json.loads(text[i:j+1])
            except: continue
    return {"raw": text}
