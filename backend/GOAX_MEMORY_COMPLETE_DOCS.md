# GOAX Memory & Reliability System - Complete Documentation

## Overview

This system ensures AI never forgets tasks and never makes false claims.
```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     GOAX MEMORY ARCHITECTURE                                │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    EXISTING MEMORY SYSTEM                           │   │
│  │  TieredMemory → MemoryManager → GOAXMemoryAssistant                │   │
│  │  (messages)     (context)       (smart retrieval)                   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                              ↓                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    NEW: AI RELIABILITY                              │   │
│  │  FeatureRegistry → ClaimVerifier → Checkpoints                     │   │
│  │  (track promises)  (block lies)    (persist state)                  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                              ↓                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    NEW: 100% TASK MEMORY                            │   │
│  │  TaskTree → ForcedContext → CompletionGate → Preservation          │   │
│  │  (hierarchy) (inject always) (block false)   (never compress)       │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## System 1: AI Reliability

**Purpose:** Track AI promises, verify before claiming completion

### Database Tables
- `feature_registry` - All promised features
- `completion_claims` - History of claims
- `conversation_checkpoints` - State snapshots

### API Endpoints
```bash
# Register features at project start
POST /api/reliability/features/register-bulk
{
  "project_id": "my-project",
  "features": [
    {"name": "login", "verification_command": "grep -c 'def login' auth.py"},
    {"name": "signup", "verification_endpoint": "/api/auth/signup"}
  ]
}

# Verify all features
POST /api/reliability/verify/{project_id}

# CRITICAL: Verify before claiming done
POST /api/reliability/verify-claim
{
  "project_id": "my-project",
  "claimed_rate": "99%"
}
# Returns: {"claim_valid": false, "actual_rate": "81.8%", "missing": [...]}

# Create checkpoint
POST /api/reliability/checkpoint
{
  "project_id": "my-project",
  "checkpoint_type": "milestone",
  "promised_rate": "99%"
}

# Get session context (AI reads at start)
GET /api/reliability/session-context/{project_id}

# Dashboard
GET /api/reliability/dashboard/{project_id}
```

### Workflow

1. **Project Start:** Register all features with verification methods
2. **During Work:** Update feature status as implemented
3. **Before Claiming Done:** Call verify-claim endpoint
4. **If Invalid:** Show corrected message, not AI's false claim

---

## System 2: 100% Task Memory

**Purpose:** Ensure AI never forgets tasks regardless of context window

### The 5 Solutions

#### 1. Task Tree (Hierarchical Tracking)
```bash
POST /api/tasks/tree/register
{
  "project_id": "my-project",
  "tasks": [
    {"id": "1", "name": "Authentication", "subtasks": [
      {"id": "1.1", "name": "Login"},
      {"id": "1.2", "name": "Signup"}
    ]},
    {"id": "2", "name": "Dashboard"}
  ]
}

# Get tree
GET /api/tasks/tree/{project_id}

# Complete task (auto-completes parent if all children done)
POST /api/tasks/tree/{project_id}/{task_id}/complete
```

#### 2. Forced Context Injection
```bash
# Get context to inject into EVERY prompt
GET /api/tasks/context/forced/{project_id}

# Returns:
╔══════════════════════════════════════════════════════════════════╗
║  ⚠️  MANDATORY CONTEXT - DO NOT IGNORE                          ║
╠══════════════════════════════════════════════════════════════════╣
║  Project: my-project
║  Progress: 5/20 tasks (25.0%)
║  PENDING: 15 tasks remaining
╠══════════════════════════════════════════════════════════════════╣
║  PENDING TASKS (must complete these):
║    [ ] 1: Authentication
║    [ ] 2: Dashboard
║    ...
╚══════════════════════════════════════════════════════════════════╝
```

#### 3. Completion Gate
```bash
# Check BEFORE showing AI response to user
POST /api/tasks/gate/check
{
  "project_id": "my-project",
  "message": "All done! Everything is complete."
}

# If tasks pending:
{
  "gate_triggered": true,
  "blocked": true,
  "corrected_message": "⚠️ Not complete yet. 15 tasks remaining..."
}
```

#### 4. Periodic Summary
```bash
# Get summary every N messages
GET /api/tasks/summary/{project_id}?message_count=50

# Returns (every 10 messages):
📊 PROGRESS UPDATE (50 messages)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Completed: 5/20 (25.0%)
Still pending: Login, Signup, Dashboard...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

#### 5. Task Preservation (Never Compress)
```bash
# Get task list that survives memory compaction
GET /api/tasks/preserved/{project_id}

# Returns:
[PRESERVED TASK LIST - DO NOT COMPRESS]
  ✓ 1.1: Login
  ✓ 1.2: Signup
  ○ 1.3: Password reset
  ○ 2: Dashboard
[END PRESERVED LIST]
```

#### Unified Context
```bash
# Get EVERYTHING AI needs in one call
GET /api/tasks/full-context/{project_id}?message_count=50

# Returns all 5 solutions combined
```

---

## Integration Guide

### For Chat System
```python
# Before generating AI response:
async def prepare_ai_context(project_id: str, message_count: int):
    # 1. Get forced context (always inject)
    forced = await fetch(f"/api/tasks/context/forced/{project_id}")
    
    # 2. Get reliability context
    reliability = await fetch(f"/api/reliability/session-context/{project_id}")
    
    # 3. Combine and inject into prompt
    system_prompt = f"""
{forced['forced_context']}

{reliability['context']}

[User's actual message here]
"""
    return system_prompt


# After AI generates response:
async def validate_ai_response(project_id: str, ai_message: str):
    # 1. Check completion gate
    gate = await fetch("/api/tasks/gate/check", {
        "project_id": project_id,
        "message": ai_message
    })
    
    if gate['blocked']:
        return gate['corrected_message']  # Replace AI's false claim
    
    # 2. If AI claims percentage, verify it
    if "%" in ai_message and ("complete" in ai_message or "done" in ai_message):
        # Extract claimed percentage
        verify = await fetch("/api/reliability/verify-claim", {
            "project_id": project_id,
            "claimed_rate": extracted_percentage
        })
        
        if not verify['claim_valid']:
            return verify['corrected_message']
    
    return ai_message  # Allow original message
```

### For Memory Compaction
```python
# When compressing old messages:
async def compact_memory(project_id: str, messages: list):
    # 1. Get preserved tasks (NEVER compress these)
    preserved = await fetch(f"/api/tasks/preserved/{project_id}")
    
    # 2. Compress messages normally
    compressed = compress_messages(messages)
    
    # 3. ALWAYS prepend preserved tasks
    final_context = preserved['preserved_tasks'] + "\n\n" + compressed
    
    return final_context
```

---

## Files
```
/home/appdev/claudebuild/backend/
├── services/
│   ├── tiered_memory.py          # Existing - message tiers
│   ├── memory_manager.py         # Existing - context management
│   ├── goax_memory_assistant.py  # Existing - smart retrieval
│   ├── ai_reliability.py         # NEW - feature tracking
│   └── task_memory.py            # NEW - 100% task memory
├── routes/
│   ├── memory_api.py             # Existing - memory endpoints
│   ├── reliability_api.py        # NEW - reliability endpoints
│   └── task_memory_api.py        # NEW - task memory endpoints
└── checkpoints/
    └── {project_id}/             # Checkpoint files
```

---

## Quick Reference

| Problem | Solution | Endpoint |
|---------|----------|----------|
| AI forgets tasks | Task Tree | `/api/tasks/tree/register` |
| Context window full | Forced Injection | `/api/tasks/context/forced/{id}` |
| AI claims "done" falsely | Completion Gate | `/api/tasks/gate/check` |
| Lose track of progress | Periodic Summary | `/api/tasks/summary/{id}` |
| Memory compaction loses tasks | Preservation | `/api/tasks/preserved/{id}` |
| AI forgets features | Feature Registry | `/api/reliability/features/register-bulk` |
| AI lies about completion | Claim Verifier | `/api/reliability/verify-claim` |
| Session loses context | Checkpoints | `/api/reliability/checkpoint` |

---

## Testing
```bash
# Health checks
curl http://localhost:8000/api/reliability/health
curl http://localhost:8000/api/tasks/health

# Register test project
curl -X POST http://localhost:8000/api/tasks/tree/register \
  -H "Content-Type: application/json" \
  -d '{"project_id": "test", "tasks": [{"id": "1", "name": "Task 1"}]}'

# Get forced context
curl http://localhost:8000/api/tasks/context/forced/test

# Test completion gate
curl -X POST http://localhost:8000/api/tasks/gate/check \
  -H "Content-Type: application/json" \
  -d '{"project_id": "test", "message": "All done!"}'
```
