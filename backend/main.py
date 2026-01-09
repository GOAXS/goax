from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from middleware.proxy_middleware import ProxyMiddleware

# Import all route modules
from routes.auth import router as auth_router
from routes.chat import router as chat_router
from routes.memory_api import router as memory_router
from routes.chat_history import router as chat_history_router
from routes.filesystem import router as filesystem_router
from routes.planning_board import router as planning_board_router
from routes.architecture_scan import router as architecture_scan_router
from routes.tools import router as tools_router
from routes.analytics import router as analytics_router
from routes.gcp_discovery import router as gcp_discovery_router
from routes.deploy import router as deploy_router
from routes.projects import router as projects_router
from routes.cloud_api import router as cloud_router
from routes.external_servers import router as external_servers_router
from routes.protection_api import router as protection_router
from routes.marketplace_api import router as marketplace_router
from routes.infrastructure_api import router as infrastructure_router
from routes.ai_features_api import router as ai_features_router
from routes.containers import router as containers_router
from routes.proxy import router as proxy_router
from routes.context import router as context_router
from routes.code_analysis import router as code_analysis_router
from routes.builder import router as builder_router
from routes.videos import router as videos_router
from routes.smart_chat import router as smart_chat_router
from routes.planning import router as planning_router
from routes.api import router as api_router
from routes.translator import router as translator_router
from routes.preview import router as preview_router
from routes.admin import router as admin_router
from routes.testing import router as testing_router
from routes.guardian_proxy import router as guardian_proxy_router
from routes.git import router as git_router
from routes.guardian_api import router as guardian_api_router
from routes.smart_testing import router as smart_testing_router

# Websockets
from routes.architecture_websocket import router as architecture_ws_router

app = FastAPI(title="GOAX Platform", version="2.0.0")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Proxy middleware for routing non-admin users to their containers
app.add_middleware(ProxyMiddleware)

# Health check
@app.get("/")
async def root():
    return {"status": "GOAX Control Plane", "version": "2.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

# ===========================================
# VM Routes (Always handled by VM)
# ===========================================

# Auth (signup/login) - Always VM
app.include_router(auth_router)

# Admin routes - Always VM
app.include_router(containers_router)
app.include_router(proxy_router)

# ===========================================
# User Routes (VM for admin, or proxy for users)
# These routes are for admin (user_id=1) on VM
# Regular users will be proxied to their containers
# ===========================================

app.include_router(chat_router)
app.include_router(memory_router)
app.include_router(chat_history_router)
app.include_router(filesystem_router)
app.include_router(planning_board_router)
app.include_router(planning_router)
app.include_router(architecture_scan_router)
app.include_router(tools_router)
app.include_router(analytics_router)
app.include_router(gcp_discovery_router)
app.include_router(deploy_router)
app.include_router(projects_router)
app.include_router(cloud_router)
app.include_router(external_servers_router)
app.include_router(protection_router)
app.include_router(marketplace_router)
app.include_router(infrastructure_router)
app.include_router(ai_features_router)
app.include_router(context_router)
app.include_router(code_analysis_router)
app.include_router(builder_router)
app.include_router(videos_router)
app.include_router(smart_chat_router)
app.include_router(api_router)
app.include_router(translator_router)
app.include_router(preview_router)
app.include_router(admin_router)
app.include_router(testing_router)
app.include_router(guardian_api_router)
app.include_router(guardian_proxy_router)
app.include_router(git_router)
app.include_router(smart_testing_router)

# Websockets
app.include_router(architecture_ws_router)

# ===========================================
# Proxy Router - MUST BE LAST
# Catches requests for non-admin users
# ===========================================
# Note: Proxy is handled via middleware, not as a catch-all router
# This prevents route conflicts

print("🚀 GOAX Control Plane started")
print("   Admin (user_id=1): Uses VM directly")
print("   Regular users: Will be proxied to containers")

# AI Reliability System
from routes.reliability_api import router as reliability_router
app.include_router(reliability_router)
print("✅ AI Reliability API registered")

# Task Memory System (100% Memory)
from routes.task_memory_api import router as task_memory_router
app.include_router(task_memory_router)
print("✅ Task Memory API registered")

# Guardian Proxy
from routes.guardian_proxy import router as guardian_proxy_router
from routes.git import router as git_router
print("✅ Guardian Proxy registered")
