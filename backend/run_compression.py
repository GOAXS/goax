#!/usr/bin/env python3
"""
Run compression jobs
Usage: 
  python run_compression.py hourly
  python run_compression.py daily  
  python run_compression.py weekly
"""

import sys
sys.path.append('/home/appdev/claudebuild/backend/services')

from auto_compression import AutoCompression
from datetime import datetime

def main():
    if len(sys.argv) < 2:
        print("Usage: python run_compression.py [hourly|daily|weekly]")
        sys.exit(1)
    
    job_type = sys.argv[1].lower()
    compressor = AutoCompression()
    
    print(f"\n{'='*50}")
    print(f"🕐 Running {job_type.upper()} compression job")
    print(f"   Time: {datetime.now()}")
    print(f"{'='*50}\n")
    
    if job_type == "hourly":
        compressor.compress_hourly()
    elif job_type == "daily":
        compressor.compress_daily()
    elif job_type == "weekly":
        compressor.compress_weekly()
    else:
        print(f"❌ Unknown job type: {job_type}")
        print("   Valid types: hourly, daily, weekly")
        sys.exit(1)
    
    print(f"\n{'='*50}")
    print(f"✅ {job_type.upper()} compression complete")
    print(f"{'='*50}\n")

if __name__ == "__main__":
    main()

