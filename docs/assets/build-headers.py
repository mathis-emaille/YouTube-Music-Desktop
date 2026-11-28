"""Génère les en-têtes animés du README, un par langue.

Usage : python docs/assets/build-headers.py
Sorties : header.svg (anglais) et header.<lang>.svg à côté de ce script.
Pour changer l'animation ou un texte, modifier ce fichier puis relancer : ne pas éditer les SVG à la main.
Les titres et artistes affichés sont fictifs.
"""
from pathlib import Path
from xml.sax.saxutils import escape

OUT = Path(__file__).parent

STRINGS = {
    "en": dict(aria="YouTube Music Desktop: native Windows app with an always-on-top mini player",
               tag="Native YouTube Music app for Windows", sub="Mini player · Tray · Auto-update",
               mini="Mini player", up="Up next"),
    "fr": dict(aria="YouTube Music Desktop : application Windows native avec mini lecteur toujours visible",
               tag="L'app YouTube Music native pour Windows", sub="Mini lecteur · Zone de notification · Mises à jour auto",
               mini="Mini lecteur", up="À suivre"),
    "es": dict(aria="YouTube Music Desktop: aplicación nativa para Windows con minirreproductor siempre visible",
               tag="La app nativa de YouTube Music para Windows", sub="Minirreproductor · Bandeja · Actualización automática",
               mini="Minirreproductor", up="A continuación"),
    "de": dict(aria="YouTube Music Desktop: native Windows-App mit Mini-Player im Vordergrund",
               tag="Die native YouTube-Music-App für Windows", sub="Mini-Player · Infobereich · Automatische Updates",
               mini="Mini-Player", up="Als Nächstes"),
    "pt-BR": dict(aria="YouTube Music Desktop: app nativo para Windows com miniplayer sempre visível",
                  tag="O app nativo do YouTube Music para Windows", sub="Miniplayer · Bandeja · Atualização automática",
                  mini="Miniplayer", up="A seguir"),
    "zh-CN": dict(aria="YouTube Music Desktop：带置顶迷你播放器的 Windows 原生应用",
                  tag="适用于 Windows 的原生 YouTube Music 应用", sub="迷你播放器 · 系统托盘 · 自动更新",
                  mini="迷你播放器", up="接下来播放"),
}

TRACKS = [("Neon Harbor", "Lumen Drift", "#ff5f6d", "#ffc371"),
          ("Paper Satellites", "The Quiet Orbit", "#4776e6", "#8e54e9"),
          ("Velvet Tides", "Ocean Atlas", "#11998e", "#38ef7d")]

W, H = 1200, 420
CYCLE = 12  # secondes


def bars(x, y, n=22, w=6, gap=5, maxh=70):
    out = []
    for i in range(n):
        dur = 0.7 + (i * 37 % 11) / 10
        delay = (i * 53 % 17) / 20
        out.append(
            f'<rect class="eq" x="{x + i * (w + gap)}" y="{y - maxh}" width="{w}" height="{maxh}" rx="3" '
            f'style="animation-duration:{dur:.2f}s;animation-delay:-{delay:.2f}s"/>')
    return "".join(out)


def build(lang, s):
    covers = []
    for i, (title, artist, a, b) in enumerate(TRACKS):
        covers.append(f"""
      <g class="track t{i}">
        <rect x="0" y="0" width="150" height="150" rx="14" fill="url(#c{i})"/>
        <circle cx="108" cy="44" r="34" fill="#fff" fill-opacity=".22"/>
        <circle cx="38" cy="122" r="56" fill="#000" fill-opacity=".16"/>
        <text x="172" y="52" class="title">{escape(title)}</text>
        <text x="172" y="80" class="artist">{escape(artist)}</text>
      </g>""")
    grads = "".join(
        f'<linearGradient id="c{i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
        for i, (_, _, a, b) in enumerate(TRACKS))
    third = CYCLE / 3
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{escape(s['aria'])}">
  <title>{escape(s['aria'])}</title>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16121f"/><stop offset="1" stop-color="#0b0b10"/></linearGradient>
    <radialGradient id="glow1" cx=".18" cy=".1" r=".6"><stop offset="0" stop-color="#ff0033" stop-opacity=".35"/><stop offset="1" stop-color="#ff0033" stop-opacity="0"/></radialGradient>
    <radialGradient id="glow2" cx=".9" cy=".95" r=".55"><stop offset="0" stop-color="#7b2ff7" stop-opacity=".35"/><stop offset="1" stop-color="#7b2ff7" stop-opacity="0"/></radialGradient>
    <linearGradient id="eqg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff0033"/><stop offset="1" stop-color="#ff7a59"/></linearGradient>
    <linearGradient id="card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2230"/><stop offset="1" stop-color="#17151c"/></linearGradient>
    <clipPath id="clipCard"><rect x="0" y="0" width="470" height="250" rx="18"/></clipPath>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000" flood-opacity=".55"/></filter>
    {grads}
  </defs>
  <style>
    text {{ font-family: 'Segoe UI', Roboto, 'Noto Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif; fill: #fff; }}
    .brand {{ font-size: 46px; font-weight: 700; letter-spacing: -.5px; }}
    .tag {{ font-size: 22px; fill: #d9d6e0; }}
    .sub {{ font-size: 16px; fill: #9a95a8; }}
    .title {{ font-size: 24px; font-weight: 600; }}
    .artist {{ font-size: 17px; fill: #b9b4c4; }}
    .small {{ font-size: 13px; fill: #9a95a8; letter-spacing: .6px; text-transform: uppercase; }}
    .eq {{ fill: url(#eqg); transform-box: fill-box; transform-origin: 50% 100%; animation: eq ease-in-out infinite alternate; opacity: .9; }}
    @keyframes eq {{ 0% {{ transform: scaleY(.15); }} 100% {{ transform: scaleY(1); }} }}
    .track {{ opacity: 0; animation: track {CYCLE}s infinite; }}
    .t1 {{ animation-delay: {third:.2f}s; }} .t2 {{ animation-delay: {2 * third:.2f}s; }}
    @keyframes track {{ 0% {{ opacity: 0; transform: translateX(24px); }} 4% {{ opacity: 1; transform: none; }}
      30% {{ opacity: 1; transform: none; }} 34% {{ opacity: 0; transform: translateX(-24px); }} 100% {{ opacity: 0; }} }}
    .prog {{ transform-box: fill-box; transform-origin: 0 50%; animation: prog {third:.2f}s linear infinite; }}
    @keyframes prog {{ from {{ transform: scaleX(0); }} to {{ transform: scaleX(1); }} }}
    .float {{ animation: float 6s ease-in-out infinite; }}
    @keyframes float {{ 0%,100% {{ transform: translateY(0); }} 50% {{ transform: translateY(-8px); }} }}
    .ring {{ transform-box: fill-box; transform-origin: center; animation: pulse 2.4s ease-in-out infinite; }}
    @keyframes pulse {{ 0%,100% {{ transform: scale(1); opacity: .9; }} 50% {{ transform: scale(1.08); opacity: 1; }} }}
    .pip {{ animation: pip {CYCLE}s ease-in-out infinite; }}
    @keyframes pip {{ 0%,45% {{ transform: translate(0,0); }} 50%,95% {{ transform: translate(0,6px); }} 100% {{ transform: translate(0,0); }} }}
    @media (prefers-reduced-motion: reduce) {{ * {{ animation: none !important; }} .t0 {{ opacity: 1; }} }}
  </style>

  <rect width="{W}" height="{H}" fill="url(#bg)"/>
  <rect width="{W}" height="{H}" fill="url(#glow1)"/>
  <rect width="{W}" height="{H}" fill="url(#glow2)"/>

  <!-- Marque -->
  <g transform="translate(70 118)">
    <g class="ring"><circle cx="34" cy="34" r="34" fill="#ff0033"/>
      <circle cx="34" cy="34" r="19" fill="none" stroke="#fff" stroke-width="3.5"/>
      <path d="M28 25 L44 34 L28 43 Z" fill="#fff"/></g>
    <text x="88" y="48" class="brand">YouTube Music</text>
    <text x="0" y="118" class="tag">{escape(s['tag'])}</text>
    <text x="0" y="152" class="sub">{escape(s['sub'])}</text>
  </g>
  <g transform="translate(70 380)">{bars(0, 0, n=40, w=6, gap=5, maxh=60)}</g>

  <!-- Mini lecteur -->
  <g transform="translate(660 70)"><g class="float">
    <g filter="url(#shadow)">
      <rect x="0" y="0" width="470" height="250" rx="18" fill="url(#card)" stroke="#ffffff" stroke-opacity=".08"/>
    </g>
    <g clip-path="url(#clipCard)">
      <text x="24" y="34" class="small">{escape(s['mini'])}</text>
      <circle cx="436" cy="29" r="5" fill="#ff0033"/>
      <g transform="translate(24 52)">{''.join(covers)}</g>
      <!-- contrôles -->
      <g transform="translate(196 165)" fill="#fff">
        <path d="M0 0v20h3V0zM5 10l14 10V0z" opacity=".8"/>
        <circle cx="64" cy="10" r="20"/>
        <rect x="57" y="2" width="5" height="16" rx="1" fill="#17151c"/><rect x="66" y="2" width="5" height="16" rx="1" fill="#17151c"/>
        <path d="M110 0l14 10-14 10zM127 0v20h3V0z" opacity=".8"/>
        <path d="M170 3c-3 0-6 2-7 5-1-3-4-5-7-5-4 0-7 3-7 7 0 6 14 13 14 13s14-7 14-13c0-4-3-7-7-7z" fill="#ff4e45" transform="translate(4 -2) scale(.95)"/>
      </g>
      <!-- progression -->
      <rect x="24" y="222" width="422" height="4" rx="2" fill="#ffffff" fill-opacity=".14"/>
      <rect x="24" y="222" width="422" height="4" rx="2" fill="#ff0033" class="prog"/>
    </g>
    <!-- barre compacte -->
    <g transform="translate(70 276)"><g class="pip">
      <rect x="0" y="0" width="330" height="54" rx="14" fill="#1d1a23" stroke="#ffffff" stroke-opacity=".08" filter="url(#shadow)"/>
      <text x="18" y="24" class="small">{escape(s['up'])}</text>
      <text x="18" y="43" class="artist" style="font-size:15px;fill:#fff">Paper Satellites · The Quiet Orbit</text>
      <g transform="translate(286 27)">{''.join(f'<rect class="eq" x="{i*7}" y="-10" width="4" height="20" rx="2" style="animation-duration:{0.6+i*0.15:.2f}s"/>' for i in range(4))}</g>
    </g></g>
  </g></g>
</svg>
"""


for lang, s in STRINGS.items():
    name = "header.svg" if lang == "en" else f"header.{lang}.svg"
    (OUT / name).write_text(build(lang, s), encoding="utf-8")
    print("écrit", name)
