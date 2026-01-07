import subprocess
import os
import json
from datetime import datetime

class VersionManager:
    def __init__(self):
        self.repo_path = "/home/appdev/claudebuild"
        self.versions_file = "/home/appdev/claudebuild/VERSIONS.json"
    
    def create_version(self, name: str, description: str = ""):
        """Create a new version snapshot"""
        
        os.chdir(self.repo_path)
        
        # Create git tag
        tag_name = f"v{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
        try:
            # Commit current state
            subprocess.run(['git', 'add', '-A'], check=True)
            subprocess.run(['git', 'commit', '-m', f'Version: {name}'], check=True)
            
            # Create tag
            subprocess.run(['git', 'tag', '-a', tag_name, '-m', description or name], check=True)
            
            # Save metadata
            versions = self._load_versions()
            versions.append({
                "tag": tag_name,
                "name": name,
                "description": description,
                "created": datetime.now().isoformat(),
                "commit": subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
            })
            self._save_versions(versions)
            
            # Calculate storage size
            size = self._calculate_size()
            
            return {
                "status": "success",
                "version": tag_name,
                "name": name,
                "storage_mb": round(size / 1024 / 1024, 2),
                "storage_cost": round(size / 1024 / 1024 * 0.023, 4)  # $0.023/GB/month
            }
        except Exception as e:
            return {"status": "error", "message": str(e)}
    
    def list_versions(self):
        """List all saved versions"""
        versions = self._load_versions()
        
        # Calculate total storage cost
        total_size = self._calculate_size()
        monthly_cost = round(total_size / 1024 / 1024 / 1024 * 0.023, 4)
        
        return {
            "versions": versions,
            "total_storage_gb": round(total_size / 1024 / 1024 / 1024, 2),
            "monthly_cost": monthly_cost
        }
    
    def restore_version(self, tag: str):
        """Restore to a specific version"""
        os.chdir(self.repo_path)
        
        try:
            subprocess.run(['git', 'checkout', tag], check=True)
            return {"status": "success", "restored_to": tag}
        except Exception as e:
            return {"status": "error", "message": str(e)}
    
    def _load_versions(self):
        if os.path.exists(self.versions_file):
            with open(self.versions_file, 'r') as f:
                return json.load(f)
        return []
    
    def _save_versions(self, versions):
        with open(self.versions_file, 'w') as f:
            json.dump(versions, f, indent=2)
    
    def _calculate_size(self):
        """Calculate total repo size in bytes"""
        result = subprocess.run(
            ['du', '-sb', self.repo_path],
            capture_output=True,
            text=True
        )
        return int(result.stdout.split()[0])

version_manager = VersionManager()
