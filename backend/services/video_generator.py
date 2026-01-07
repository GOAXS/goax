from anthropic import Anthropic
import os
import subprocess
from datetime import datetime
import re

class VideoGenerator:
    def __init__(self):
        self.anthropic = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        self.project_root = "/home/appdev/claudebuild"
        self.videos_dir = f"{self.project_root}/frontend/remotion-src"
        os.makedirs(self.videos_dir, exist_ok=True)
    
    async def generate_video(self, prompt: str, specs: dict):
        """Generate Remotion video code"""
        
        response = self.anthropic.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=4000,
            system="You are an expert Remotion video creator. Read /mnt/skills/user/remotion/SKILL.md for best practices. Create cinematic, professional videos with smooth animations, modern gradients, and stunning visual effects. Use spring() for organic motion and interpolate() for precise control. Layer effects with AbsoluteFill. Make every video look like it was made by a professional motion designer.",
            messages=[{
                "role": "user",
                "content": f"""Create a Remotion video for: {prompt}

Specs: {specs['duration']}s @ {specs['fps']}fps, {specs['width']}x{specs['height']}

RULES:
1. Use ONLY inline styles
2. NO Tailwind
3. Component name: MyVideo
4. Use: useCurrentFrame, useVideoConfig, interpolate from 'remotion'

Example:
export const MyVideo: React.FC = () => {{
  const frame = useCurrentFrame();
  const {{width, height}} = useVideoConfig();
  const opacity = interpolate(frame, [0, 30], [0, 1]);
  
  return (
    <div style={{{{width, height, background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}}}>
      <h1 style={{{{fontSize: 100, color: 'white', opacity}}}}>Hello</h1>
    </div>
  );
}};"""
            }]
        )
        
        code = response.content[0].text.strip()
        if '```' in code:
            code = code.split('```')[1].split('```')[0]
            for prefix in ['typescript', 'tsx']:
                if code.startswith(prefix):
                    code = '\n'.join(code.split('\n')[1:])
        
        # Use timestamp without special chars for component name
        timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
        video_name = f"Video{timestamp}"  # VideoYYYYMMDDHHMMSS (valid JS identifier)
        video_id = f"video-{timestamp}"   # video-YYYYMMDDHHMMSS (valid Remotion ID)
        
        full_code = f"""import React from 'react';
import {{useCurrentFrame, useVideoConfig, interpolate}} from 'remotion';

{code}

export default MyVideo;
"""
        
        with open(f"{self.videos_dir}/{video_name}.tsx", 'w') as f:
            f.write(full_code)
        
        await self._update_root(video_name, video_id, specs)
        
        return {
            "status": "success",
            "video_name": video_id,  # Return the ID for rendering
            "code": full_code,
            "specs": specs
        }
    
    async def _update_root(self, component_name: str, video_id: str, specs: dict):
        root_path = f"{self.videos_dir}/Root.tsx"
        
        with open(root_path, 'r') as f:
            content = f.read()
        
        import_line = f"import {component_name} from './{component_name}';"
        if import_line not in content:
            content = content.replace(
                "import {Composition} from 'remotion';",
                f"import {{Composition}} from 'remotion';\n{import_line}"
            )
        
        comp = f'<Composition id="{video_id}" component={{{component_name}}} durationInFrames={{{specs["duration"]*specs["fps"]}}} fps={{{specs["fps"]}}} width={{{specs["width"]}}} height={{{specs["height"]}}} />'
        
        if video_id not in content:
            content = content.replace('</>', f'\n\t\t\t{comp}\n\t\t</>')
        
        with open(root_path, 'w') as f:
            f.write(content)
    
    async def render_video(self, video_name: str, output_format: str = "mp4"):
        output_dir = f"{self.project_root}/frontend/public/videos"
        os.makedirs(output_dir, exist_ok=True)
        output_path = f"{output_dir}/{video_name}.{output_format}"
        
        try:
            result = subprocess.run([
                'npx', 'remotion', 'render',
                'remotion-src/index.ts',
                video_name,
                output_path,
                '--overwrite',
                '--gl=angle',
                '--headless=new',
                '--concurrency=2'
            ], 
            cwd=f"{self.project_root}/frontend",
            capture_output=True,
            text=True,
            timeout=300
            )
            
            if result.returncode == 0:
                return {
                    "status": "success",
                    "download_url": f"http://35.212.62.247:5173/videos/{video_name}.{output_format}",
                    "file_size_mb": round(os.path.getsize(output_path) / 1024 / 1024, 2)
                }
            else:
                return {
                    "status": "error",
                    "message": (result.stderr or result.stdout)
                }
        except Exception as e:
            return {"status": "error", "message": str(e)}

video_generator = VideoGenerator()
