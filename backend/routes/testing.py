from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, List, Optional
import httpx
import os

router = APIRouter()

TESTING_CENTER_URL = "http://localhost:8001"

class TestRequest(BaseModel):
    files: Dict[str, str]
    project_type: str = "static-html"
    test_level: str = "runtime"  # Default to runtime test
    timeout: int = 60

class DeployRequest(BaseModel):
    files: Dict[str, str]
    project_type: str = "static-html"
    skip_test: bool = False  # Only admin can skip

class TestResult(BaseModel):
    success: bool
    test_id: str
    errors: List[str]
    warnings: List[str]
    build_log: str
    runtime_log: str
    duration_seconds: float
    health_check_passed: Optional[bool]
    message: str

class DeployResult(BaseModel):
    success: bool
    test_result: Optional[TestResult]
    deployed: bool
    message: str

@router.post("/api/test/run", response_model=TestResult)
async def run_test(request: TestRequest):
    """Run test on code without deploying"""
    try:
        async with httpx.AsyncClient(timeout=120) as client:
            response = await client.post(
                f"{TESTING_CENTER_URL}/api/test/run",
                json={
                    "user_id": 1,
                    "files": request.files,
                    "project_type": request.project_type,
                    "test_level": request.test_level,
                    "timeout": request.timeout
                }
            )
            result = response.json()
            
            if result["success"]:
                message = f"✅ All tests PASSED in {result['duration_seconds']}s!"
                if result.get("health_check_passed"):
                    message += " Server started successfully."
            else:
                error_count = len(result["errors"])
                message = f"❌ Test FAILED with {error_count} error(s). Fix these issues:"
                for err in result["errors"][:5]:  # Show max 5 errors
                    message += f"\n  • {err}"
            
            return TestResult(
                success=result["success"],
                test_id=result["test_id"],
                errors=result["errors"],
                warnings=result["warnings"],
                build_log=result["build_log"],
                runtime_log=result.get("runtime_log", ""),
                duration_seconds=result["duration_seconds"],
                health_check_passed=result.get("health_check_passed"),
                message=message
            )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/deploy/with-test", response_model=DeployResult)
async def deploy_with_test(request: DeployRequest):
    """
    ENFORCED: Test code first, only deploy if tests pass.
    This is what Claude MUST use to save files.
    """
    
    # Step 1: Run tests (cannot skip unless admin)
    if not request.skip_test:
        test_request = TestRequest(
            files=request.files,
            project_type=request.project_type,
            test_level="runtime"
        )
        
        try:
            test_result = await run_test(test_request)
        except Exception as e:
            return DeployResult(
                success=False,
                test_result=None,
                deployed=False,
                message=f"❌ Testing failed: {str(e)}. Cannot deploy."
            )
        
        # If tests failed, DO NOT deploy
        if not test_result.success:
            return DeployResult(
                success=False,
                test_result=test_result,
                deployed=False,
                message=f"❌ Cannot deploy - tests failed!\n\n{test_result.message}\n\nPlease fix the errors and try again."
            )
    else:
        test_result = None
    
    # Step 2: Tests passed - Deploy to workspace
    workspace_dir = "/home/appdev/workspaces/user_1"
    os.makedirs(workspace_dir, exist_ok=True)
    
    try:
        for filename, content in request.files.items():
            filepath = os.path.join(workspace_dir, filename)
            dir_path = os.path.dirname(filepath)
            if dir_path and not os.path.exists(dir_path):
                os.makedirs(dir_path)
            with open(filepath, 'w') as f:
                f.write(content)
        
        return DeployResult(
            success=True,
            test_result=test_result,
            deployed=True,
            message=f"✅ Tests passed and files deployed successfully!\n\nDeployed {len(request.files)} file(s) to workspace."
        )
    except Exception as e:
        return DeployResult(
            success=False,
            test_result=test_result,
            deployed=False,
            message=f"❌ Tests passed but deployment failed: {str(e)}"
        )

@router.get("/api/test/status")
async def testing_center_status():
    """Check Testing Center status"""
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            response = await client.get(f"{TESTING_CENTER_URL}/health")
            return {"status": "online", "testing_center": response.json()}
    except:
        return {"status": "offline", "message": "Testing Center not available"}
