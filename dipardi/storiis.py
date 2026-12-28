#!/usr/bin/env python3
"""Lis 3 storiis Instagram di «Dì par dì» (1080x1920).
Ûs: python3 dipardi/storiis.py AAAA-MM-DD CARTELE_DI_JESSUDE id1 id2 id3   (di fûr des pagjinis publichis)
Al dopre la stesse grafiche dal sît: foto, mapis, numars e risultâts."""
import sys,os,glob,shutil,threading,functools,http.server
from playwright.sync_api import sync_playwright
G,OUT,IDS=sys.argv[1],sys.argv[2],sys.argv[3:]
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.makedirs(OUT,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R)); threading.Thread(target=S.serve_forever,daemon=True).start()
CSS='''
html,body{margin:0!important;background:#0e1c3b!important;overflow:hidden}
#st{position:fixed;inset:0;z-index:9999;background:#0e1c3b;color:#fff;width:1080px;height:1920px;overflow:hidden}
#st .dpi{position:absolute!important;left:0;top:0;width:1080px!important;height:1000px!important;min-height:0!important;aspect-ratio:auto!important}
#st .dpi::after{content:"";position:absolute;left:0;right:0;bottom:0;height:5px;background:#c49a3c}
#st .dpi.inu{padding:120px 84px 0;gap:30px}#st .dpi.inu b{font-size:330px}#st .dpi.inu b.lun{font-size:210px}#st .dpi.inu span{font-size:58px;max-width:20ch}
#st .dpi.ipt{padding:130px 84px 0;font-size:88px;gap:24px 40px}#st .dpi.ipt b{font-size:230px}
#st .dpi .ian{left:84px;top:250px;font-size:230px}#st .dpi figcaption{font-size:28px;padding:80px 84px 30px}
#st .t{position:absolute;left:84px;right:84px;top:1050px;height:440px;display:flex;flex-direction:column;gap:22px}
#st .k{font:600 34px/1 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:#d9b766;margin:0}
#st h1{font-family:var(--serif);font-weight:600;color:#fff;margin:0;line-height:1.05;letter-spacing:-.01em;text-wrap:balance;max-width:none}
#st .c{font:400 43px/1.36 var(--sans);color:#dde3f1;margin:0;max-width:none}
#st .f{position:absolute;left:84px;right:84px;top:1520px;border-top:2px solid #ffffff33;padding-top:24px;display:flex;align-items:center;gap:22px}
#st .f img{width:84px;height:84px}#st .f b{font:600 50px/1 var(--serif);display:block}#st .f span{font:400 28px/1.3 var(--sans);color:#c3cce0;display:block;margin-top:6px}
#st .f .r{margin-left:auto;text-align:right}#st .f .r span{margin:0}#st .f .r span:first-child{color:#d9b766;font-weight:600;font-size:32px}'''
JS='''([id,date])=>{const a=document.getElementById(id);if(!a)return 'MANCJE '+id;
const g=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const k=a.querySelector('.dpk')?.textContent||a.closest('section').querySelector('h2').textContent,s=g('div');s.id='st';
s.append(a.querySelector('.dpi'));const t=g('div','t');t.append(g('p','k',k),g('h1','',a.querySelector('h3').textContent),g('p','c',CURTS[id]));
const f=g('div','f'),i=g('img');i.src='../logo.png';const b=g('div');b.append(g('b','','Dì par dì'),g('span','',date));
const r=g('div','r');r.append(g('span','','retfurlane.eu/dipardi'),g('span','','cun il jutori de IA'));f.append(i,b,r);s.append(t,f);document.body.append(s);
const im=s.querySelector('.dpi img');if(im){im.loading='eager';im.src=im.src.replace('-m.jpg','.jpg')}
const h=s.querySelector('h1');let z=96;do{h.style.fontSize=z+'px';z-=4}while(z>48&&t.scrollHeight>t.clientHeight);
dispatchEvent(new Event('resize'));return t.scrollHeight>t.clientHeight?'LUNC '+id:'ok'}'''
exe=next((p for p in ['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'] if os.path.exists(p)),None)
import json
ed=json.load(open(f'{R}/dipardi/edizions/{G}.json')); C={g['id']:g['curt'] for g in ed['gnovis']}; mal=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'],**({'executable_path':exe} if exe else {}))
    for n,i in enumerate(IDS,1):
        g=b.new_page(viewport={'width':1080,'height':1920},reduced_motion='reduce'); g.goto(f'http://127.0.0.1:{S.server_port}/dipardi/#ed-{G}'); g.wait_for_selector('.dpn')
        g.evaluate('c=>{window.CURTS=c}',C); d=g.inner_text('#when').split(' · ')[0]; d=d[0].upper()+d[1:].lower()
        for m in ['Zenâr','Fevrâr','Març','Avrîl','Mai','Jugn','Lui','Avost','Setembar','Otubar','Novembar','Dicembar']: d=d.replace(' '+m.lower()+' ',' '+m+' ')
        g.add_style_tag(content=CSS); r=g.evaluate(JS,[i,d]); g.wait_for_timeout(1200)
        o=f'{OUT}/dipardi-storie-{n}.png'; g.screenshot(path=o); print(o,i,r); g.close()
        if r!='ok': mal.append(r)
    b.close()
sys.exit(1 if mal or len(IDS)!=3 else 0)
