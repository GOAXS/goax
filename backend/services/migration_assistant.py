"""
AI Migration Assistant
Automatically converts websites from one platform to another
Shopify → React, Wix → Static, WordPress → Next.js, etc.
"""

import os
import json
import re
import shutil
from datetime import datetime
from typing import Dict, List, Optional
import sqlite3
import requests

class MigrationAssistant:
    """
    AI-powered migration from website builders to modern frameworks
    """
    
    # Migration templates
    MIGRATIONS = {
        "shopify_to_react": {
            "name": "Shopify → React/Next.js",
            "source": "shopify",
            "target": "nextjs",
            "complexity": "medium",
            "estimated_time": "2-4 hours",
            "features": ["themes", "products", "pages", "checkout"]
        },
        "shopify_to_static": {
            "name": "Shopify → Static (Astro/11ty)",
            "source": "shopify",
            "target": "static",
            "complexity": "low",
            "estimated_time": "1-2 hours",
            "features": ["themes", "pages"]
        },
        "wix_to_react": {
            "name": "Wix → React",
            "source": "wix",
            "target": "react",
            "complexity": "high",
            "estimated_time": "4-8 hours",
            "features": ["pages", "styles", "forms"]
        },
        "wix_to_static": {
            "name": "Wix → Static HTML",
            "source": "wix",
            "target": "static",
            "complexity": "medium",
            "estimated_time": "2-4 hours",
            "features": ["pages", "styles", "images"]
        },
        "wordpress_to_nextjs": {
            "name": "WordPress → Next.js",
            "source": "wordpress",
            "target": "nextjs",
            "complexity": "medium",
            "estimated_time": "2-4 hours",
            "features": ["posts", "pages", "media", "themes"]
        },
        "squarespace_to_react": {
            "name": "Squarespace → React",
            "source": "squarespace",
            "target": "react",
            "complexity": "medium",
            "estimated_time": "3-5 hours",
            "features": ["pages", "styles", "images"]
        }
    }
    
    # Liquid to JSX conversion patterns
    LIQUID_TO_JSX = [
        # Variables
        (r'\{\{\s*(\w+)\s*\}\}', r'{{\1}}'),
        (r'\{\{\s*(\w+)\.(\w+)\s*\}\}', r'{{\1.\2}}'),
        
        # If statements
        (r'\{%\s*if\s+(.+?)\s*%\}', r'{/* if \1 */}'),
        (r'\{%\s*endif\s*%\}', r'{/* endif */}'),
        (r'\{%\s*else\s*%\}', r'{/* else */}'),
        
        # For loops
        (r'\{%\s*for\s+(\w+)\s+in\s+(\w+)\s*%\}', r'{\2.map((\1) => ('),
        (r'\{%\s*endfor\s*%\}', r'))}'),
        
        # Include/render
        (r'\{%\s*include\s+[\'"](.+?)[\'"]\s*%\}', r'<\1 />'),
        (r'\{%\s*render\s+[\'"](.+?)[\'"]\s*%\}', r'<\1 />'),
        
        # Section
        (r'\{%\s*section\s+[\'"](.+?)[\'"]\s*%\}', r'<\1Section />'),
        
        # Filters
        (r'\|\s*money', ''),
        (r'\|\s*date:\s*[\'"](.+?)[\'"]', ''),
        (r'\|\s*img_url:\s*[\'"](.+?)[\'"]', ''),
        
        # Asset URLs
        (r'\{\{\s*[\'"](.+?)[\'"] \| asset_url\s*\}\}', r'/assets/\1'),
        
        # Links
        (r'href="\{\{\s*(\w+)\.url\s*\}\}"', r'href={{\1.url}}'),
    ]
    
    def __init__(self):
        self.db_path = "/home/appdev/claudebuild/backend/database.db"
        self.workspace_base = "/home/appdev/workspaces"
        self._init_db()
    
    def _init_db(self):
        """Initialize migration tables"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS migrations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                project_id INTEGER,
                source_platform TEXT NOT NULL,
                target_platform TEXT NOT NULL,
                status TEXT DEFAULT 'pending',
                source_path TEXT,
                target_path TEXT,
                config TEXT,
                progress INTEGER DEFAULT 0,
                current_step TEXT,
                steps_completed TEXT,
                error_message TEXT,
                started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                completed_at TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS migration_products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                migration_id INTEGER NOT NULL,
                source_id TEXT,
                title TEXT,
                description TEXT,
                price REAL,
                images TEXT,
                variants TEXT,
                migrated BOOLEAN DEFAULT FALSE,
                FOREIGN KEY (migration_id) REFERENCES migrations(id)
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def get_available_migrations(self) -> List[Dict]:
        """Get all available migration paths"""
        return [
            {
                "id": k,
                **v
            }
            for k, v in self.MIGRATIONS.items()
        ]
    
    def analyze_source(self, user_id: int, source_path: str, platform: str) -> Dict:
        """Analyze source project to plan migration"""
        analysis = {
            "platform": platform,
            "files": [],
            "pages": [],
            "components": [],
            "products": [],
            "styles": [],
            "assets": [],
            "complexity_score": 0,
            "migration_ready": True,
            "issues": [],
            "recommendations": []
        }
        
        if not os.path.exists(source_path):
            return {"error": "Source path not found"}
        
        # Analyze based on platform
        if platform == "shopify":
            analysis = self._analyze_shopify(source_path, analysis)
        elif platform == "wix":
            analysis = self._analyze_wix(source_path, analysis)
        elif platform == "wordpress":
            analysis = self._analyze_wordpress(source_path, analysis)
        else:
            analysis = self._analyze_generic(source_path, analysis)
        
        # Calculate complexity
        total_files = len(analysis['files'])
        total_pages = len(analysis['pages'])
        total_products = len(analysis['products'])
        
        analysis['complexity_score'] = min(100, (total_files * 2) + (total_pages * 5) + (total_products * 1))
        
        # Add recommendations
        if total_products > 100:
            analysis['recommendations'].append({
                "type": "warning",
                "message": f"You have {total_products} products. Consider using a headless CMS for product management."
            })
        
        if total_pages > 20:
            analysis['recommendations'].append({
                "type": "info",
                "message": "Consider implementing dynamic routing for better scalability."
            })
        
        return analysis
    
    def _analyze_shopify(self, source_path: str, analysis: Dict) -> Dict:
        """Analyze Shopify theme structure"""
        
        # Shopify theme structure
        theme_dirs = ['assets', 'config', 'layout', 'locales', 'sections', 'snippets', 'templates']
        
        for theme_dir in theme_dirs:
            dir_path = os.path.join(source_path, theme_dir)
            if os.path.exists(dir_path):
                for root, _, files in os.walk(dir_path):
                    for f in files:
                        filepath = os.path.join(root, f)
                        rel_path = os.path.relpath(filepath, source_path)
                        
                        analysis['files'].append(rel_path)
                        
                        if f.endswith('.liquid'):
                            if 'templates' in rel_path:
                                analysis['pages'].append({
                                    "name": f.replace('.liquid', ''),
                                    "path": rel_path,
                                    "type": "template"
                                })
                            elif 'sections' in rel_path:
                                analysis['components'].append({
                                    "name": f.replace('.liquid', ''),
                                    "path": rel_path,
                                    "type": "section"
                                })
                            elif 'snippets' in rel_path:
                                analysis['components'].append({
                                    "name": f.replace('.liquid', ''),
                                    "path": rel_path,
                                    "type": "snippet"
                                })
                        
                        if f.endswith(('.css', '.scss')):
                            analysis['styles'].append(rel_path)
                        
                        if f.endswith(('.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp')):
                            analysis['assets'].append(rel_path)
        
        # Check for config/settings_schema.json
        settings_path = os.path.join(source_path, 'config', 'settings_schema.json')
        if os.path.exists(settings_path):
            try:
                with open(settings_path) as f:
                    settings = json.load(f)
                    analysis['theme_settings'] = len(settings)
            except:
                pass
        
        return analysis
    
    def _analyze_wix(self, source_path: str, analysis: Dict) -> Dict:
        """Analyze Wix exported structure"""
        for root, _, files in os.walk(source_path):
            for f in files:
                filepath = os.path.join(root, f)
                rel_path = os.path.relpath(filepath, source_path)
                analysis['files'].append(rel_path)
                
                if f.endswith('.html'):
                    analysis['pages'].append({
                        "name": f.replace('.html', ''),
                        "path": rel_path,
                        "type": "page"
                    })
                elif f.endswith(('.css', '.scss')):
                    analysis['styles'].append(rel_path)
                elif f.endswith(('.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp')):
                    analysis['assets'].append(rel_path)
        
        return analysis
    
    def _analyze_wordpress(self, source_path: str, analysis: Dict) -> Dict:
        """Analyze WordPress export"""
        # Check for WordPress XML export
        for root, _, files in os.walk(source_path):
            for f in files:
                filepath = os.path.join(root, f)
                rel_path = os.path.relpath(filepath, source_path)
                analysis['files'].append(rel_path)
                
                if f.endswith('.xml'):
                    # Parse WordPress XML export
                    try:
                        import xml.etree.ElementTree as ET
                        tree = ET.parse(filepath)
                        root_elem = tree.getroot()
                        
                        # Find posts and pages
                        for item in root_elem.findall('.//item'):
                            post_type = item.find('{http://wordpress.org/export/1.2/}post_type')
                            title = item.find('title')
                            
                            if post_type is not None and title is not None:
                                if post_type.text == 'page':
                                    analysis['pages'].append({
                                        "name": title.text,
                                        "type": "page"
                                    })
                                elif post_type.text == 'post':
                                    analysis['pages'].append({
                                        "name": title.text,
                                        "type": "post"
                                    })
                    except:
                        pass
                
                if f.endswith('.php'):
                    if 'theme' in rel_path.lower():
                        analysis['components'].append({
                            "name": f.replace('.php', ''),
                            "path": rel_path,
                            "type": "template"
                        })
        
        return analysis
    
    def _analyze_generic(self, source_path: str, analysis: Dict) -> Dict:
        """Generic analysis for unknown platforms"""
        for root, _, files in os.walk(source_path):
            for f in files:
                filepath = os.path.join(root, f)
                rel_path = os.path.relpath(filepath, source_path)
                analysis['files'].append(rel_path)
                
                if f.endswith(('.html', '.htm')):
                    analysis['pages'].append({"name": f, "path": rel_path, "type": "html"})
                elif f.endswith(('.css', '.scss', '.less')):
                    analysis['styles'].append(rel_path)
                elif f.endswith(('.js', '.jsx', '.ts', '.tsx')):
                    analysis['components'].append({"name": f, "path": rel_path, "type": "script"})
        
        return analysis
    
    def start_migration(self, user_id: int, source_path: str, 
                       source_platform: str, target_platform: str,
                       options: Dict = None) -> Dict:
        """Start a migration process"""
        
        # Create migration record
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        target_path = f"{self.workspace_base}/user_{user_id}/migrations/migration_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        os.makedirs(target_path, exist_ok=True)
        
        cursor.execute('''
            INSERT INTO migrations 
            (user_id, source_platform, target_platform, status, source_path, target_path, config)
            VALUES (?, ?, ?, 'analyzing', ?, ?, ?)
        ''', (user_id, source_platform, target_platform, source_path, target_path, json.dumps(options or {})))
        
        migration_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        # Start migration process (in production, this would be async)
        result = self._execute_migration(migration_id, user_id, source_path, 
                                         target_path, source_platform, target_platform, options)
        
        return {
            "success": True,
            "migration_id": migration_id,
            "target_path": target_path,
            **result
        }
    
    def _execute_migration(self, migration_id: int, user_id: int,
                          source_path: str, target_path: str,
                          source_platform: str, target_platform: str,
                          options: Dict = None) -> Dict:
        """Execute the migration"""
        
        steps = []
        
        # Step 1: Analyze source
        self._update_migration_step(migration_id, "Analyzing source project...", 10)
        analysis = self.analyze_source(user_id, source_path, source_platform)
        steps.append({"step": "analyze", "status": "complete"})
        
        # Step 2: Create project structure
        self._update_migration_step(migration_id, "Creating project structure...", 20)
        self._create_target_structure(target_path, target_platform)
        steps.append({"step": "structure", "status": "complete"})
        
        # Step 3: Convert templates/pages
        self._update_migration_step(migration_id, "Converting templates...", 40)
        converted = self._convert_templates(source_path, target_path, source_platform, target_platform, analysis)
        steps.append({"step": "templates", "status": "complete", "converted": converted})
        
        # Step 4: Copy and optimize assets
        self._update_migration_step(migration_id, "Processing assets...", 60)
        assets = self._process_assets(source_path, target_path, analysis)
        steps.append({"step": "assets", "status": "complete", "processed": assets})
        
        # Step 5: Convert styles
        self._update_migration_step(migration_id, "Converting styles...", 70)
        styles = self._convert_styles(source_path, target_path, source_platform, target_platform)
        steps.append({"step": "styles", "status": "complete"})
        
        # Step 6: Generate config files
        self._update_migration_step(migration_id, "Generating configuration...", 80)
        self._generate_config(target_path, target_platform, analysis)
        steps.append({"step": "config", "status": "complete"})
        
        # Step 7: Create README with instructions
        self._update_migration_step(migration_id, "Generating documentation...", 90)
        self._generate_readme(target_path, source_platform, target_platform, analysis)
        steps.append({"step": "readme", "status": "complete"})
        
        # Complete
        self._update_migration_complete(migration_id)
        
        return {
            "steps": steps,
            "analysis": analysis,
            "files_converted": converted,
            "assets_processed": assets
        }
    
    def _create_target_structure(self, target_path: str, target_platform: str):
        """Create target project structure"""
        
        if target_platform in ['react', 'nextjs']:
            dirs = ['src', 'src/components', 'src/pages', 'src/styles', 
                   'src/lib', 'src/hooks', 'public', 'public/images']
        elif target_platform == 'static':
            dirs = ['src', 'src/pages', 'src/styles', 'public', 'public/images']
        else:
            dirs = ['src', 'public']
        
        for d in dirs:
            os.makedirs(os.path.join(target_path, d), exist_ok=True)
    
    def _convert_templates(self, source_path: str, target_path: str,
                          source_platform: str, target_platform: str,
                          analysis: Dict) -> int:
        """Convert templates from source to target format"""
        converted = 0
        
        if source_platform == 'shopify' and target_platform in ['react', 'nextjs']:
            converted = self._convert_liquid_to_jsx(source_path, target_path, analysis)
        elif source_platform == 'wix':
            converted = self._convert_wix_to_react(source_path, target_path, analysis)
        elif source_platform == 'wordpress':
            converted = self._convert_wordpress_to_nextjs(source_path, target_path, analysis)
        
        return converted
    
    def _convert_liquid_to_jsx(self, source_path: str, target_path: str, analysis: Dict) -> int:
        """Convert Shopify Liquid templates to React JSX"""
        converted = 0
        
        # Convert sections to components
        for component in analysis.get('components', []):
            if component['type'] == 'section':
                source_file = os.path.join(source_path, component['path'])
                if os.path.exists(source_file):
                    with open(source_file, 'r') as f:
                        content = f.read()
                    
                    jsx_content = self._liquid_to_jsx(content, component['name'])
                    
                    # Save as React component
                    component_name = self._to_pascal_case(component['name'])
                    target_file = os.path.join(target_path, 'src', 'components', f"{component_name}.jsx")
                    
                    with open(target_file, 'w') as f:
                        f.write(jsx_content)
                    
                    converted += 1
        
        # Convert templates to pages
        for page in analysis.get('pages', []):
            source_file = os.path.join(source_path, page['path'])
            if os.path.exists(source_file):
                with open(source_file, 'r') as f:
                    content = f.read()
                
                jsx_content = self._liquid_to_jsx(content, page['name'], is_page=True)
                
                # Save as page
                page_name = page['name'].replace('.liquid', '')
                target_file = os.path.join(target_path, 'src', 'pages', f"{page_name}.jsx")
                
                with open(target_file, 'w') as f:
                    f.write(jsx_content)
                
                converted += 1
        
        return converted
    
    def _liquid_to_jsx(self, content: str, name: str, is_page: bool = False) -> str:
        """Convert Liquid syntax to JSX"""
        
        # Apply conversion patterns
        for pattern, replacement in self.LIQUID_TO_JSX:
            content = re.sub(pattern, replacement, content)
        
        # Clean up remaining Liquid tags
        content = re.sub(r'\{%.*?%\}', '', content)
        
        # Wrap in React component
        component_name = self._to_pascal_case(name)
        
        jsx = f'''import React from 'react';

export default function {component_name}({{ data }}) {{
  return (
    <div className="{name.lower().replace('_', '-')}">
      {content}
    </div>
  );
}}
'''
        
        return jsx
    
    def _convert_wix_to_react(self, source_path: str, target_path: str, analysis: Dict) -> int:
        """Convert Wix HTML to React components"""
        converted = 0
        
        for page in analysis.get('pages', []):
            source_file = os.path.join(source_path, page['path'])
            if os.path.exists(source_file):
                with open(source_file, 'r') as f:
                    content = f.read()
                
                # Basic HTML to JSX conversion
                jsx_content = self._html_to_jsx(content, page['name'])
                
                page_name = self._to_pascal_case(page['name'].replace('.html', ''))
                target_file = os.path.join(target_path, 'src', 'pages', f"{page_name}.jsx")
                
                with open(target_file, 'w') as f:
                    f.write(jsx_content)
                
                converted += 1
        
        return converted
    
    def _convert_wordpress_to_nextjs(self, source_path: str, target_path: str, analysis: Dict) -> int:
        """Convert WordPress content to Next.js"""
        converted = 0
        
        for page in analysis.get('pages', []):
            page_name = self._to_pascal_case(page['name'][:50])  # Truncate long names
            
            # Create MDX file for content
            target_file = os.path.join(target_path, 'src', 'pages', f"{page_name.lower()}.mdx")
            
            content = f'''---
title: "{page['name']}"
type: "{page.get('type', 'page')}"
---

# {page['name']}

Content migrated from WordPress.
'''
            
            with open(target_file, 'w') as f:
                f.write(content)
            
            converted += 1
        
        return converted
    
    def _html_to_jsx(self, content: str, name: str) -> str:
        """Convert HTML to JSX"""
        
        # Convert class to className
        content = re.sub(r'\bclass=', 'className=', content)
        
        # Convert for to htmlFor
        content = re.sub(r'\bfor=', 'htmlFor=', content)
        
        # Self-close void elements
        void_elements = ['br', 'hr', 'img', 'input', 'meta', 'link']
        for elem in void_elements:
            content = re.sub(f'<{elem}([^>]*)(?<!/)>', f'<{elem}\\1 />', content)
        
        # Convert style strings to objects (basic)
        content = re.sub(r'style="([^"]*)"', lambda m: f'style={{{self._style_to_object(m.group(1))}}}', content)
        
        component_name = self._to_pascal_case(name)
        
        jsx = f'''import React from 'react';

export default function {component_name}() {{
  return (
    <>
      {content}
    </>
  );
}}
'''
        return jsx
    
    def _style_to_object(self, style_str: str) -> str:
        """Convert CSS style string to JS object"""
        if not style_str:
            return '{}'
        
        styles = {}
        for part in style_str.split(';'):
            if ':' in part:
                key, value = part.split(':', 1)
                # Convert kebab-case to camelCase
                key = re.sub(r'-([a-z])', lambda m: m.group(1).upper(), key.strip())
                styles[key] = value.strip()
        
        return json.dumps(styles)
    
    def _process_assets(self, source_path: str, target_path: str, analysis: Dict) -> int:
        """Copy and optimize assets"""
        processed = 0
        
        for asset in analysis.get('assets', []):
            source_file = os.path.join(source_path, asset)
            if os.path.exists(source_file):
                # Determine target location
                filename = os.path.basename(asset)
                target_file = os.path.join(target_path, 'public', 'images', filename)
                
                os.makedirs(os.path.dirname(target_file), exist_ok=True)
                shutil.copy2(source_file, target_file)
                processed += 1
        
        return processed
    
    def _convert_styles(self, source_path: str, target_path: str,
                       source_platform: str, target_platform: str) -> int:
        """Convert styles"""
        converted = 0
        
        # Find CSS files
        for root, _, files in os.walk(source_path):
            for f in files:
                if f.endswith(('.css', '.scss')):
                    source_file = os.path.join(root, f)
                    target_file = os.path.join(target_path, 'src', 'styles', f)
                    
                    with open(source_file, 'r') as sf:
                        content = sf.read()
                    
                    # Basic CSS cleanup
                    # Remove Shopify-specific asset URLs
                    content = re.sub(r'url\([\'"]?\{\{.*?\}\}[\'"]?\)', 'url(/images/placeholder.png)', content)
                    
                    with open(target_file, 'w') as tf:
                        tf.write(content)
                    
                    converted += 1
        
        return converted
    
    def _generate_config(self, target_path: str, target_platform: str, analysis: Dict):
        """Generate configuration files"""
        
        if target_platform in ['react', 'nextjs']:
            # package.json
            package = {
                "name": "migrated-project",
                "version": "1.0.0",
                "scripts": {
                    "dev": "next dev" if target_platform == 'nextjs' else "vite",
                    "build": "next build" if target_platform == 'nextjs' else "vite build",
                    "start": "next start" if target_platform == 'nextjs' else "vite preview"
                },
                "dependencies": {
                    "react": "^18.2.0",
                    "react-dom": "^18.2.0"
                }
            }
            
            if target_platform == 'nextjs':
                package["dependencies"]["next"] = "^14.0.0"
            
            with open(os.path.join(target_path, 'package.json'), 'w') as f:
                json.dump(package, f, indent=2)
            
            # next.config.js or vite.config.js
            if target_platform == 'nextjs':
                config = '''/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['cdn.shopify.com'],  // Add your image domains
  },
}

module.exports = nextConfig
'''
                with open(os.path.join(target_path, 'next.config.js'), 'w') as f:
                    f.write(config)
    
    def _generate_readme(self, target_path: str, source: str, target: str, analysis: Dict):
        """Generate README with migration instructions"""
        
        readme = f'''# Migrated Project

Migrated from **{source.title()}** to **{target.title()}** by GOAX.

## Migration Summary

- **Files converted:** {len(analysis.get('files', []))}
- **Pages:** {len(analysis.get('pages', []))}
- **Components:** {len(analysis.get('components', []))}
- **Assets:** {len(analysis.get('assets', []))}

## Getting Started

1. Install dependencies:
```bash
   npm install
```

2. Run development server:
```bash
   npm run dev
```

3. Build for production:
```bash
   npm run build
```

## Manual Steps Required

1. **Review converted components** - Some Liquid/platform-specific code may need manual adjustment
2. **Update image paths** - Verify all image references are correct
3. **Add environment variables** - Create `.env.local` with your API keys
4. **Set up data fetching** - Connect to your headless CMS or API
5. **Test thoroughly** - Check all pages and functionality

## Deployment

Deploy to any platform:
- Vercel (recommended for Next.js)
- Netlify
- AWS Amplify
- Cloudflare Pages

## Support

Need help? Contact GOAX support or use the AI Assistant in the platform.

---
Generated by GOAX Migration Assistant on {datetime.now().strftime("%Y-%m-%d %H:%M")}
'''
        
        with open(os.path.join(target_path, 'README.md'), 'w') as f:
            f.write(readme)
    
    def _update_migration_step(self, migration_id: int, step: str, progress: int):
        """Update migration progress"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE migrations 
            SET current_step = ?, progress = ?, status = 'running'
            WHERE id = ?
        ''', (step, progress, migration_id))
        conn.commit()
        conn.close()
    
    def _update_migration_complete(self, migration_id: int):
        """Mark migration as complete"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE migrations 
            SET status = 'completed', progress = 100, completed_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ''', (migration_id,))
        conn.commit()
        conn.close()
    
    def get_migration_status(self, user_id: int, migration_id: int) -> Dict:
        """Get migration status"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT * FROM migrations WHERE id = ? AND user_id = ?
        ''', (migration_id, user_id))
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            return {"error": "Migration not found"}
        
        columns = ['id', 'user_id', 'project_id', 'source_platform', 'target_platform',
                   'status', 'source_path', 'target_path', 'config', 'progress',
                   'current_step', 'steps_completed', 'error_message', 'started_at', 'completed_at']
        return dict(zip(columns, row))
    
    def list_migrations(self, user_id: int) -> List[Dict]:
        """List all migrations for a user"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT id, source_platform, target_platform, status, progress, started_at, completed_at
            FROM migrations WHERE user_id = ?
            ORDER BY started_at DESC
        ''', (user_id,))
        
        migrations = []
        for row in cursor.fetchall():
            migrations.append({
                "id": row[0],
                "source": row[1],
                "target": row[2],
                "status": row[3],
                "progress": row[4],
                "started_at": row[5],
                "completed_at": row[6]
            })
        
        conn.close()
        return migrations
    
    def _to_pascal_case(self, s: str) -> str:
        """Convert string to PascalCase"""
        s = re.sub(r'[^a-zA-Z0-9]', ' ', s)
        return ''.join(word.capitalize() for word in s.split())


# Singleton
migration_assistant = MigrationAssistant()
