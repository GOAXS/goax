from fastapi import APIRouter
from openai import OpenAI
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()

@router.post("/api/translate")
async def translate_prompt(request: dict):
    user_input = request.get("input", "")
    
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return {"error": "OpenAI API key not set"}
    
    try:
        openai_client = OpenAI(api_key=api_key)
        response = openai_client.chat.completions.create(
            model="gpt-4o-mini",
            max_tokens=200,
            messages=[
                {"role": "system", "content": "Convert user's casual request into clear technical prompt. Be brief."},
                {"role": "user", "content": user_input}
            ]
        )
        
        translated = response.choices[0].message.content
        
        return {
            "original": user_input,
            "translated": translated,
            "cost": 0.0001
        }
    except Exception as e:
        return {"error": str(e)}
