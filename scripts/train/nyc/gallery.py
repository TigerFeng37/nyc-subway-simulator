"""Write a local comparison gallery using the reference index and real model renders."""
from pathlib import Path
import re
from html import escape

ROOT = Path(__file__).resolve().parents[3]
ART = ROOT/'artifacts'
DOC = Path(__file__).with_name('README.md').read_text()
ROUTES = {'R211T':('G','799534'), 'R211A':('A','0062cf'), 'R211S':('SIR','08179c'),
          'R160':('E','0062cf'), 'R143':('L','7c858c'), 'R188':('7','9a38a1'),
          'R142A':('4','009952'), 'R142':('2','d82233'), 'R68':('D','eb6800'),
          'R62A':('6','009952'), 'R62':('3','d82233'),
          'R46':('N','f6bc26'), 'R68A':('B','eb6800'), 'R160A':('M','eb6800'),
          'R160B':('F','eb6800'), 'R179':('C','0062cf')}
INDEX = re.findall(r'^\| ([0-9–]+) \| (R\w+) \| (.*?) \| (.*?) \| \[Exterior\]\((.*?)\) · \[Interior\]\((.*?)\) \|$',DOC,re.M)
assert {row[1] for row in INDEX} == set(ROUTES)
CLOSEUPS = [
    (46,'R211T','accessible','Wheelchair bay and folding seats'),
    (47,'R160','vestibule','Doorway and overhead map'),
    (48,'R142','bulkhead','Route guide and tip-up seats'),
    (69,'R211A','perches','Leaning ledges beside L8 and R8'),
    (70,'R211S','ledge','Ledge and service cabinet'),
]
available = [shot for shot in CLOSEUPS if (ART/f'nyc-renders/{shot[1]}-{shot[2]}.png').is_file()]
html="""<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rolling stock · NYC Subway Sim</title>
<style>
*{box-sizing:border-box}
:root{--paper:#f6f5f1;--ink:#16181a;--quiet:#54575a;--rule:#c5c5c0;--gap:clamp(20px,4vw,72px)}
body{margin:0;background:var(--paper);font:16px/1.45 "Helvetica Neue",Helvetica,Arial,sans-serif;color:var(--ink)}
main,nav>div,footer{max-width:1800px;margin:auto;padding:0 var(--gap)}
header{background:var(--ink);color:white}
header>div{max-width:1800px;margin:auto;padding:22px var(--gap);display:flex;align-items:center;justify-content:space-between;gap:1em}
header strong{letter-spacing:-.04em;font-size:1.37rem}
header small{color:#c5c8cc;font-size:.86em;text-align:right}
a{color:inherit;text-decoration-thickness:1px;text-underline-offset:4px}
a:hover{color:#1356ae}
nav{position:sticky;top:0;background:var(--ink);color:white;z-index:1}
nav>div{display:flex;justify-content:space-between;gap:25px;overflow:auto;scrollbar-width:thin}
nav a{border-top:3px solid transparent;display:block;text-decoration:none;font-weight:600;padding:11px 0}
nav a:hover,nav a:focus-visible,nav a.on{border-color:#ffc747;color:#ffc747}
.cover{background:#101010}
.cover img{display:block;width:100%;max-width:1800px;margin:auto}
.intro{display:flex;justify-content:space-between;align-items:end;gap:27px;padding:34px 0 40px}
h1,h2,p,figure{margin:0}
h1{letter-spacing:-.056em;font-size:clamp(2.4rem,5.6vw,5.5rem);line-height:1}
.intro p{max-width:35em;color:var(--quiet);font-size:1rem}
section{border-top:4px solid var(--ink);padding:24px 0 66px;scroll-margin-top:47px}
section:target{border-color:var(--line)}
h2{font-size:clamp(2.35rem,4vw,4.5rem);letter-spacing:-.055em;line-height:1;display:flex;align-items:center;gap:.23em}
#R46 h2 b{color:#151619}
#R211S h2 b{font-size:.36em;width:2.56em;line-height:2.56em}
h2 b{background:var(--line);width:1.44em;line-height:1.44em;font-size:.64em;border-radius:50%;color:white;letter-spacing:-.03em;text-align:center}
.title{display:flex;justify-content:space-between;align-items:center;gap:10px}
.title span{color:var(--quiet);font-size:.94rem;white-space:nowrap;font-variant-numeric:tabular-nums}
section p{font-size:1.08rem;margin:12px 0 22px}
.pair,.details,.closeups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.closeups{grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));margin:14px 0 34px}
.closeups img{aspect-ratio:1.65;object-fit:contain}
.closeups span{color:var(--quiet);font-weight:400;white-space:nowrap}
.closeups strong{display:block;color:var(--quiet);font-size:.92em}
.subhead{font-size:1.4rem;letter-spacing:-.03em}
figure img{display:block;width:100%;height:auto;background:#e5e6e5;cursor:zoom-in}
figure>a{display:block;background:#111}
.pair img{aspect-ratio:1.68;object-fit:contain;background:#101112}
figcaption{display:flex;justify-content:space-between;padding:9px 0;gap:7px;font-weight:bold}
figcaption a{font-weight:400;color:var(--quiet)}
details{margin-top:12px;border-block:1px solid var(--rule)}
summary{cursor:pointer;padding:13px 0;font-weight:600}
.details{grid-template-columns:repeat(3,1fr);padding:5px 0 14px;font-size:.94em}
.details img{aspect-ratio:16/9;object-fit:contain;background:#131414}
footer{border-top:1px solid var(--rule);padding-block:24px 54px;color:var(--quiet);display:flex;justify-content:space-between;gap:2em}
footer p{max-width:52em}
dialog{margin:auto;background:#131415;color:white;border:none;padding:0;max-height:98vh;max-width:96vw}
dialog::backdrop{background:#000b}
dialog img{display:block;max-height:78vh;max-width:96vw;margin:auto}
dialog div{display:flex;align-items:center;padding:10px 15px;gap:8px}
dialog strong{margin-right:auto}
button{border:1px solid #888;color:white;background:none;border-radius:4px;padding:6px 15px;cursor:pointer;font:inherit}
button:is(:hover,:focus-visible){border-color:#ffc747;color:#ffc747}
@media(max-width:580px){dialog div{flex-wrap:wrap}dialog strong{width:100%}dialog button:last-child{margin-left:auto}}
@media(max-width:820px){.intro{display:block}.intro p{margin-top:18px}.pair{grid-template-columns:1fr}.details{grid-template-columns:repeat(2,1fr)}section{padding-bottom:42px}header>div{padding-block:15px}}
@media print{nav,details,dialog,footer{display:none}section{break-before:page}section,.pair,figure{break-inside:avoid}.pair{grid-template-columns:repeat(2,1fr)}}
</style>
<body id="top"><header><div><strong>NYC Subway Sim</strong><small>16 configurations &nbsp; / &nbsp; 32 models</small></div></header>
<nav aria-label="Car classes"><div><a href="#top">Overview</a>"""
html+=''.join(f'<a href="#{code}">{code}</a>' for code in ROUTES)
html+='</div></nav>'
if (ART/'NYC-Subway-Fleet.png').is_file():
    html+='<div class="cover"><img src="NYC-Subway-Fleet.png" alt="R62A, R68, R142, R160 and R211T in Blender"></div>'
html+='''<main><div class="intro"><h1>Rolling stock</h1>
<p>Select a class to compare exterior and interior views. Open a render and use the arrow keys to browse. Reference photos open online.</p></div>'''


def figure(code, label, view, url=None, folder='nyc-renders', frame=None):
    path=f'{folder}/{code}-{view}.png'
    if not (ART/path).exists() and view in ('interior','exterior'):
        path=f'nyc-fleet/{code}-{view}.png'
    assert (ART/path).is_file(),path
    caption=escape(label)
    if frame:
        caption=f'<div><strong>{code}</strong>{caption}</div><span>Frame {frame}</span>'
    if url:
        caption+=f'<a href="{escape(url)}" rel="noreferrer" target="_blank">Reference photo ↗</a>'
    return f'''<figure><a class="zoom" href="{path}"><img loading="lazy" src="{path}" alt="{code} · {escape(label)}"></a><figcaption>{caption}</figcaption></figure>'''


if (ART/'NYC-Car-Lengths.png').is_file():
    html+='''<figure style="margin-bottom:34px"><a class="zoom" href="NYC-Car-Lengths.png">
    <img src="NYC-Car-Lengths.png" alt="R188, R179 and R46 from one orthographic camera"></a>
    <figcaption>A Division and B Division cars at the same scale</figcaption></figure>'''

if all((ART/('NYC-Station-'+k+'.png')).is_file() for k in ('R143','Platform')):
    html+='<h2 class="subhead">Station design studies</h2><div class="pair">'
    for k,label in [('R143','R143 on the L'),('Platform','Platform and column plates')]:
        path='NYC-Station-'+k+'.png'
        html+=f'<figure><a class="zoom" href="{path}"><img loading="lazy" src="{path}" alt="{label}"></a><figcaption>{label}</figcaption></figure>'
    html+='</div><p>These earlier station studies show the previous train models with sample 14 St–Union Sq signs. The active simulation uses the test network’s station names.</p>'
studies=[('NYC-R211-Profile','R211 body taper and windshield sweep'),('NYC-R211','R211 body and interior'),('NYC-Doorways','Door frames and glazing'),('NYC-B-Division-front','Cab fronts'),
         ('NYC-B-Division-exterior','Three-quarter views')]
studies=[(name,label) for name,label in studies if (ART/(name+'.png')).is_file()]
if studies:
    html+='<h2 class="subhead">Car bodies and doorways</h2><div class="pair">'
    for name,label in studies:
        html+=f'<figure><a class="zoom" href="{name}.png"><img loading="lazy" src="{name}.png" alt="{label}"></a><figcaption>{label}</figcaption></figure>'
    html+='</div>'
if available:
    html+='<h2 class="subhead">Interior close-ups</h2><div class="closeups">'
    for frame,code,view,label in available:
        html+=figure(code,label,view,frame=frame)
    html+='</div>'

for frames,code,services,features,outside,inside in INDEX:
    glyph,colour=ROUTES[code]
    html+=f'''<section id="{code}" style="--line:#{colour}">
    <div class="title"><h2>{code}<b aria-label="Example service {glyph}">{glyph}</b></h2>
    <span>Blender frames {frames}</span></div><p>{escape(features)}</p><div class="pair">'''
    html+=figure(code,'Exterior','exterior',outside)
    html+=figure(code,'Passenger interior','interior',inside)
    html+='</div><details><summary>Cab, coach and door details</summary><div class="details">'
    details=[('front','Front elevation'),('coach','Coach profile'),('cab','Driver’s controls'),
             ('doorway','First door pair'),('open','Open doorway'),('jamb','Interior door frame'),
             ('exterior','Cab car'),('interior','Coach aisle')]
    if code.startswith('R160') and (ART/f'nyc-fleet/{code}-hvac.png').exists():
        details.append(('hvac','End HVAC enclosure and aisle display'))
    if code.startswith('R211'):
        details.extend([('bonnet','Cab trim and steps'),('hvac','HVAC housing and aisle display'),('roof','Roof and shoulders'),('end','Coach end'),('saloon','Seating and divider rails')])
    if code in ('R211A','R211S'):
        details.extend([('coupled','Closed ends and cables'),('perch-pair','Both leaning ledges'),('perch','L7/L8 doorway'),
                        ('perch-detail','Ledge and service cabinet')])
    if code=='R211T':
        details.append(('gangway','Passage'))
    for view,label in details:
        html+=figure(code,label,view,folder='nyc-fleet')
    for view,label in [('gangway','Connecting bellows'),('seat','Seating detail'),('desk','Operator’s desk')]:
        if (ART/f'nyc-renders/{code}-{view}.png').exists():
            html+=figure(code,label,view)
    html+='</div></details></section>'
html+='''</main><footer><p>The review uses sample service signs, route diagrams, rider notices and fictional ads. The exported GLBs leave these surfaces unlettered for the simulator.</p><a href="#top">Top ↑</a></footer>
<dialog aria-label="Enlarged render"><img alt=""><div><strong aria-live="polite"></strong><button type="button" aria-label="Previous render">←</button><button type="button" aria-label="Next render">→</button><button type="button" autofocus>Close</button></div></dialog>
<script>
const zoom=document.querySelector('dialog')
const [prev,next,closeButton]=zoom.querySelectorAll('button')
const gallery=[...document.querySelectorAll('.zoom')]
let currentIndex=0
function showRender(i){
 currentIndex=(i+gallery.length)%gallery.length
 const a=gallery[currentIndex]
 const img=zoom.querySelector('img')
 img.alt=zoom.querySelector('strong').textContent=a.firstElementChild.alt
 img.src=a.href
}
gallery.forEach((a,i)=>a.addEventListener('click',event=>{
 if(event.metaKey||event.ctrlKey||event.shiftKey||!zoom.showModal)return
 event.preventDefault()
 showRender(i)
 zoom.showModal()
}))
prev.onclick=()=>showRender(currentIndex-1)
next.onclick=()=>showRender(currentIndex+1)
closeButton.onclick=()=>zoom.close()
zoom.addEventListener('keydown',event=>{
 if(event.key==='ArrowLeft') prev.click()
 if(event.key==='ArrowRight') next.click()
})
zoom.addEventListener('click',event=>{
 if(event.target===zoom || event.target.tagName==='IMG')zoom.close()
})
const nav=[...document.querySelectorAll('nav a')]
function showCurrent(){
 let current
 for(const a of nav) if(document.querySelector(a.hash).getBoundingClientRect().top<=85) current=a
 for(const a of nav)a.classList.toggle('on',a===current)
}
window.addEventListener('scroll',showCurrent,{passive:true})
showCurrent()
</script></body></html>'''
(ART/'NYC-Subway-Gallery.html').write_text(html)
