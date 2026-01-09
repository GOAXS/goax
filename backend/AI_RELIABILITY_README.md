# GOAX AI Reliability System

## What It Does

Prevents AI from:
1. **Forgetting features** - All promised features are registered
2. **Making false claims** - Verification runs before AI can claim "done"
3. **Losing context** - Checkpoints persist across sessions

## How It Works
```
┌─────────────────────────────────────────────────────────────────┐
│  USER DISCUSSES REQUIREMENTS                                    │
│  "I want 10-stage pipeline with intent validation..."           │
│                                                                 │
│                         ↓                                       │
│                                                                 │
│  AI REGISTERS FEATURES                                          │
│  POST /api/reliability/features/register-bulk                   │
│  → All 79 features saved to database                           │
│                                                                 │
│                         ↓                                       │
│                                                                 │
│  AI IMPLEMENTS FEATURES                                         │
│  PUT /api/reliability/features/{name}/status                   │
│  → Status updated: planned → in_progress → implemented         │
│                                                                 │
│                         ↓                                       │
│                                                                 │
│  AI WANTS TO CLAIM "99% COMPLETE"                              │
│                                                                 │
│  ⚠️ BEFORE SHOWING TO USER:                                    │
│  POST /api/reliability/verify-claim                            │
│                                                                 │
│  System verifies ALL features:                                  │
│  - Runs verification commands                                   │
│  - Checks endpoints                                             │
│  - Calculates actual rate                                       │
│                                                                 │
│                         ↓                                       │
│                                                                 │
│  IF claim_valid = false:                                        │
│    BLOCK THE CLAIM                                              │
│    Show: "Actual: 81.8% - Missing: feature_x, feature_y"       │
│                                                                 │
│  IF claim_valid = true:                                         │
│    Allow the claim                                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## API Endpoints

### Feature Registry
```bash
# Register features at project start
POST /api/reliability/features/register-bulk
{
  "project_id": "my-project",
  "features": [
    {"name": "feature_1", "verification_command": "grep -c 'feature_1' file.py"},
    {"name": "feature_2", "verification_endpoint": "/api/feature_2/health"}
  ]
}

# Update status as you implement
PUT /api/reliability/features/{project_id}/{feature_name}/status
{"status": "implemented", "implementation_file": "/path/to/file.py"}

# Get feature summary
GET /api/reliability/features/{project_id}/summary
```

### Verification
```bash
# Verify single feature
POST /api/reliability/verify/{project_id}/{feature_name}

# Verify ALL features
POST /api/reliability/verify/{project_id}

# CRITICAL: Verify before claiming completion
POST /api/reliability/verify-claim
{
  "project_id": "my-project",
  "claimed_rate": "99%",
  "claim_message": "Project is complete!"
}
```

### Checkpoints
```bash
# Save checkpoint at milestones
POST /api/reliability/checkpoint
{
  "project_id": "my-project",
  "checkpoint_type": "requirements",
  "requirements": ["feature_1", "feature_2"],
  "promised_rate": "99%"
}

# Load checkpoint at session start
GET /api/reliability/checkpoint/{project_id}

# Get context string for AI
GET /api/reliability/session-context/{project_id}
```

### Dashboard
```bash
GET /api/reliability/dashboard/{project_id}
```

## Integration with GOAX Memory

The AI Reliability System extends existing memory:
- **TieredMemory** → tracks messages
- **MemoryManager** → tracks decisions, requirements
- **AIReliability** → tracks features, verifies claims

## Database Tables

- `feature_registry` - All promised features
- `completion_claims` - History of claims (valid & invalid)
- `conversation_checkpoints` - Full state snapshots

## Files
```
/home/appdev/claudebuild/backend/
├── services/
│   └── ai_reliability.py      # Core logic
├── routes/
│   └── reliability_api.py     # API endpoints
└── checkpoints/
    └── {project_id}/
        └── *.json             # Checkpoint files
```

## Usage Example
```python
# At project start - register all planned features
features = [
    {"name": "login", "verification_endpoint": "/api/auth/login"},
    {"name": "signup", "verification_command": "grep -c 'def signup' auth.py"},
]
ai_reliability.register_features_bulk("my-project", features)

# During implementation - update status
ai_reliability.update_feature_status("my-project", "login", "implemented")

# Before claiming done - VERIFY
result = ai_reliability.verify_claim("my-project", "100%")
if not result["claim_valid"]:
    print(result["corrected_message"])  # Shows honest status
```

## Key Principle

**REGISTER FIRST, VERIFY BEFORE CLAIMING**

This prevents AI from:
- Forgetting what was promised
- Claiming completion prematurely
- Showing false progress to users
