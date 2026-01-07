# Smart Memory System Setup Guide

## 🎯 What This Does

Your GOAX chat now has a **hierarchical memory system** that:
- Never slows down (only recent messages loaded)
- Never forgets (all history compressed and archived)
- Smart context retrieval (searches archives when needed)
- Auto-compression (hourly → daily → weekly → monthly)

## 📦 Step 1: Install Dependencies

```bash
cd ~/claudebuild/backend
pip install anthropic --break-system-packages
```

## 🗄️ Step 2: Initialize Database

```bash
cd ~/claudebuild/backend
python init_archive_system.py
```

You should see:
```
✅ Smart Memory Archive System created successfully!
```

## 🔑 Step 3: Set API Key

Make sure your Anthropic API key is set:

```bash
export ANTHROPIC_API_KEY='your-api-key-here'

# Or add to ~/.bashrc for persistence:
echo 'export ANTHROPIC_API_KEY="your-api-key-here"' >> ~/.bashrc
source ~/.bashrc
```

## ⚙️ Step 4: Register Routes

Add smart chat route to your main.py:

```python
# In ~/claudebuild/backend/main.py

from routes import smart_chat

# Add this line with other router registrations:
app.include_router(smart_chat.router)
```

## 🕐 Step 5: Set Up Auto-Compression (Cron Jobs)

```bash
# Edit crontab
crontab -e

# Add these lines (adjust paths if needed):

# Hourly compression - runs every hour at minute 5
5 * * * * cd /home/appdev/claudebuild/backend && /usr/bin/python3 run_compression.py hourly >> /home/appdev/compression.log 2>&1

# Daily compression - runs at 1:00 AM every day
0 1 * * * cd /home/appdev/claudebuild/backend && /usr/bin/python3 run_compression.py daily >> /home/appdev/compression.log 2>&1

# Weekly compression - runs at 2:00 AM every Monday
0 2 * * 1 cd /home/appdev/claudebuild/backend && /usr/bin/python3 run_compression.py weekly >> /home/appdev/compression.log 2>&1
```

Save and exit (Ctrl+X, then Y, then Enter).

## 🧪 Step 6: Test It!

### Test Manual Compression:
```bash
cd ~/claudebuild/backend

# Test hourly compression
python run_compression.py hourly

# Test daily compression
python run_compression.py daily
```

### Test Smart Chat API:
```bash
# Start your backend if not running
uvicorn main:app --host 0.0.0.0 --port 8000 --reload

# In another terminal, test the API:
curl -X POST http://localhost:8000/api/smart-chat/send \
  -H "Content-Type: application/json" \
  -d '{"message": "What did we decide about the database?"}'
```

## 📊 Step 7: Monitor Compression

Check compression logs:
```bash
tail -f ~/compression.log
```

Check database:
```bash
sqlite3 ~/claudebuild/backend/database.db

# See recent messages
SELECT COUNT(*) FROM chat_messages WHERE archived = 0;

# See hourly summaries
SELECT * FROM hourly_summaries ORDER BY hour_start DESC LIMIT 5;

# See daily summaries  
SELECT * FROM daily_summaries ORDER BY date DESC LIMIT 5;

# Exit
.exit
```

## 🚀 Usage Examples

### Normal Chat (Uses Recent Messages Only):
```
User: "How do I add authentication?"
→ GOAX sends last 10 messages + question to Claude
→ Fast response!
```

### History Query (Searches Archives):
```
User: "What did we decide about the database?"
→ GOAX detects "past_decision" query
→ Searches hourly/daily summaries
→ Finds: "Decided on PostgreSQL on Dec 28"
→ Sends relevant context to Claude
```

### Continue Task:
```
User: "Continue working on the login feature"
→ GOAX detects "continue_task" query
→ Gets planning card + related messages
→ Provides full context to Claude
→ Picks up exactly where you left off!
```

### Timeline Request:
```
User: "Show me what we've accomplished this week"
→ GOAX searches weekly/daily summaries
→ Returns organized timeline
```

## 🎨 Frontend Integration (Coming Next!)

Update your ChatInterface component to use the new endpoint:
```javascript
// Instead of old chat endpoint:
fetch('http://34.11.118.38:8000/api/smart-chat/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message: userInput })
})
```

## 🐛 Troubleshooting

**Compression not running?**
- Check cron is running: `service cron status`
- Check logs: `tail -f ~/compression.log`
- Run manually: `python run_compression.py hourly`

**API errors?**
- Check API key: `echo $ANTHROPIC_API_KEY`
- Check database exists: `ls -lh ~/claudebuild/backend/database.db`
- Check tables: `sqlite3 ~/claudebuild/backend/database.db ".tables"`

**No messages being saved?**
- Check smart_chat route is registered in main.py
- Test: `curl http://localhost:8000/api/smart-chat/messages`

## 📈 What Happens Over Time

**Hour 1**: Live chat (all messages loaded)
**Hour 2**: Hour 1 compressed → hourly summary
**Day 2**: Yesterday's hours compressed → daily summary  
**Week 2**: Last week's days compressed → weekly summary
**Month 2**: Last month's weeks compressed → monthly summary

**Result**: Chat stays fast forever, nothing is lost!

## 🎯 Next Steps

1. ✅ Test basic compression
2. ✅ Set up cron jobs
3. 🔲 Update frontend to use smart-chat endpoint
4. 🔲 Add "Continue Task" button to planning board
5. 🔲 Add timeline viewer UI
6. 🔲 Add memory search UI

---

**Questions?** Check logs and test manually first!
