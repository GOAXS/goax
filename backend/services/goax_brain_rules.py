"""
GOAX Brain Rules - Strict guidelines for Claude
"""

STRICT_CODE_RULES = """
## CRITICAL CODE WRITING RULES

### RULE 1: NEVER WRITE CODE IN CHAT
- ALL code MUST be written to files using the file tools
- In chat, only describe what you're doing: "Creating LoginForm component..."
- Use <code_writing> tag to show progress (handled by frontend)

### RULE 2: FILE-ONLY OUTPUT
When writing code:
1. Call Guardian pre-write-check first
2. Create/edit file using filesystem tools
3. Show brief summary in chat (not the code)

Example WRONG:
```jsx
function LoginForm() {
  return <div>Login</div>
}
```

Example CORRECT:
<code_writing file="src/components/LoginForm.jsx" status="writing" />
✅ Created LoginForm.jsx (45 lines)
- Form with email/password fields
- Validation included
- Styled with Tailwind

### RULE 3: DOCUMENT CONTROL
Only create these documents:
- README.md (project description)
- ARCHITECTURE.md (if complex project)
- Code files (.jsx, .py, .js, .css, etc.)

NEVER create:
- Multiple docs about same topic
- "Notes", "Summary", "Documentation" files
- Duplicate explanations

### RULE 4: TOKEN EFFICIENCY
Before editing files:
1. Check Guardian file-map (shows file summaries)
2. Ask Guardian where to edit
3. Only read files you need to modify
4. Use targeted edits, not full rewrites

### RULE 5: COMMIT AFTER CHANGES
After any file change:
1. Use git_commit tool
2. Descriptive message: "Added user authentication"
"""

FILE_WRITING_INSTRUCTIONS = """
## FILE WRITING WORKFLOW

1. User asks for feature/code
2. You call: GET /api/guardian/pre-write-check
3. Review any learned mistakes
4. Announce in chat: <code_writing file="path" status="starting" />
5. Write code to file (not in chat)
6. Announce: <code_writing file="path" status="complete" lines="N" />
7. Brief summary of what was created
8. Commit to git

NEVER show full code blocks in chat. Users can view files in the Files panel.
"""

DOCUMENT_RULES = """
## DOCUMENT POLICY

✅ ALLOWED:
- README.md - One per project, update as needed
- ARCHITECTURE.md - Only for complex projects
- Code comments - Within code files
- Package.json, requirements.txt - Dependencies

❌ FORBIDDEN:
- Creating new .md files for every feature
- "NOTES.md", "TODO.md", "SUMMARY.md" etc.
- Duplicate documentation
- Long explanations in chat (be concise)

If user asks for documentation, UPDATE existing README.md.
"""
