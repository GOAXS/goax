# Read the file
with open('/home/appdev/claudebuild/backend/routes/planning_board.py', 'r') as f:
    lines = f.readlines()

# Find and replace the function signature line by line
new_lines = []
i = 0
while i < len(lines):
    line = lines[i]
    
    # Fix the function signature
    if 'async def get_all_cards(user_id: int = 1):' in line:
        new_lines.append('async def get_all_cards(request: Request):\n')
        # Add auth logic after the docstring
        i += 1  # Skip to next line (docstring)
        new_lines.append(lines[i])  # Keep docstring
        # Add auth code
        new_lines.append('    # Get authenticated user\n')
        new_lines.append('    try:\n')
        new_lines.append('        user = await get_current_user(request)\n')
        new_lines.append('        user_id = user["user_id"]\n')
        new_lines.append('    except:\n')
        new_lines.append('        return {"cards": []}\n')
        new_lines.append('    \n')
    else:
        new_lines.append(line)
    i += 1

# Add imports if missing
content = ''.join(new_lines)
if 'from fastapi import APIRouter' in content and 'Request' not in content.split('from fastapi import')[1].split('\n')[0]:
    content = content.replace('from fastapi import APIRouter', 'from fastapi import APIRouter, Request')

if 'from middleware.auth import get_current_user' not in content:
    # Add after first import block
    import_end = content.find('\nrouter = APIRouter()')
    content = content[:import_end] + '\nimport sys\nsys.path.append("/home/appdev/claudebuild/backend")\nfrom middleware.auth import get_current_user\n' + content[import_end:]

with open('/home/appdev/claudebuild/backend/routes/planning_board.py', 'w') as f:
    f.write(content)

print("✅ Fixed!")
