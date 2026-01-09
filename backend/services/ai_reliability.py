"""
GOAX AI Reliability System
Prevents AI from forgetting features and making false claims
"""

import sqlite3
import json
import os
import subprocess
import requests
from datetime import datetime
from typing import List, Dict, Optional

class AIReliability:
    """
    Ensures AI delivers what it promises
    - Tracks all promised features
    - Verifies before claiming completion
    - Blocks false claims
    """
    
    def __init__(self, db_path="/home/appdev/claudebuild/backend/database.db"):
        self.db_path = db_path
        self.checkpoint_dir = "/home/appdev/claudebuild/backend/checkpoints"
        self.guardian_url = "http://localhost:10000"
        self.init_tables()
    
    def get_conn(self):
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn
    
    def init_tables(self):
        """Initialize AI reliability tables"""
        conn = self.get_conn()
        conn.executescript("""
            -- Feature Registry: Track all promised features
            CREATE TABLE IF NOT EXISTS feature_registry (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER DEFAULT 1,
                project_id TEXT NOT NULL,
                conversation_id TEXT,
                
                -- What was promised
                feature_name TEXT NOT NULL,
                feature_description TEXT,
                category TEXT,
                priority TEXT DEFAULT 'medium',
                promised_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                -- Implementation tracking
                status TEXT DEFAULT 'planned',
                implemented_at TIMESTAMP,
                implementation_file TEXT,
                implementation_notes TEXT,
                
                -- Verification
                verification_method TEXT,
                verification_endpoint TEXT,
                verification_command TEXT,
                verified_at TIMESTAMP,
                verification_result TEXT,
                
                UNIQUE(project_id, feature_name)
            );
            
            -- Completion Claims: Track AI claims
            CREATE TABLE IF NOT EXISTS completion_claims (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER DEFAULT 1,
                project_id TEXT NOT NULL,
                
                -- What was claimed
                claimed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                claimed_rate TEXT,
                claimed_features INTEGER,
                claim_message TEXT,
                
                -- Verification result
                verified_at TIMESTAMP,
                actual_rate REAL,
                actual_features INTEGER,
                missing_features TEXT,
                
                -- Decision
                claim_valid BOOLEAN,
                shown_to_user BOOLEAN DEFAULT FALSE,
                corrected_message TEXT
            );
            
            -- Conversation Checkpoints: Full state snapshots
            CREATE TABLE IF NOT EXISTS conversation_checkpoints (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER DEFAULT 1,
                project_id TEXT NOT NULL,
                conversation_id TEXT,
                
                checkpoint_type TEXT,
                checkpoint_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                -- Full state snapshot
                requirements_json TEXT,
                features_json TEXT,
                decisions_json TEXT,
                promised_rate TEXT,
                
                -- File backup
                checkpoint_file TEXT
            );
            
            CREATE INDEX IF NOT EXISTS idx_features_project ON feature_registry(project_id, status);
            CREATE INDEX IF NOT EXISTS idx_claims_project ON completion_claims(project_id);
            CREATE INDEX IF NOT EXISTS idx_checkpoints_project ON conversation_checkpoints(project_id);
        """)
        conn.commit()
        conn.close()
        
        # Create checkpoint directory
        os.makedirs(self.checkpoint_dir, exist_ok=True)
    
    # ==================== FEATURE REGISTRY ====================
    
    def register_feature(self, project_id: str, feature_name: str, 
                        description: str = "", category: str = "general",
                        verification_method: str = None,
                        verification_endpoint: str = None,
                        verification_command: str = None,
                        user_id: int = 1) -> Dict:
        """Register a planned feature"""
        conn = self.get_conn()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                INSERT INTO feature_registry 
                (user_id, project_id, feature_name, feature_description, category,
                 verification_method, verification_endpoint, verification_command)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (user_id, project_id, feature_name, description, category,
                  verification_method, verification_endpoint, verification_command))
            conn.commit()
            return {"registered": True, "feature": feature_name}
        except sqlite3.IntegrityError:
            return {"registered": False, "error": "Feature already exists", "feature": feature_name}
        finally:
            conn.close()
    
    def register_features_bulk(self, project_id: str, features: List[Dict], 
                               user_id: int = 1) -> Dict:
        """Register multiple features at once"""
        results = {"registered": 0, "skipped": 0, "features": []}
        
        for feature in features:
            result = self.register_feature(
                project_id=project_id,
                feature_name=feature.get("name"),
                description=feature.get("description", ""),
                category=feature.get("category", "general"),
                verification_method=feature.get("verification_method"),
                verification_endpoint=feature.get("verification_endpoint"),
                verification_command=feature.get("verification_command"),
                user_id=user_id
            )
            
            if result.get("registered"):
                results["registered"] += 1
            else:
                results["skipped"] += 1
            results["features"].append(result)
        
        return results
    
    def update_feature_status(self, project_id: str, feature_name: str,
                             status: str, implementation_file: str = None,
                             notes: str = None) -> Dict:
        """Update feature implementation status"""
        conn = self.get_conn()
        cursor = conn.cursor()
        
        implemented_at = datetime.now().isoformat() if status == "implemented" else None
        
        cursor.execute("""
            UPDATE feature_registry 
            SET status = ?, 
                implemented_at = COALESCE(?, implemented_at),
                implementation_file = COALESCE(?, implementation_file),
                implementation_notes = COALESCE(?, implementation_notes)
            WHERE project_id = ? AND feature_name = ?
        """, (status, implemented_at, implementation_file, notes, project_id, feature_name))
        
        conn.commit()
        updated = cursor.rowcount > 0
        conn.close()
        
        return {"updated": updated, "feature": feature_name, "status": status}
    
    def get_features(self, project_id: str, status: str = None) -> List[Dict]:
        """Get all features for a project"""
        conn = self.get_conn()
        cursor = conn.cursor()
        
        if status:
            cursor.execute("""
                SELECT * FROM feature_registry 
                WHERE project_id = ? AND status = ?
                ORDER BY category, feature_name
            """, (project_id, status))
        else:
            cursor.execute("""
                SELECT * FROM feature_registry 
                WHERE project_id = ?
                ORDER BY category, feature_name
            """, (project_id,))
        
        features = [dict(row) for row in cursor.fetchall()]
        conn.close()
        return features
    
    def get_feature_summary(self, project_id: str) -> Dict:
        """Get feature status summary"""
        conn = self.get_conn()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT status, COUNT(*) as count 
            FROM feature_registry 
            WHERE project_id = ?
            GROUP BY status
        """, (project_id,))
        
        counts = {row["status"]: row["count"] for row in cursor.fetchall()}
        
        cursor.execute("SELECT COUNT(*) as total FROM feature_registry WHERE project_id = ?", (project_id,))
        total = cursor.fetchone()["total"]
        
        conn.close()
        
        return {
            "total": total,
            "planned": counts.get("planned", 0),
            "in_progress": counts.get("in_progress", 0),
            "implemented": counts.get("implemented", 0),
            "verified": counts.get("verified", 0),
            "failed": counts.get("failed", 0)
        }
    
    # ==================== VERIFICATION ====================
    
    def verify_feature(self, project_id: str, feature_name: str) -> Dict:
        """Verify a single feature is actually working"""
        conn = self.get_conn()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT * FROM feature_registry 
            WHERE project_id = ? AND feature_name = ?
        """, (project_id, feature_name))
        
        feature = cursor.fetchone()
        if not feature:
            conn.close()
            return {"verified": False, "error": "Feature not found"}
        
        feature = dict(feature)
        result = {"feature": feature_name, "verified": False, "checks": []}
        
        # 1. Check endpoint if specified
        if feature.get("verification_endpoint"):
            try:
                endpoint = feature["verification_endpoint"]
                if not endpoint.startswith("http"):
                    endpoint = f"{self.guardian_url}{endpoint}"
                
                resp = requests.get(endpoint, timeout=5)
                endpoint_ok = resp.status_code == 200
                result["checks"].append({
                    "type": "endpoint",
                    "endpoint": endpoint,
                    "passed": endpoint_ok
                })
            except Exception as e:
                result["checks"].append({
                    "type": "endpoint",
                    "passed": False,
                    "error": str(e)
                })
        
        # 2. Run verification command if specified
        if feature.get("verification_command"):
            try:
                cmd_result = subprocess.run(
                    feature["verification_command"],
                    shell=True,
                    capture_output=True,
                    text=True,
                    timeout=30
                )
                cmd_ok = cmd_result.returncode == 0
                result["checks"].append({
                    "type": "command",
                    "command": feature["verification_command"],
                    "passed": cmd_ok,
                    "output": cmd_result.stdout[:200] if cmd_result.stdout else None
                })
            except Exception as e:
                result["checks"].append({
                    "type": "command",
                    "passed": False,
                    "error": str(e)
                })
        
        # 3. Check if implementation file exists
        if feature.get("implementation_file"):
            file_exists = os.path.exists(feature["implementation_file"])
            result["checks"].append({
                "type": "file",
                "file": feature["implementation_file"],
                "passed": file_exists
            })
        
        # Determine overall result
        if result["checks"]:
            all_passed = all(c.get("passed", False) for c in result["checks"])
            result["verified"] = all_passed
        else:
            # No verification method - check if status is implemented
            result["verified"] = feature["status"] in ["implemented", "verified"]
            result["checks"].append({
                "type": "status_only",
                "passed": result["verified"],
                "note": "No verification method defined"
            })
        
        # Update database
        cursor.execute("""
            UPDATE feature_registry 
            SET verified_at = ?,
                verification_result = ?,
                status = ?
            WHERE project_id = ? AND feature_name = ?
        """, (
            datetime.now().isoformat(),
            json.dumps(result),
            "verified" if result["verified"] else feature["status"],
            project_id,
            feature_name
        ))
        conn.commit()
        conn.close()
        
        return result
    
    def verify_all_features(self, project_id: str) -> Dict:
        """Verify ALL features before claiming completion"""
        features = self.get_features(project_id)
        
        results = {
            "project_id": project_id,
            "verified_at": datetime.now().isoformat(),
            "total_features": len(features),
            "verified_count": 0,
            "failed_count": 0,
            "features": [],
            "missing": []
        }
        
        for feature in features:
            verification = self.verify_feature(project_id, feature["feature_name"])
            results["features"].append(verification)
            
            if verification.get("verified"):
                results["verified_count"] += 1
            else:
                results["failed_count"] += 1
                results["missing"].append({
                    "name": feature["feature_name"],
                    "status": feature["status"],
                    "reason": verification.get("checks", [])
                })
        
        # Calculate actual rate
        if results["total_features"] > 0:
            results["actual_rate"] = round(
                (results["verified_count"] / results["total_features"]) * 100, 1
            )
        else:
            results["actual_rate"] = 0
        
        return results
    
    # ==================== CLAIM VERIFICATION ====================
    
    def verify_claim(self, project_id: str, claimed_rate: str, 
                    claimed_features: int = None, claim_message: str = "") -> Dict:
        """
        Verify an AI completion claim before showing to user
        
        Returns:
            claim_valid: bool
            actual_rate: float
            missing: list
            corrected_message: str (if claim invalid)
        """
        # Get actual verification
        verification = self.verify_all_features(project_id)
        
        # Parse claimed rate
        try:
            claimed_pct = float(claimed_rate.replace("%", ""))
        except:
            claimed_pct = 100
        
        actual_pct = verification["actual_rate"]
        
        # Determine if claim is valid (within 5% tolerance)
        claim_valid = actual_pct >= claimed_pct - 5
        
        result = {
            "claim_valid": claim_valid,
            "claimed_rate": f"{claimed_pct}%",
            "actual_rate": f"{actual_pct}%",
            "total_features": verification["total_features"],
            "verified_features": verification["verified_count"],
            "missing_count": verification["failed_count"],
            "missing": verification["missing"]
        }
        
        if not claim_valid:
            result["corrected_message"] = (
                f"⚠️ Honest Status: {actual_pct}% complete "
                f"({verification['verified_count']}/{verification['total_features']} features verified). "
                f"Missing: {', '.join([m['name'] for m in verification['missing'][:5]])}"
            )
        
        # Log the claim
        conn = self.get_conn()
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO completion_claims 
            (project_id, claimed_rate, claimed_features, claim_message,
             verified_at, actual_rate, actual_features, missing_features, claim_valid)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            project_id, claimed_rate, claimed_features, claim_message,
            datetime.now().isoformat(), actual_pct, verification["verified_count"],
            json.dumps(verification["missing"]), claim_valid
        ))
        conn.commit()
        conn.close()
        
        return result
    
    # ==================== CHECKPOINTS ====================
    
    def create_checkpoint(self, project_id: str, checkpoint_type: str,
                         requirements: List[str] = None,
                         features: List[Dict] = None,
                         decisions: List[Dict] = None,
                         promised_rate: str = None,
                         user_id: int = 1) -> Dict:
        """Create a full state checkpoint"""
        
        # Create checkpoint directory for project
        project_dir = os.path.join(self.checkpoint_dir, project_id)
        os.makedirs(project_dir, exist_ok=True)
        
        # Create checkpoint file
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        checkpoint_file = os.path.join(project_dir, f"{checkpoint_type}_{timestamp}.json")
        
        checkpoint_data = {
            "project_id": project_id,
            "checkpoint_type": checkpoint_type,
            "created_at": datetime.now().isoformat(),
            "requirements": requirements or [],
            "features": features or [],
            "decisions": decisions or [],
            "promised_rate": promised_rate,
            "feature_summary": self.get_feature_summary(project_id)
        }
        
        # Write to file
        with open(checkpoint_file, 'w') as f:
            json.dump(checkpoint_data, f, indent=2)
        
        # Save to database
        conn = self.get_conn()
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO conversation_checkpoints
            (user_id, project_id, checkpoint_type, requirements_json, 
             features_json, decisions_json, promised_rate, checkpoint_file)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            user_id, project_id, checkpoint_type,
            json.dumps(requirements or []),
            json.dumps(features or []),
            json.dumps(decisions or []),
            promised_rate,
            checkpoint_file
        ))
        conn.commit()
        conn.close()
        
        return {
            "created": True,
            "checkpoint_file": checkpoint_file,
            "checkpoint_type": checkpoint_type
        }
    
    def load_checkpoint(self, project_id: str, 
                       checkpoint_type: str = None) -> Optional[Dict]:
        """Load the latest checkpoint for a project"""
        conn = self.get_conn()
        cursor = conn.cursor()
        
        if checkpoint_type:
            cursor.execute("""
                SELECT * FROM conversation_checkpoints 
                WHERE project_id = ? AND checkpoint_type = ?
                ORDER BY checkpoint_at DESC LIMIT 1
            """, (project_id, checkpoint_type))
        else:
            cursor.execute("""
                SELECT * FROM conversation_checkpoints 
                WHERE project_id = ?
                ORDER BY checkpoint_at DESC LIMIT 1
            """, (project_id,))
        
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            return None
        
        checkpoint = dict(row)
        
        # Also load from file if exists
        if checkpoint.get("checkpoint_file") and os.path.exists(checkpoint["checkpoint_file"]):
            with open(checkpoint["checkpoint_file"], 'r') as f:
                file_data = json.load(f)
                checkpoint["file_data"] = file_data
        
        # Parse JSON fields
        for field in ["requirements_json", "features_json", "decisions_json"]:
            if checkpoint.get(field):
                try:
                    checkpoint[field.replace("_json", "")] = json.loads(checkpoint[field])
                except:
                    pass
        
        return checkpoint
    
    def get_session_context(self, project_id: str) -> str:
        """
        Build context string for AI at session start
        Should be injected into every new conversation
        """
        parts = []
        
        # Load latest checkpoint
        checkpoint = self.load_checkpoint(project_id)
        if checkpoint:
            parts.append(f"[PROJECT: {project_id}]")
            
            if checkpoint.get("promised_rate"):
                parts.append(f"Promised Rate: {checkpoint['promised_rate']}")
            
            summary = self.get_feature_summary(project_id)
            parts.append(f"Features: {summary['verified']}/{summary['total']} verified")
            
            if summary.get("planned", 0) > 0:
                parts.append(f"⚠️ {summary['planned']} features still planned (not implemented)")
        
        # Get unverified features
        features = self.get_features(project_id)
        unverified = [f for f in features if f["status"] not in ["verified"]]
        
        if unverified:
            parts.append("\nUNFINISHED FEATURES:")
            for f in unverified[:10]:
                parts.append(f"  - {f['feature_name']} ({f['status']})")
        
        return "\n".join(parts) if parts else ""


# Global instance
ai_reliability = AIReliability()

print("✅ AI Reliability System loaded")
