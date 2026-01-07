"""
GOAX Design Style System
Helps Claude create appropriate designs based on industry/preference
"""

DESIGN_STYLES = {
    "professional": {
        "name": "Professional / Corporate",
        "description": "Clean, trustworthy, established business feel",
        "colors": "Navy blue, dark gray, white, subtle gold accents",
        "typography": "Sans-serif (Inter, Helvetica), large headings, readable body",
        "layout": "Lots of whitespace, grid-based, clear hierarchy",
        "elements": "Subtle shadows, thin borders, professional photos, minimal icons",
        "avoid": "Bright colors, playful fonts, emojis, rounded everything, gradients",
        "examples": "Law firms, consulting, finance, enterprise SaaS, B2B",
        "css_hints": """
            - Background: #ffffff, #f8fafc, #1e293b (dark sections)
            - Text: #0f172a (headings), #475569 (body)
            - Accent: #2563eb (blue), #0369a1 (darker blue)
            - Borders: #e2e8f0, 1px solid
            - Shadows: shadow-sm, shadow-md (subtle)
            - Rounded: rounded-md (not rounded-full)
            - Fonts: font-sans, tracking-tight for headings
        """
    },
    
    "startup": {
        "name": "Modern Startup / Tech",
        "description": "Bold, innovative, energetic but not childish",
        "colors": "Vibrant primary (purple, blue, orange), dark backgrounds, high contrast",
        "typography": "Bold headings, modern sans-serif, good contrast",
        "layout": "Hero sections, feature grids, testimonials, CTAs",
        "elements": "Gradients (subtle), glassmorphism, abstract shapes, screenshots",
        "avoid": "Cluttered layouts, too many colors, stock photos of handshakes",
        "examples": "SaaS products, tech startups, apps, developer tools",
        "css_hints": """
            - Background: #0f172a (dark), #7c3aed (purple), gradients
            - Text: #ffffff on dark, #1e293b on light
            - Accent: #8b5cf6, #06b6d4, #f97316
            - Use: bg-gradient-to-r, backdrop-blur
            - Shadows: shadow-xl, shadow-2xl
            - Rounded: rounded-xl, rounded-2xl
        """
    },
    
    "minimal": {
        "name": "Minimal / Elegant",
        "description": "Less is more, sophisticated, high-end feel",
        "colors": "Black, white, one accent color, lots of negative space",
        "typography": "Elegant serif or clean sans-serif, generous spacing",
        "layout": "Centered content, maximum whitespace, breathing room",
        "elements": "High-quality images, simple lines, no clutter",
        "avoid": "Multiple colors, busy backgrounds, too many elements, shadows",
        "examples": "Luxury brands, portfolios, architecture, fashion, galleries",
        "css_hints": """
            - Background: #ffffff, #000000
            - Text: #000000, #171717, #525252
            - Accent: One color only (e.g., #dc2626 red)
            - No shadows or very subtle
            - Borders: border-black, thin
            - Spacing: py-24, px-8, space-y-12 (generous)
            - Fonts: tracking-wide, uppercase for labels
        """
    },
    
    "friendly": {
        "name": "Friendly / Approachable",
        "description": "Warm, welcoming, easy to use, consumer-focused",
        "colors": "Warm colors (orange, yellow, teal), soft backgrounds",
        "typography": "Rounded fonts, friendly tone, readable",
        "layout": "Cards, illustrations, clear navigation",
        "elements": "Illustrations, icons, soft shadows, rounded corners",
        "avoid": "Cold colors, harsh contrasts, corporate stiffness",
        "examples": "Consumer apps, education, healthcare, community platforms",
        "css_hints": """
            - Background: #fffbeb, #f0fdfa, #fef2f2, #faf5ff
            - Text: #1e293b, #374151
            - Accent: #f59e0b, #14b8a6, #ec4899
            - Shadows: shadow-lg with colored tint
            - Rounded: rounded-2xl, rounded-full for avatars
            - Use illustrations over photos
        """
    },
    
    "creative": {
        "name": "Creative / Bold",
        "description": "Artistic, unique, memorable, breaks conventions",
        "colors": "Bold combinations, unexpected palettes, high contrast",
        "typography": "Mix of fonts, large display text, experimental",
        "layout": "Asymmetric, overlapping elements, scroll animations",
        "elements": "Custom graphics, animations, unique interactions",
        "avoid": "Safe/boring choices, template look, predictability",
        "examples": "Design agencies, artists, creative studios, events",
        "css_hints": """
            - Background: Bold colors, #000, patterns
            - Mix: Serif + sans-serif fonts
            - Use: transform, -rotate-3, skew
            - Overlapping: -mt-20, z-index layers
            - Text: text-6xl, text-8xl (huge)
            - Animations: hover effects, transitions
        """
    },
    
    "medical": {
        "name": "Medical / Healthcare",
        "description": "Trustworthy, clean, calming, accessible",
        "colors": "Blue, teal, green, white - calming and sterile",
        "typography": "Clean, highly readable, good contrast for accessibility",
        "layout": "Clear information hierarchy, easy navigation",
        "elements": "Medical imagery, icons, trust badges, testimonials",
        "avoid": "Dark themes, harsh colors, playful elements",
        "examples": "Hospitals, clinics, health apps, medical devices",
        "css_hints": """
            - Background: #ffffff, #f0fdfa, #ecfeff
            - Text: #0f172a, #115e59
            - Accent: #0d9488, #0284c7, #059669
            - Rounded: rounded-lg
            - Shadows: shadow-md
            - Icons: Lucide medical icons
        """
    },
    
    "ecommerce": {
        "name": "E-commerce / Retail",
        "description": "Product-focused, conversion-optimized, trustworthy",
        "colors": "Clean backgrounds, accent for CTAs, product-first",
        "typography": "Clear pricing, readable descriptions, strong CTAs",
        "layout": "Product grids, filters, cart, clear checkout path",
        "elements": "Product images, reviews, badges, urgency elements",
        "avoid": "Distracting backgrounds, hidden prices, poor navigation",
        "examples": "Online stores, marketplaces, product pages",
        "css_hints": """
            - Background: #ffffff, #f9fafb
            - CTA: #ea580c (orange), #dc2626 (red), #16a34a (green)
            - Grid: grid-cols-2 md:grid-cols-4
            - Cards: shadow-sm hover:shadow-lg transition
            - Badges: Sale, New, Limited
            - Stars: text-yellow-400 for ratings
        """
    },
    
    "dashboard": {
        "name": "Dashboard / Admin",
        "description": "Data-focused, functional, information-dense",
        "colors": "Dark or light theme, muted colors, accent for alerts",
        "typography": "Monospace for data, clear labels, small but readable",
        "layout": "Sidebar navigation, cards for metrics, tables, charts",
        "elements": "Charts, tables, status indicators, filters",
        "avoid": "Decorative elements, wasted space, poor data hierarchy",
        "examples": "Admin panels, analytics, CRM, management tools",
        "css_hints": """
            - Background: #0f172a (dark), #f1f5f9 (light)
            - Sidebar: #1e293b, w-64
            - Cards: bg-slate-800 or bg-white, rounded-xl
            - Status: green/yellow/red indicators
            - Data: font-mono, tabular-nums
            - Charts: Recharts or Chart.js
        """
    }
}

def get_style_guide(style_name: str) -> dict:
    """Get design guide for a style"""
    return DESIGN_STYLES.get(style_name.lower(), DESIGN_STYLES["professional"])

def get_style_prompt(style_name: str) -> str:
    """Get prompt addition for a style"""
    style = get_style_guide(style_name)
    return f"""
DESIGN STYLE: {style['name']}
- Look & Feel: {style['description']}
- Colors: {style['colors']}
- Typography: {style['typography']}
- Layout: {style['layout']}
- Elements: {style['elements']}
- AVOID: {style['avoid']}
- CSS Guidelines: {style['css_hints']}
"""

def detect_style_from_request(message: str) -> str:
    """Auto-detect appropriate style from user request"""
    message_lower = message.lower()
    
    # Industry keywords
    if any(w in message_lower for w in ['law', 'legal', 'attorney', 'finance', 'bank', 'consulting', 'enterprise', 'b2b', 'corporate']):
        return "professional"
    if any(w in message_lower for w in ['medical', 'health', 'doctor', 'clinic', 'hospital', 'patient', 'therapy']):
        return "medical"
    if any(w in message_lower for w in ['shop', 'store', 'ecommerce', 'product', 'cart', 'buy', 'sell', 'retail']):
        return "ecommerce"
    if any(w in message_lower for w in ['dashboard', 'admin', 'analytics', 'metrics', 'management', 'crm']):
        return "dashboard"
    if any(w in message_lower for w in ['startup', 'saas', 'app', 'tech', 'software', 'platform']):
        return "startup"
    if any(w in message_lower for w in ['portfolio', 'gallery', 'luxury', 'minimal', 'elegant', 'fashion', 'architecture']):
        return "minimal"
    if any(w in message_lower for w in ['creative', 'agency', 'design', 'art', 'studio', 'bold']):
        return "creative"
    if any(w in message_lower for w in ['kids', 'education', 'community', 'friendly', 'fun', 'family']):
        return "friendly"
    
    # Style keywords
    if any(w in message_lower for w in ['professional', 'serious', 'corporate', 'business']):
        return "professional"
    if any(w in message_lower for w in ['modern', 'clean', 'sleek']):
        return "startup"
    if any(w in message_lower for w in ['cute', 'playful', 'colorful']):
        return "friendly"
    
    # Default to professional if unclear
    return "professional"

def list_styles() -> list:
    """List all available styles"""
    return [{"id": k, "name": v["name"], "description": v["description"]} 
            for k, v in DESIGN_STYLES.items()]
