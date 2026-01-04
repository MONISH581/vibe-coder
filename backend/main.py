from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from openai import OpenAI
import os
from dotenv import load_dotenv
import json
import re

load_dotenv()

app = FastAPI()

# -------------------- MODELS --------------------

class GenerateRequest(BaseModel):
    prompt: str

# -------------------- OPENROUTER CLIENT --------------------

openrouter_key = os.getenv("OPENROUTER_API_KEY")
if not openrouter_key:
    print("WARNING: OPENROUTER_API_KEY not set")

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=openrouter_key,
)

MODEL_ID = "meta-llama/llama-3.2-3b-instruct:free"

# -------------------- SANITIZERS --------------------

def clean_json_output(text: str) -> str:
    text = text.strip()
    # Try to extract JSON between the first { and last }
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        text = match.group(0)
    return text.strip()

def sanitize_imports(content: str) -> str:
    if not isinstance(content, str):
        return ""
    return (
        content
        .replace('".\\', '"./')
        .replace("'.\\", "'./")
        .replace('".\\\\', '"./')
        .replace("'.\\\\", "'./")
    )

def fix_jsx(content: str) -> str:
    """Force valid React JSX"""
    if not isinstance(content, str):
        return ""

    # Remove invalid HTML tags
    content = re.sub(r"</?(html|head|body)[^>]*>", "", content, flags=re.I)

    # Fix img tags
    content = re.sub(r"<img([^>/]*?)>", r"<img\1 />", content)

    # Fix class -> className
    content = re.sub(r"\bclass=", "className=", content)

    return content

def sanitize_code(content: str) -> str:
    content = sanitize_imports(content)
    content = fix_jsx(content)
    return content

# -------------------- API --------------------

@app.post("/api/generate")
async def generate(request: GenerateRequest):
    if not client.api_key:
        raise HTTPException(status_code=500, detail="OpenRouter API key missing")

    system_prompt = """
You are a React Code Generator.

RESPONSE FORMAT:
Do not output JSON.
Output file contents separated by strict delimiters.

Pattern:
### FILE: <filename>
<file_content>

EXAMPLE:
### FILE: App.js
import React from 'react';
export default function App() {
  return <h1>Hello</h1>;
}
### FILE: styles.css
body { background: #fff; }

RULES:
1. React/JSX only.
2. Use "### FILE: <path>" as the separator.
3. No other text/markdown.
4. NO HTML-style events (e.g. onClick="fn()"). Use JSX: onClick={fn}
5. STYLES: Put all CSS in 'styles.css'. Import it in App.js as: import './styles.css'. Do NOT use App.css.
6. AVAILABLE LIBRARIES: lucide-react, framer-motion, recharts, date-fns, react-router-dom, @radix-ui/react-*, clsx, tailwind-merge.
7. NO mobile packages: (e.g. react-native, @radix-ui/react-native). WEB ONLY.


MANDATORY FILES (You MUST generate these IN THIS ORDER):
1. ### FILE: styles.css (The CSS styles)
2. ### FILE: index.js (The entry point)
3. ### FILE: App.js (The main component)

IMAGE RULE:
Use <img src="https://placehold.co/600x400" alt="placeholder" />
"""

    try:
        # Append strict reminder to user prompt
        full_prompt = request.prompt + "\n\nReturn the full code for: styles.css, index.js, and App.js. DO NOT STOP EARLY."

        completion = client.chat.completions.create(
            model=MODEL_ID,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": full_prompt},
            ],
            extra_headers={
                "HTTP-Referer": "http://localhost:5173",
                "X-Title": "VibeCoder",
            },
            max_tokens=5000,
        )

        raw = completion.choices[0].message.content
        
        with open("backend_debug_log.txt", "w", encoding="utf-8") as f:
            f.write("RAW:\n" + raw + "\n\n")

        # --- NEW PARSER ---
        final_files = {}
        
        # Split by the delimiter
        # We look for "### FILE: "
        parts = raw.split("### FILE: ")
        
        for part in parts:
            part = part.strip()
            if not part:
                continue
            
            # The first line is the filename
            lines = part.splitlines()
            if not lines:
                continue
                
            filename = lines[0].strip()
            # The rest is content
            content = "\n".join(lines[1:])
            
            if filename and content:
                final_files[filename] = {
                    "content": sanitize_code(content)
                }

        # --- INJECT SAFE PACKAGE.JSON ---
        # We overwrite any AI-generated package.json to prevent crashes
        final_files["package.json"] = {
            "content": json.dumps({
                "name": "vibe-project",
                "version": "1.0.0",
                "main": "index.js",
                "dependencies": {
                    "react": "^18.3.1",
                    "react-dom": "^18.3.1",
                    "lucide-react": "^0.344.0",
                    "recharts": "^2.12.0",
                    "framer-motion": "^11.0.0",
                    "date-fns": "^3.0.0",
                    "react-router-dom": "^6.22.0",
                    "clsx": "^2.1.0",
                    "tailwind-merge": "^2.2.0"
                },
                "scripts": {
                    "start": "react-scripts start",
                    "build": "react-scripts build",
                    "test": "react-scripts test",
                    "eject": "react-scripts eject"
                }
            }, indent=2)
        }

        if len(final_files) <= 1: # Only package.json means failure
            raise ValueError("No valid files found in output")

        # Debug dump
        with open("debug_last_generation.json", "w", encoding="utf-8") as dbg:
            json.dump({"files": final_files}, dbg, indent=2)

        return {"files": final_files}

    except Exception as e:
        print("GENERATION ERROR:", e)
        with open("backend_debug_log.txt", "a", encoding="utf-8") as f:
            f.write(f"\nGeneraton Exception: {str(e)}\n")
        raise HTTPException(status_code=500, detail=str(e))

# -------------------- LOCAL RUN --------------------

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
