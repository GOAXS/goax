from anthropic import Anthropic
from openai import OpenAI
import os
from dotenv import load_dotenv

load_dotenv()

class QualityChecker:
    def __init__(self):
        self.anthropic = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        self.openai = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    
    async def check_compliance(self, code_files: dict):
        """
        Check code for:
        - Security vulnerabilities
        - Accessibility (WCAG compliance)
        - Performance issues
        - Best practices
        - GDPR/Privacy compliance
        """
        
        issues = []
        
        # Use GPT-4o for compliance checking (better at following rules)
        for filename, code in code_files.items():
            prompt = f"""Analyze this code for compliance issues:

File: {filename}
Code:
{code}

Check for:
1. Security vulnerabilities (XSS, SQL injection, etc.)
2. Accessibility issues (WCAG 2.1 AA compliance)
3. Performance problems
4. Privacy/GDPR violations
5. Best practices violations

Return JSON format:
{{
  "critical": [],
  "warnings": [],
  "suggestions": []
}}"""

            response = self.openai.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            
            result = response.choices[0].message.content
            issues.append({
                "file": filename,
                "issues": result
            })
        
        return {
            "status": "success",
            "total_files": len(code_files),
            "issues": issues
        }

quality_checker = QualityChecker()
