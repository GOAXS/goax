"""
GOAX Marketing, SEO & GEO System
Helps Claude create websites that rank well and convert
"""

SEO_GUIDELINES = {
    "meta_tags": """
META TAGS (Required for every page):
- <title> - 50-60 characters, keyword-rich, unique per page
- <meta name="description"> - 150-160 characters, compelling, includes keywords
- <meta name="viewport" content="width=device-width, initial-scale=1">
- <meta charset="UTF-8">
- <link rel="canonical" href="..."> - prevent duplicate content

OPEN GRAPH (Social sharing):
- <meta property="og:title">
- <meta property="og:description">  
- <meta property="og:image"> - 1200x630px recommended
- <meta property="og:url">
- <meta property="og:type" content="website">

TWITTER CARDS:
- <meta name="twitter:card" content="summary_large_image">
- <meta name="twitter:title">
- <meta name="twitter:description">
- <meta name="twitter:image">
""",
    
    "semantic_html": """
SEMANTIC HTML (Critical for SEO):
- Use ONE <h1> per page (main topic)
- Use <h2>, <h3>, <h4> in proper hierarchy
- Use <article> for main content
- Use <section> for content sections
- Use <nav> for navigation
- Use <header> and <footer>
- Use <main> for primary content
- Use <aside> for sidebars
- Use <figure> and <figcaption> for images
- Use descriptive <alt> text on all images
""",
    
    "performance": """
PERFORMANCE (Google ranking factor):
- Lazy load images: loading="lazy"
- Use WebP format for images
- Minimize CSS/JS
- Use CDN for assets
- Add width/height to images (prevent layout shift)
- Defer non-critical JavaScript
- Preconnect to external domains
""",
    
    "structured_data": """
STRUCTURED DATA (Schema.org - CRITICAL FOR GEO):
Add JSON-LD in <script type="application/ld+json">

For Business:
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Company Name",
  "url": "https://example.com",
  "logo": "https://example.com/logo.png",
  "contactPoint": {"@type": "ContactPoint", "telephone": "+1-xxx", "contactType": "customer service"}
}

For Product:
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Product Name",
  "description": "...",
  "offers": {"@type": "Offer", "price": "99.99", "priceCurrency": "USD"}
}

For Article/Blog:
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "...",
  "author": {"@type": "Person", "name": "..."},
  "datePublished": "2024-01-01"
}

For FAQ (Great for GEO!):
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "...", "acceptedAnswer": {"@type": "Answer", "text": "..."}}
  ]
}
"""
}

GEO_GUIDELINES = """
GENERATIVE ENGINE OPTIMIZATION (GEO):
How to be featured in AI responses (ChatGPT, Perplexity, Claude, Google AI):

1. CLEAR, STRUCTURED CONTENT
   - Use bullet points and numbered lists
   - Break content into clear sections with headings
   - Answer questions directly (Who, What, When, Where, Why, How)
   - Include statistics and specific data

2. FAQ SECTIONS
   - Add FAQ schema markup
   - Answer common questions clearly
   - Use natural language questions as headings

3. AUTHORITATIVE CONTENT
   - Include author information
   - Add publication dates
   - Cite sources
   - Include expertise signals (certifications, experience)

4. STRUCTURED DATA
   - FAQPage schema (most important for GEO!)
   - HowTo schema for tutorials
   - Article schema for blog posts
   - Organization schema for company info

5. CONTENT FORMAT
   - Lead with key information (inverted pyramid)
   - Use summary boxes/TL;DR sections
   - Include definitions for technical terms
   - Create comparison tables

6. TECHNICAL
   - Fast page load
   - Mobile responsive
   - Clean, crawlable HTML
   - No JavaScript-only content (AI can't read it)
"""

MARKETING_ELEMENTS = {
    "hero_section": {
        "purpose": "First impression, value proposition",
        "elements": [
            "Compelling headline (benefit-focused)",
            "Subheadline (expand on value)",
            "Primary CTA button (action-oriented)",
            "Secondary CTA (lower commitment)",
            "Hero image or video",
            "Social proof (logos, stats)"
        ],
        "example": """
<section class="hero">
  <h1>Transform Your Business with AI</h1>
  <p>Automate 80% of repetitive tasks and focus on what matters</p>
  <div class="ctas">
    <a href="#" class="btn-primary">Start Free Trial</a>
    <a href="#" class="btn-secondary">Watch Demo</a>
  </div>
  <p class="social-proof">Trusted by 10,000+ companies</p>
</section>
"""
    },
    
    "features_section": {
        "purpose": "Show what you offer",
        "elements": [
            "Clear feature headline",
            "3-6 features with icons",
            "Benefit-focused descriptions",
            "Visual hierarchy"
        ]
    },
    
    "social_proof": {
        "purpose": "Build trust",
        "elements": [
            "Customer testimonials with photos",
            "Company logos",
            "Star ratings",
            "Case study snippets",
            "Statistics (users, savings, etc.)",
            "Trust badges (security, awards)"
        ]
    },
    
    "pricing_section": {
        "purpose": "Convert visitors",
        "elements": [
            "Clear pricing tiers",
            "Feature comparison",
            "Most popular highlight",
            "Money-back guarantee",
            "FAQ about pricing"
        ]
    },
    
    "cta_section": {
        "purpose": "Drive action",
        "elements": [
            "Strong value proposition",
            "Urgency (limited time)",
            "Risk reversal (guarantee)",
            "Clear button with action verb"
        ],
        "best_practices": [
            "Use action verbs: Get, Start, Try, Download, Join",
            "Create urgency: Limited, Today, Now",
            "Reduce risk: Free, No credit card, Cancel anytime",
            "Be specific: 'Get 14-day free trial' vs 'Sign up'"
        ]
    },
    
    "faq_section": {
        "purpose": "Answer objections, boost SEO/GEO",
        "elements": [
            "Common questions",
            "Clear, concise answers",
            "Schema markup for FAQ",
            "Accordion UI for space"
        ],
        "seo_note": "FAQ sections with schema markup are CRITICAL for appearing in AI search results!"
    }
}

CONVERSION_TIPS = """
CONVERSION OPTIMIZATION:

1. ABOVE THE FOLD
   - Value proposition visible immediately
   - Primary CTA visible without scrolling
   - No distractions

2. CTA BUTTONS
   - Use contrasting colors
   - Action-oriented text ("Get Started" not "Submit")
   - Adequate size and padding
   - Whitespace around buttons

3. FORMS
   - Minimize fields (name + email is enough)
   - Inline validation
   - Clear error messages
   - Progress indicators for multi-step

4. TRUST SIGNALS
   - Testimonials near CTAs
   - Security badges near forms
   - Money-back guarantees
   - Social proof (user counts, logos)

5. MOBILE
   - Touch-friendly buttons (min 44px)
   - Thumb-reachable CTAs
   - Simple forms
   - Click-to-call for phone numbers
"""

PAGE_TYPES = {
    "landing_page": {
        "name": "Landing Page",
        "purpose": "Convert visitors to leads/customers",
        "sections": ["Hero", "Problem", "Solution", "Features", "Social Proof", "Pricing", "FAQ", "CTA"],
        "seo_focus": "Single keyword/topic focus, conversion-optimized"
    },
    "homepage": {
        "name": "Homepage",
        "purpose": "Introduce brand, navigate to key areas",
        "sections": ["Hero", "Value Props", "Features/Services", "Social Proof", "CTA", "Footer"],
        "seo_focus": "Brand name, core keywords, navigation"
    },
    "product_page": {
        "name": "Product Page",
        "purpose": "Sell a specific product",
        "sections": ["Product Images", "Title/Price", "Description", "Features", "Reviews", "Related Products"],
        "seo_focus": "Product name, category, specs, reviews schema"
    },
    "blog_post": {
        "name": "Blog Post",
        "purpose": "Educate, attract organic traffic",
        "sections": ["Title", "Featured Image", "Content", "Author", "Related Posts", "CTA"],
        "seo_focus": "Long-tail keywords, FAQ schema, article schema"
    },
    "about_page": {
        "name": "About Page",
        "purpose": "Build trust, tell story",
        "sections": ["Mission", "Story", "Team", "Values", "Timeline", "CTA"],
        "seo_focus": "Company name, founders, organization schema"
    },
    "contact_page": {
        "name": "Contact Page",
        "purpose": "Enable communication",
        "sections": ["Contact Form", "Map", "Address", "Phone", "Hours", "FAQ"],
        "seo_focus": "Local SEO, LocalBusiness schema, NAP (Name, Address, Phone)"
    },
    "services_page": {
        "name": "Services Page",
        "purpose": "Explain offerings",
        "sections": ["Overview", "Service List", "Process", "Pricing", "FAQ", "CTA"],
        "seo_focus": "Service keywords, FAQ schema, process schema"
    }
}

def get_seo_prompt(page_type: str = "landing_page") -> str:
    """Get SEO optimization prompt"""
    page = PAGE_TYPES.get(page_type, PAGE_TYPES["landing_page"])
    
    return f"""
SEO & MARKETING OPTIMIZATION:

PAGE TYPE: {page['name']}
PURPOSE: {page['purpose']}
RECOMMENDED SECTIONS: {', '.join(page['sections'])}
SEO FOCUS: {page['seo_focus']}

{SEO_GUIDELINES['meta_tags']}

{SEO_GUIDELINES['semantic_html']}

{SEO_GUIDELINES['structured_data']}

{GEO_GUIDELINES}

{CONVERSION_TIPS}

REMEMBER:
- Include proper <title> and <meta description>
- Use semantic HTML (h1, h2, article, section)
- Add FAQ section with schema markup
- Include social proof elements
- Use action-oriented CTAs
- Make it mobile-responsive
"""

def detect_page_type(message: str) -> str:
    """Detect what type of page user wants"""
    message_lower = message.lower()
    
    if any(w in message_lower for w in ['landing page', 'conversion', 'lead']):
        return "landing_page"
    if any(w in message_lower for w in ['blog', 'article', 'post']):
        return "blog_post"
    if any(w in message_lower for w in ['product page', 'sell', 'ecommerce']):
        return "product_page"
    if any(w in message_lower for w in ['about', 'team', 'story', 'who we are']):
        return "about_page"
    if any(w in message_lower for w in ['contact', 'get in touch', 'reach us']):
        return "contact_page"
    if any(w in message_lower for w in ['services', 'what we do', 'offerings']):
        return "services_page"
    if any(w in message_lower for w in ['home', 'main page', 'homepage']):
        return "homepage"
    
    return "landing_page"

def get_marketing_checklist() -> dict:
    """Get marketing checklist for websites"""
    return {
        "seo_checklist": [
            "✓ Unique <title> tag (50-60 chars)",
            "✓ Meta description (150-160 chars)",
            "✓ One H1 tag per page",
            "✓ Proper heading hierarchy (H1→H2→H3)",
            "✓ Alt text on all images",
            "✓ Semantic HTML structure",
            "✓ Mobile responsive",
            "✓ Fast load time",
            "✓ Schema.org structured data",
            "✓ Canonical URL"
        ],
        "geo_checklist": [
            "✓ FAQ section with schema markup",
            "✓ Clear, structured content",
            "✓ Questions answered directly",
            "✓ Statistics and specific data",
            "✓ Author information",
            "✓ Publication dates",
            "✓ Summary/TL;DR sections"
        ],
        "conversion_checklist": [
            "✓ Clear value proposition above fold",
            "✓ Primary CTA visible immediately",
            "✓ Social proof (testimonials/logos)",
            "✓ Trust badges near forms",
            "✓ Action-oriented button text",
            "✓ Minimal form fields",
            "✓ Mobile-friendly CTAs"
        ]
    }

def list_page_types() -> list:
    """List all page types"""
    return [{"id": k, "name": v["name"], "purpose": v["purpose"]} 
            for k, v in PAGE_TYPES.items()]

# ============ SOCIAL MEDIA ============

SOCIAL_PLATFORMS = {
    "facebook": {
        "name": "Facebook",
        "icon": "Facebook",
        "color": "#1877F2",
        "tailwind": "bg-[#1877F2] hover:bg-[#166FE5]",
        "share_url": "https://www.facebook.com/sharer/sharer.php?u={url}",
        "image_size": "1200x630px"
    },
    "twitter": {
        "name": "Twitter/X",
        "icon": "Twitter",
        "color": "#000000",
        "tailwind": "bg-black hover:bg-gray-800",
        "share_url": "https://twitter.com/intent/tweet?url={url}&text={title}",
        "image_size": "1200x675px"
    },
    "linkedin": {
        "name": "LinkedIn",
        "icon": "Linkedin",
        "color": "#0A66C2",
        "tailwind": "bg-[#0A66C2] hover:bg-[#004182]",
        "share_url": "https://www.linkedin.com/sharing/share-offsite/?url={url}",
        "image_size": "1200x627px"
    },
    "instagram": {
        "name": "Instagram",
        "icon": "Instagram",
        "color": "#E4405F",
        "tailwind": "bg-gradient-to-r from-[#833AB4] via-[#E4405F] to-[#FCAF45]",
        "share_url": None,  # No direct share URL
        "image_size": "1080x1080px (square), 1080x1920px (story)"
    },
    "youtube": {
        "name": "YouTube",
        "icon": "Youtube",
        "color": "#FF0000",
        "tailwind": "bg-[#FF0000] hover:bg-[#CC0000]",
        "embed": '<iframe src="https://www.youtube.com/embed/{video_id}" allowfullscreen></iframe>'
    },
    "tiktok": {
        "name": "TikTok",
        "icon": "Music",
        "color": "#000000",
        "tailwind": "bg-black hover:bg-gray-800",
        "share_url": None
    },
    "pinterest": {
        "name": "Pinterest",
        "icon": "Image",
        "color": "#E60023",
        "tailwind": "bg-[#E60023] hover:bg-[#AD081B]",
        "share_url": "https://pinterest.com/pin/create/button/?url={url}&media={image}&description={title}",
        "image_size": "1000x1500px (2:3 ratio)"
    },
    "whatsapp": {
        "name": "WhatsApp",
        "icon": "MessageCircle",
        "color": "#25D366",
        "tailwind": "bg-[#25D366] hover:bg-[#128C7E]",
        "share_url": "https://wa.me/?text={title}%20{url}"
    },
    "telegram": {
        "name": "Telegram",
        "icon": "Send",
        "color": "#0088CC",
        "tailwind": "bg-[#0088CC] hover:bg-[#006699]",
        "share_url": "https://t.me/share/url?url={url}&text={title}"
    },
    "reddit": {
        "name": "Reddit",
        "icon": "MessageSquare",
        "color": "#FF4500",
        "tailwind": "bg-[#FF4500] hover:bg-[#CC3700]",
        "share_url": "https://reddit.com/submit?url={url}&title={title}"
    },
    "email": {
        "name": "Email",
        "icon": "Mail",
        "color": "#666666",
        "tailwind": "bg-gray-600 hover:bg-gray-700",
        "share_url": "mailto:?subject={title}&body={url}"
    }
}

SOCIAL_SHARE_COMPONENT = '''
<!-- Social Share Buttons -->
<div class="flex gap-2 items-center">
  <span class="text-sm text-gray-500">Share:</span>
  <a href="https://www.facebook.com/sharer/sharer.php?u={url}" target="_blank" 
     class="p-2 rounded-full bg-[#1877F2] text-white hover:opacity-80">
    <svg class="w-5 h-5"><!-- Facebook icon --></svg>
  </a>
  <a href="https://twitter.com/intent/tweet?url={url}&text={title}" target="_blank"
     class="p-2 rounded-full bg-black text-white hover:opacity-80">
    <svg class="w-5 h-5"><!-- Twitter icon --></svg>
  </a>
  <a href="https://www.linkedin.com/sharing/share-offsite/?url={url}" target="_blank"
     class="p-2 rounded-full bg-[#0A66C2] text-white hover:opacity-80">
    <svg class="w-5 h-5"><!-- LinkedIn icon --></svg>
  </a>
  <a href="https://wa.me/?text={title}%20{url}" target="_blank"
     class="p-2 rounded-full bg-[#25D366] text-white hover:opacity-80">
    <svg class="w-5 h-5"><!-- WhatsApp icon --></svg>
  </a>
</div>
'''

SOCIAL_FOLLOW_COMPONENT = '''
<!-- Social Follow Links -->
<div class="flex gap-4">
  <a href="{facebook_url}" class="text-gray-400 hover:text-[#1877F2]" aria-label="Facebook">
    <svg class="w-6 h-6"><!-- icon --></svg>
  </a>
  <a href="{twitter_url}" class="text-gray-400 hover:text-black" aria-label="Twitter">
    <svg class="w-6 h-6"><!-- icon --></svg>
  </a>
  <a href="{instagram_url}" class="text-gray-400 hover:text-[#E4405F]" aria-label="Instagram">
    <svg class="w-6 h-6"><!-- icon --></svg>
  </a>
  <a href="{linkedin_url}" class="text-gray-400 hover:text-[#0A66C2]" aria-label="LinkedIn">
    <svg class="w-6 h-6"><!-- icon --></svg>
  </a>
  <a href="{youtube_url}" class="text-gray-400 hover:text-[#FF0000]" aria-label="YouTube">
    <svg class="w-6 h-6"><!-- icon --></svg>
  </a>
</div>
'''

# ============ ACCESSIBILITY (WCAG) ============

ACCESSIBILITY_GUIDELINES = """
ACCESSIBILITY (WCAG 2.1 AA Compliance):

1. COLOR & CONTRAST
   - Minimum contrast ratio 4.5:1 for normal text
   - Minimum contrast ratio 3:1 for large text (18px+)
   - Don't rely on color alone to convey information
   - Test with colorblindness simulators

2. KEYBOARD NAVIGATION
   - All interactive elements focusable with Tab
   - Visible focus indicators (outline)
   - Skip to main content link
   - No keyboard traps
   - Logical tab order

3. SCREEN READERS
   - Proper heading hierarchy (h1 → h2 → h3)
   - Alt text on all images
   - ARIA labels on icons/buttons
   - aria-hidden on decorative elements
   - Announce dynamic content changes

4. FORMS
   - Labels associated with inputs (<label for="">)
   - Error messages linked with aria-describedby
   - Required fields marked clearly
   - Autocomplete attributes

5. MEDIA
   - Captions for videos
   - Transcripts for audio
   - Pause/stop controls for animations
   - No auto-playing audio

6. RESPONSIVE
   - 200% zoom without horizontal scroll
   - Touch targets minimum 44x44px
   - Readable without CSS

ARIA EXAMPLES:
<button aria-label="Close menu">×</button>
<img src="..." alt="Description of image">
<nav aria-label="Main navigation">
<div role="alert">Error message</div>
<a href="#main" class="sr-only">Skip to main content</a>
"""

# ============ ANALYTICS ============

ANALYTICS_SETUP = """
ANALYTICS INTEGRATION:

GOOGLE ANALYTICS 4 (GA4):
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>

EVENT TRACKING:
gtag('event', 'click', {
  'event_category': 'CTA',
  'event_label': 'Hero Sign Up Button'
});

CONVERSION TRACKING:
gtag('event', 'conversion', {
  'send_to': 'AW-XXXXXXXXXX/XXXXXXXXXX',
  'value': 1.0,
  'currency': 'USD'
});

FACEBOOK PIXEL:
<script>
!function(f,b,e,v,n,t,s){...}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', 'XXXXXXXXXX');
fbq('track', 'PageView');
</script>

HOTJAR (Heatmaps):
<script>
(function(h,o,t,j,a,r){...})(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
</script>
"""

# ============ LEGAL/COMPLIANCE ============

LEGAL_REQUIREMENTS = """
LEGAL REQUIREMENTS:

1. PRIVACY POLICY (Required)
   - What data you collect
   - How you use it
   - Third-party sharing
   - User rights (GDPR, CCPA)
   - Contact information

2. TERMS OF SERVICE
   - User responsibilities
   - Intellectual property
   - Limitations of liability
   - Termination conditions

3. COOKIE CONSENT (GDPR/CCPA)
   - Banner before setting non-essential cookies
   - Clear accept/reject options
   - Link to cookie policy
   - Remember user preference

COOKIE BANNER EXAMPLE:
<div id="cookie-banner" class="fixed bottom-0 inset-x-0 bg-gray-900 text-white p-4">
  <div class="container mx-auto flex flex-wrap items-center justify-between gap-4">
    <p class="text-sm">We use cookies to enhance your experience. 
      <a href="/privacy" class="underline">Learn more</a>
    </p>
    <div class="flex gap-2">
      <button onclick="rejectCookies()" class="px-4 py-2 border rounded">Reject</button>
      <button onclick="acceptCookies()" class="px-4 py-2 bg-white text-gray-900 rounded">Accept</button>
    </div>
  </div>
</div>

4. ACCESSIBILITY STATEMENT
   - Commitment to accessibility
   - WCAG conformance level
   - Known limitations
   - Contact for issues
"""

# ============ PERFORMANCE / CORE WEB VITALS ============

PERFORMANCE_GUIDELINES = """
CORE WEB VITALS (Google Ranking Factor):

1. LCP (Largest Contentful Paint) < 2.5s
   - Optimize hero images (WebP, proper sizing)
   - Preload critical assets
   - Use CDN
   - Minimize render-blocking CSS/JS

2. FID (First Input Delay) < 100ms
   - Minimize JavaScript execution
   - Break up long tasks
   - Use web workers for heavy computation
   - Defer non-critical JS

3. CLS (Cumulative Layout Shift) < 0.1
   - Set width/height on images and videos
   - Reserve space for ads/embeds
   - Avoid inserting content above existing content
   - Use transform for animations

OPTIMIZATION TECHNIQUES:
<!-- Preload critical assets -->
<link rel="preload" href="hero.webp" as="image">
<link rel="preload" href="font.woff2" as="font" crossorigin>

<!-- Lazy load images -->
<img src="image.webp" loading="lazy" width="800" height="600" alt="...">

<!-- Defer non-critical JS -->
<script src="analytics.js" defer></script>

<!-- Preconnect to external origins -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="dns-prefetch" href="https://www.google-analytics.com">

<!-- Critical CSS inline -->
<style>/* Critical above-fold styles */</style>

<!-- Async load non-critical CSS -->
<link rel="preload" href="styles.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
"""

# ============ INTEGRATIONS ============

COMMON_INTEGRATIONS = {
    "payments": {
        "stripe": {
            "name": "Stripe",
            "use_case": "Payment processing",
            "setup": "Include Stripe.js, create PaymentIntent on backend"
        },
        "paypal": {
            "name": "PayPal",
            "use_case": "Alternative payment method",
            "setup": "PayPal JS SDK, Smart Payment Buttons"
        }
    },
    "chat": {
        "intercom": {"name": "Intercom", "use_case": "Customer chat & support"},
        "crisp": {"name": "Crisp", "use_case": "Free live chat"},
        "tawk": {"name": "Tawk.to", "use_case": "Free live chat"},
        "zendesk": {"name": "Zendesk", "use_case": "Enterprise support"}
    },
    "email": {
        "mailchimp": {"name": "Mailchimp", "use_case": "Email marketing"},
        "convertkit": {"name": "ConvertKit", "use_case": "Creator email"},
        "sendgrid": {"name": "SendGrid", "use_case": "Transactional email"},
        "mailgun": {"name": "Mailgun", "use_case": "Email API"}
    },
    "forms": {
        "typeform": {"name": "Typeform", "use_case": "Interactive forms"},
        "jotform": {"name": "JotForm", "use_case": "Form builder"},
        "google_forms": {"name": "Google Forms", "use_case": "Free forms"}
    },
    "scheduling": {
        "calendly": {"name": "Calendly", "use_case": "Appointment scheduling"},
        "cal": {"name": "Cal.com", "use_case": "Open source scheduling"}
    },
    "maps": {
        "google_maps": {"name": "Google Maps", "use_case": "Location & directions"},
        "mapbox": {"name": "Mapbox", "use_case": "Custom maps"}
    }
}

# ============ NEWSLETTER SIGNUP ============

NEWSLETTER_COMPONENT = '''
<!-- Newsletter Signup -->
<section class="bg-gray-100 py-16">
  <div class="container mx-auto px-4 text-center">
    <h2 class="text-2xl font-bold mb-2">Stay Updated</h2>
    <p class="text-gray-600 mb-6">Get the latest news and updates delivered to your inbox.</p>
    <form class="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
      <input 
        type="email" 
        placeholder="Enter your email" 
        required
        class="flex-1 px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
      <button 
        type="submit"
        class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
      >
        Subscribe
      </button>
    </form>
    <p class="text-xs text-gray-500 mt-3">No spam. Unsubscribe anytime.</p>
  </div>
</section>
'''

# ============ UI PATTERNS ============

UI_PATTERNS = {
    "navigation": {
        "sticky_header": "Header stays at top on scroll",
        "hamburger_menu": "Mobile navigation pattern",
        "mega_menu": "Large dropdown with categories",
        "breadcrumbs": "Show page hierarchy"
    },
    "content": {
        "hero_section": "Large intro with CTA",
        "feature_grid": "3-4 column feature cards",
        "testimonial_carousel": "Rotating customer quotes",
        "pricing_table": "Compare plan features",
        "faq_accordion": "Expandable questions",
        "timeline": "Show process or history",
        "stats_counter": "Animated numbers",
        "comparison_table": "Feature comparison"
    },
    "engagement": {
        "exit_intent_popup": "Show offer when leaving",
        "notification_bar": "Announcements at top",
        "floating_cta": "Fixed button on scroll",
        "progress_indicator": "Show scroll progress",
        "back_to_top": "Return to top button"
    },
    "trust": {
        "logo_carousel": "Client/partner logos",
        "review_widget": "Star ratings display",
        "trust_badges": "Security/certification icons",
        "case_study_card": "Success story preview"
    }
}

# ============ COMPLETE WEBSITE CHECKLIST ============

WEBSITE_CHECKLIST = {
    "pre_launch": [
        "✓ All pages complete and linked",
        "✓ Contact forms working",
        "✓ Mobile responsive",
        "✓ Browser tested (Chrome, Firefox, Safari, Edge)",
        "✓ Links checked (no 404s)",
        "✓ Images optimized",
        "✓ Favicon added",
        "✓ 404 page created"
    ],
    "seo": [
        "✓ Title tags unique per page",
        "✓ Meta descriptions written",
        "✓ H1 tags on each page",
        "✓ Alt text on images",
        "✓ Schema markup added",
        "✓ Sitemap.xml created",
        "✓ Robots.txt configured",
        "✓ Canonical URLs set"
    ],
    "performance": [
        "✓ Images compressed (WebP)",
        "✓ CSS/JS minified",
        "✓ GZIP enabled",
        "✓ CDN configured",
        "✓ Lazy loading images",
        "✓ Core Web Vitals passing"
    ],
    "security": [
        "✓ HTTPS enabled",
        "✓ Forms protected (CSRF)",
        "✓ Input sanitization",
        "✓ Security headers set",
        "✓ Dependencies updated"
    ],
    "legal": [
        "✓ Privacy policy page",
        "✓ Terms of service page",
        "✓ Cookie consent banner",
        "✓ Copyright notice"
    ],
    "analytics": [
        "✓ Google Analytics installed",
        "✓ Goals/conversions configured",
        "✓ Search Console connected",
        "✓ Event tracking set up"
    ],
    "social": [
        "✓ Open Graph tags added",
        "✓ Twitter Cards configured",
        "✓ Social share buttons",
        "✓ Social links in footer"
    ]
}

def get_full_website_prompt() -> str:
    """Get comprehensive website building prompt"""
    return f"""
COMPREHENSIVE WEBSITE OPTIMIZATION:

{ACCESSIBILITY_GUIDELINES}

{PERFORMANCE_GUIDELINES}

{LEGAL_REQUIREMENTS}

SOCIAL MEDIA INTEGRATION:
- Add Open Graph meta tags for Facebook/LinkedIn sharing
- Add Twitter Card meta tags
- Include social share buttons on content
- Add social follow links in footer
- Use correct image sizes for each platform

{ANALYTICS_SETUP}

NEWSLETTER SIGNUP:
{NEWSLETTER_COMPONENT}

ESSENTIAL UI PATTERNS:
- Sticky header with scroll shadow
- Mobile hamburger menu
- Hero section with clear CTA
- Feature grid (3-4 columns)
- Testimonials with photos
- FAQ accordion with schema
- Footer with links, social, newsletter
- Back to top button
- Cookie consent banner

REMEMBER:
- Mobile-first responsive design
- Accessibility (WCAG 2.1 AA)
- Fast performance (Core Web Vitals)
- SEO optimized (meta tags, schema)
- GEO optimized (FAQ, structured content)
- Legal compliance (privacy, cookies)
- Analytics tracking
- Social sharing ready
"""

def get_social_platforms() -> dict:
    """Get all social platform info"""
    return SOCIAL_PLATFORMS

def get_website_checklist() -> dict:
    """Get complete website launch checklist"""
    return WEBSITE_CHECKLIST

def get_integrations() -> dict:
    """Get common integration options"""
    return COMMON_INTEGRATIONS
