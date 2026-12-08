import json, sys
W='/home/claude/dammys-copy-kranekredit/website'
d=open('mark.d').read()
cards={
 'console':dict(lock='kranekredit-lockup-white.png', eyebrow='The lender console',
   h='Credit decisions,', t='explained.',
   sub='Statements, bureaus and real-world signals, with the evidence behind every score.',
   chips=['Bank statements','FirstCentral','CRC','CreditRegistry'], url='usekranekredit.onrender.com'),
 'kredit':dict(lock='kranekredit-lockup-white.png', eyebrow='Credit decisioning infrastructure',
   h='Credit that sees', t='the whole picture.',
   sub='Approve more good borrowers, with every decision explained.',
   chips=['Bank statements','FirstCentral','CRC','CreditRegistry'], url='usekranekredit-home.onrender.com'),
 'home':dict(lock='krane-lockup-white.png', eyebrow='Built from Africa, starting from Nigeria',
   h='Infrastructure for', t='upward mobility.',
   sub='Credit decisioning, electric vehicle finance and more, for Africa’s real economy.',
   chips=['kranekredit','kranefinance'], url='usekranekredit-home.onrender.com'),
 'finance':dict(lock='kranefinance-lockup-white.png', eyebrow='Electric vehicle finance',
   h='Own the vehicle', t='that moves you.',
   sub='Financed against what you earn every day. Swap, charge and service on one network.',
   chips=['Cars','Motorcycles','Tricycles','Scooters','Bicycles'], url='usekranekredit-home.onrender.com/finance'),
}
css=f'''
@font-face{{font-family:"Neulis Alt";src:url("file://{W}/fonts/NeulisAlt-Light.woff2");font-weight:300}}
@font-face{{font-family:"Neulis Alt";src:url("file://{W}/fonts/NeulisAlt-SemiBold.woff2");font-weight:600}}
@font-face{{font-family:"Nacelle";src:url("file://{W}/fonts/Nacelle-Regular.woff2");font-weight:400}}
@font-face{{font-family:"Nacelle";src:url("file://{W}/fonts/Nacelle-SemiBold.woff2");font-weight:600}}
*{{box-sizing:border-box;margin:0}}
html,body{{width:1200px;height:630px;overflow:hidden}}
body{{background:#5806C3;color:#fff;font-family:Nacelle,sans-serif;position:relative}}
.glow{{position:absolute;right:-220px;top:-200px;width:900px;height:900px;border-radius:50%;
  background:radial-gradient(circle,rgba(151,71,255,.55),rgba(151,71,255,0) 65%)}}
.mark{{position:absolute;right:-110px;bottom:-40px;height:560px}}
.mark path{{fill:#E1BF41}}
.c{{position:absolute;left:80px;top:72px;bottom:64px;width:740px;display:flex;flex-direction:column}}
.lock{{height:40px;width:auto;align-self:flex-start}}
.eb{{margin-top:auto;font-weight:600;font-size:20px;letter-spacing:.1em;text-transform:uppercase;color:#E1BF41}}
h1{{font-family:"Neulis Alt",sans-serif;font-weight:600;font-size:72px;line-height:78px;letter-spacing:-.02em;margin-top:18px}}
h1 .t{{font-weight:300;display:block}}
p{{font-size:25px;line-height:35px;color:rgba(255,255,255,.82);margin-top:22px;max-width:600px}}
.foot{{display:flex;align-items:center;gap:10px;margin-top:40px;flex-wrap:nowrap}}
.chip{{font-size:17px;font-weight:600;padding:7px 14px;border-radius:999px;border:1.5px solid rgba(255,255,255,.35);color:#fff;white-space:nowrap}}
.url{{position:absolute;right:80px;top:80px;font-size:19px;font-weight:600;color:rgba(255,255,255,.75);letter-spacing:.01em}}
'''
for k,c in cards.items():
    chips=''.join(f'<span class="chip">{x}</span>' for x in c['chips'])
    html=f'''<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>
<div class="glow"></div>
<svg class="mark" viewBox="513 483 1023 1081" xmlns="http://www.w3.org/2000/svg"><path d="{d}"/></svg>

<div class="c"><img class="lock" src="file://{W}/img/{c["lock"]}">
<div class="eb">{c["eyebrow"]}</div>
<h1>{c["h"]}<span class="t">{c["t"]}</span></h1>
<p>{c["sub"]}</p></div></body></html>'''
    open(f'{k}.html','w').write(html)
print('ok')
