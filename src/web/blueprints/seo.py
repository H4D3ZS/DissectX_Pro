from flask import Blueprint, make_response, request, redirect
from src.application.hub import hub

seo_bp = Blueprint('seo', __name__)

@seo_bp.route('/robots.txt')
def robots_txt():
    """
    Project SILENCER: Serves a strict robots.txt to block AI crawlers.
    """
    rules = [
        "User-agent: GPTBot",
        "Disallow: /",
        "",
        "User-agent: Google-Extended",
        "Disallow: /",
        "",
        "User-agent: ClaudeBot",
        "Disallow: /",
        "",
        "User-agent: CCBot",
        "Disallow: /",
        "",
        "User-agent: Amazonbot",
        "Disallow: /",
        "",
        "User-agent: Bytespider",
        "Disallow: /",
        "",
        "User-agent: PerplexityBot",
        "Disallow: /",
        "",
        # Optional: Allow Google Search but not AI
        "User-agent: Googlebot",
        "Allow: /",
        "",
        "User-agent: *",
        "Allow: /" 
    ]
    
    response = make_response("\n".join(rules))
    response.headers["Content-Type"] = "text/plain"
    return response

@seo_bp.route('/doorway/<path:keyword_slug>')
def serve_doorway(keyword_slug):
    """
    Project VENOM: Serves generated Doorway Pages with Cloaking.
    """
    # 1. Check Cloaking (MedusaGuard) to see if it's a bot
    # Note: MedusaGuard usually blocks BAD bots, but here we want to DETECT legitimate crawlers (Googlebot)
    # vs Humans.
    ua = request.headers.get('User-Agent', '').lower()
    is_crawler = any(x in ua for x in ['googlebot', 'bingbot', 'yandex', 'baidu'])
    
    # 2. Reconstruct keyword from slug
    keyword = keyword_slug.replace('-', ' ')
    lure = hub.phishing.get_mission_state().get('lure_url', '/phisher')
    
    # 3. Generate Venom Page
    # (In production, this would read from disk, but here we generate on fly)
    # Using a fresh VenomEngine instance or from hub if registered
    # creating temp instance for now
    from src.domain.propagation.venom import VenomEngine
    venom = VenomEngine()
    
    html = venom.generate_doorway_page(keyword, lure)
    return html

