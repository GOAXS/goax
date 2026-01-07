import subprocess
import os

class GitHubService:
    def __init__(self):
        self.repo_path = "/home/appdev/claudebuild"
    
    def commit_and_push(self, message="Auto-commit by GOAX"):
        """Commit and push changes to GitHub"""
        try:
            os.chdir(self.repo_path)
            
            # Add all changes
            subprocess.run(['git', 'add', '.'], check=True)
            
            # Commit
            result = subprocess.run(
                ['git', 'commit', '-m', message],
                capture_output=True,
                text=True
            )
            
            # Push (if there are changes)
            if result.returncode == 0:
                subprocess.run(['git', 'push'], check=True)
                return {"status": "success", "message": "Pushed to GitHub"}
            else:
                return {"status": "no_changes", "message": "No changes to commit"}
                
        except Exception as e:
            return {"status": "error", "message": str(e)}
    
    def get_status(self):
        """Get git status"""
        try:
            os.chdir(self.repo_path)
            result = subprocess.run(
                ['git', 'status', '--short'],
                capture_output=True,
                text=True,
                check=True
            )
            return result.stdout
        except Exception as e:
            return f"Error: {e}"

github = GitHubService()
