"""
Container Manager - Creates and manages Cloud Run containers for users
"""
import subprocess
import json
from datetime import datetime

class ContainerManager:
    def __init__(self):
        self.project_id = "goax-brain"
        self.region = "us-central1"
        self.image = f"gcr.io/{self.project_id}/goax-user-container:latest"
    
    def create_container(self, user_id: int, user_email: str) -> dict:
        """Create a new Cloud Run container for a user"""
        
        service_name = f"goax-user-{user_id}"
        
        try:
            # Deploy Cloud Run service
            cmd = [
                "gcloud", "run", "deploy", service_name,
                "--image", self.image,
                "--region", self.region,
                "--platform", "managed",
                "--allow-unauthenticated",  # Users access via JWT
                "--memory", "512Mi",
                "--cpu", "1",
                "--min-instances", "0",  # Scale to zero when idle
                "--max-instances", "1",  # One instance per user
                "--set-env-vars", f"USER_ID={user_id},USER_EMAIL={user_email}",
                "--format", "json"
            ]
            
            result = subprocess.run(cmd, capture_output=True, text=True)
            
            if result.returncode == 0:
                service_info = json.loads(result.stdout)
                container_url = service_info.get("status", {}).get("url", "")
                
                return {
                    "success": True,
                    "container_id": service_name,
                    "container_url": container_url,
                    "status": "running"
                }
            else:
                return {
                    "success": False,
                    "error": result.stderr
                }
                
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    def get_container_status(self, user_id: int) -> dict:
        """Get status of user's container"""
        
        service_name = f"goax-user-{user_id}"
        
        try:
            cmd = [
                "gcloud", "run", "services", "describe", service_name,
                "--region", self.region,
                "--format", "json"
            ]
            
            result = subprocess.run(cmd, capture_output=True, text=True)
            
            if result.returncode == 0:
                service_info = json.loads(result.stdout)
                return {
                    "exists": True,
                    "status": "running",
                    "url": service_info.get("status", {}).get("url", ""),
                    "created": service_info.get("metadata", {}).get("creationTimestamp")
                }
            else:
                return {
                    "exists": False,
                    "status": "not_created"
                }
                
        except Exception as e:
            return {
                "exists": False,
                "error": str(e)
            }
    
    def delete_container(self, user_id: int) -> dict:
        """Delete user's container"""
        
        service_name = f"goax-user-{user_id}"
        
        try:
            cmd = [
                "gcloud", "run", "services", "delete", service_name,
                "--region", self.region,
                "--quiet"
            ]
            
            result = subprocess.run(cmd, capture_output=True, text=True)
            
            return {
                "success": result.returncode == 0,
                "error": result.stderr if result.returncode != 0 else None
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    def list_all_containers(self) -> list:
        """List all GOAX user containers"""
        
        try:
            cmd = [
                "gcloud", "run", "services", "list",
                "--region", self.region,
                "--filter", "metadata.name~^goax-user-",
                "--format", "json"
            ]
            
            result = subprocess.run(cmd, capture_output=True, text=True)
            
            if result.returncode == 0:
                services = json.loads(result.stdout) if result.stdout else []
                return [{
                    "name": s.get("metadata", {}).get("name"),
                    "url": s.get("status", {}).get("url"),
                    "created": s.get("metadata", {}).get("creationTimestamp")
                } for s in services]
            else:
                return []
                
        except Exception as e:
            return []


# Singleton instance
container_manager = ContainerManager()
