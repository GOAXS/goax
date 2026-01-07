"""
Smart Proxy Service - Routes requests to user containers
Production-grade with caching, error handling, and metrics
"""
import httpx
import sqlite3
import subprocess
import time
import asyncio
from typing import Optional, Dict, Any
from datetime import datetime, timedelta

class ProxyService:
    def __init__(self):
        self.db_path = '/home/appdev/claudebuild/backend/database.db'
        self.timeout = 30.0
        
        # Token cache (identity tokens expire after 1 hour)
        self._token_cache = {
            "token": None,
            "expires_at": None
        }
        
        # Container URL cache
        self._container_cache: Dict[int, str] = {}
        
        # Metrics
        self.metrics = {
            "requests_proxied": 0,
            "requests_failed": 0,
            "total_latency_ms": 0
        }
    
    def get_identity_token(self) -> Optional[str]:
        """Get cached or fresh identity token for Cloud Run auth"""
        
        # Check cache
        if (self._token_cache["token"] and 
            self._token_cache["expires_at"] and 
            datetime.now() < self._token_cache["expires_at"]):
            return self._token_cache["token"]
        
        # Get fresh token
        try:
            result = subprocess.run(
                ["gcloud", "auth", "print-identity-token"],
                capture_output=True, 
                text=True,
                timeout=10
            )
            
            if result.returncode == 0:
                token = result.stdout.strip()
                # Cache for 55 minutes (tokens last 1 hour)
                self._token_cache = {
                    "token": token,
                    "expires_at": datetime.now() + timedelta(minutes=55)
                }
                return token
            else:
                print(f"Token error: {result.stderr}")
                return None
                
        except Exception as e:
            print(f"Token exception: {e}")
            return None
    
    def get_user_container_url(self, user_id: int) -> Optional[str]:
        """Get container URL for user (cached)"""
        
        # Check cache first
        if user_id in self._container_cache:
            return self._container_cache[user_id]
        
        # Query database
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            cursor.execute(
                "SELECT container_url FROM users WHERE id = ?", 
                (user_id,)
            )
            row = cursor.fetchone()
            conn.close()
            
            if row and row[0]:
                # Cache it
                self._container_cache[user_id] = row[0]
                return row[0]
            return None
            
        except Exception as e:
            print(f"DB error: {e}")
            return None
    
    def clear_user_cache(self, user_id: int):
        """Clear cached container URL for user"""
        self._container_cache.pop(user_id, None)
    
    async def proxy_request(
        self, 
        user_id: int, 
        method: str, 
        path: str,
        headers: Dict[str, str] = None,
        body: bytes = None,
        query_params: str = None
    ) -> Dict[str, Any]:
        """
        Proxy a request to user's Cloud Run container
        
        Returns:
            {
                "success": bool,
                "status_code": int,
                "headers": dict,
                "body": bytes,
                "latency_ms": float,
                "error": str (if failed)
            }
        """
        start_time = time.time()
        
        # Get container URL
        container_url = self.get_user_container_url(user_id)
        if not container_url:
            return {
                "success": False,
                "status_code": 404,
                "error": "No container assigned. Please contact support."
            }
        
        # Get identity token
        token = self.get_identity_token()
        if not token:
            return {
                "success": False,
                "status_code": 503,
                "error": "Authentication service unavailable"
            }
        
        # Build target URL
        target_url = f"{container_url}{path}"
        if query_params:
            target_url = f"{target_url}?{query_params}"
        
        # Prepare headers
        proxy_headers = {}
        if headers:
            # Copy safe headers
            skip_headers = {'host', 'authorization', 'content-length', 'transfer-encoding'}
            proxy_headers = {
                k: v for k, v in headers.items() 
                if k.lower() not in skip_headers
            }
        
        # Add Cloud Run auth
        proxy_headers["Authorization"] = f"Bearer {token}"
        
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.request(
                    method=method,
                    url=target_url,
                    headers=proxy_headers,
                    content=body
                )
                
                latency_ms = (time.time() - start_time) * 1000
                
                # Update metrics
                self.metrics["requests_proxied"] += 1
                self.metrics["total_latency_ms"] += latency_ms
                
                # Filter response headers
                safe_headers = {
                    k: v for k, v in response.headers.items()
                    if k.lower() not in {'content-encoding', 'transfer-encoding', 'content-length'}
                }
                
                return {
                    "success": True,
                    "status_code": response.status_code,
                    "headers": safe_headers,
                    "body": response.content,
                    "latency_ms": round(latency_ms, 2)
                }
                
        except httpx.TimeoutException:
            self.metrics["requests_failed"] += 1
            return {
                "success": False,
                "status_code": 504,
                "error": "Container timeout. It may be waking up, please retry."
            }
            
        except httpx.ConnectError:
            self.metrics["requests_failed"] += 1
            return {
                "success": False,
                "status_code": 503,
                "error": "Container unavailable. Please try again."
            }
            
        except Exception as e:
            self.metrics["requests_failed"] += 1
            return {
                "success": False,
                "status_code": 502,
                "error": f"Proxy error: {str(e)}"
            }
    
    def get_metrics(self) -> Dict[str, Any]:
        """Get proxy metrics"""
        avg_latency = 0
        if self.metrics["requests_proxied"] > 0:
            avg_latency = self.metrics["total_latency_ms"] / self.metrics["requests_proxied"]
        
        return {
            "requests_proxied": self.metrics["requests_proxied"],
            "requests_failed": self.metrics["requests_failed"],
            "avg_latency_ms": round(avg_latency, 2),
            "token_cached": self._token_cache["token"] is not None,
            "containers_cached": len(self._container_cache)
        }


# Singleton instance
proxy_service = ProxyService()
