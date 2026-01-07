import datetime
from pathlib import Path

# Simple in-memory cache
_stats_cache = {
    "data": None,
    "timestamp": None,
    "cache_duration": 60  # Cache for 60 seconds
}

async def get_cached_stats():
    """Get file stats with caching"""
    now = datetime.datetime.now()
    
    # Check if cache is valid
    if (_stats_cache["data"] is not None and 
        _stats_cache["timestamp"] is not None and 
        (now - _stats_cache["timestamp"]).total_seconds() < _stats_cache["cache_duration"]):
        return _stats_cache["data"]
    
    # Cache expired or doesn't exist, scan files
    project_root = Path("/home/appdev/claudebuild")
    today = datetime.date.today()
    
    total_files = 0  # Project files only
    total_with_deps = 0  # All files including dependencies
    added_files = []
    modified_files = []
    dependency_files = []
    last_modified = None
    
    # Scan ALL files first (including node_modules)
    for file_path in project_root.rglob("*"):
        if file_path.is_file():
            total_with_deps += 1
            
            # Track dependencies separately
            if ("node_modules" in str(file_path) or 
                ".git" in str(file_path) or 
                "__pycache__" in str(file_path)):
                rel_path = str(file_path.relative_to(project_root))
                dependency_files.append(rel_path)
                continue
            
            # This is a project file
            total_files += 1
            
            # Get file stats
            stat = file_path.stat()
            modified_date = datetime.date.fromtimestamp(stat.st_mtime)
            modified_time = datetime.datetime.fromtimestamp(stat.st_mtime)
            
            # Track last modified
            if not last_modified or modified_time > last_modified:
                last_modified = modified_time
            
            # Get relative path
            rel_path = str(file_path.relative_to(project_root))
            
            # Check if added today (created today)
            created_date = datetime.date.fromtimestamp(stat.st_ctime)
            if created_date == today:
                added_files.append(rel_path)
            # Check if modified today (but not created today)
            elif modified_date == today:
                modified_files.append(rel_path)
    
    result = {
        "total_files": total_files,
        "total_with_deps": total_with_deps,
        "added_today": len(added_files),
        "modified_today": len(modified_files),
        "added_files": added_files,
        "modified_files": modified_files,
        "dependency_files": dependency_files,
        "last_modified": last_modified.isoformat() if last_modified else None
    }
    
    # Update cache
    _stats_cache["data"] = result
    _stats_cache["timestamp"] = now
    
    return result
