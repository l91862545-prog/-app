from playwright.sync_api import sync_playwright
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import re
root=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 try: page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='load',timeout=5000);page.wait_for_function("typeof sprite!=='undefined'&&sprite.dataset.animation!==undefined",timeout=5000);print('HTTP origin',flush=True)
 except Exception:
  page.close();page=b.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,device_scale_factor=2);errors.clear();page.on("pageerror",lambda e:errors.append(str(e)))
  html=(root/'index.html').read_text();html=re.sub(r'<link[^>]+(?:stylesheet|manifest)[^>]*>', '',html);html=re.sub(r'<script src="./(?:state|app).js[^>]*></script>','',html);page.set_content(html);page.add_style_tag(content=(root/'style.css').read_text());page.evaluate("Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem(k){return this[k]??null},setItem(k,v){this[k]=String(v)},removeItem(k){delete this[k]}}});");page.add_script_tag(content=(root/'state.js').read_text());page.add_script_tag(content=(root/'app.js').read_text());print('Embedded page fallback',flush=True)
  import base64
  imgs={n:'data:image/webp;base64,'+base64.b64encode((root/'assets'/(n+'.webp')).read_bytes()).decode() for n in ['reading','reading_peek','reading_caught','reading_drowsy','idle','peek','sleep']}
  page.evaluate("m=>{const orig=frame;frame=(a,i)=>{orig(a,i);if(m[a])sprite.style.backgroundImage='url('+m[a]+')';};}",imgs)
 page.evaluate("state.autoDaily=true;state.autoWalk=false;state.cozy.pets=false;state.cozy.companion=true;lastInteraction=Date.now()-20000;noteNext=peekNext=tiredNext=napNext=Date.now()+999999;Math.random=()=>.5;render();companionCycle('reading');")
 def waitmode(m):page.wait_for_function('(m)=>room.dataset.actorMode===m',arg=m,timeout=10000)
 def waitrest():page.wait_for_function("mode==='reading'&&companionRest",timeout=10000)
 def tap(sel):
  r=page.locator(sel).bounding_box();page.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
 waitrest();page.wait_for_timeout(2050);speech=page.locator('#speech').inner_text();page.evaluate('readingNext=0;homeEvents()');waitmode('reading_peek');page.wait_for_function('readingCatchOpen');tap('.head');waitmode('reading_caught');assert page.locator('#speech').inner_text()==speech;waitrest();assert page.evaluate('state.cozy.companion && readingRecovery && sprite.dataset.frame==="0"');page.evaluate('lastInteraction=0;lastDaily=0;readingNext=0;noteNext=0;peekNext=0;homeEvents();tick()');page.wait_for_timeout(1000);assert page.evaluate('readingRecovery && mode==="reading" && sprite.dataset.frame==="0"');print('PASS caught returns directly to protected still frame, no smile/heart replay',flush=True);assert page.locator('#status').inner_text()=='安靜陪伴中';print('PASS natural peek, touch catch, silent return',flush=True)
 page.evaluate("companionHold('reading');companionRestSince=Date.now()-3000;lastInteraction=Date.now()-20000;readingNext=0;noteNext=peekNext=Date.now()+999999;Math.random=()=>.95;homeEvents()");waitmode('reading_drowsy');page.wait_for_function("sprite.dataset.frame==='3'");page.wait_for_function("sprite.dataset.frame==='2'");waitrest();assert page.evaluate('!state.sleeping&&state.cozy.companion&&readingRecovery&&sprite.dataset.frame==="0"');print('PASS drowsy double nod and wake',flush=True)
 page.evaluate("runReading('reading_peek')");waitmode('reading_peek');tap('#companionBtn');waitmode('idle');page.wait_for_timeout(1400);assert page.evaluate("mode==='idle'&&!readingCatchOpen");print('PASS exit cancels animation',flush=True)
 page.evaluate("state.cozy.companion=true;state.reduceMotion=true;render();runReading('reading_peek')");assert page.evaluate("sprite.dataset.frame==='5'");tap('.belly');waitmode('reading_caught');assert page.evaluate("sprite.dataset.frame==='7'");waitmode('reading');print('PASS reduced motion catch',flush=True)
 page.evaluate("state.reduceMotion=false;runReading('reading_peek');perform('sleep')");waitmode('sleep');assert not page.evaluate('readingCatchOpen');tap('.head');assert not page.evaluate('state.sleeping');print('PASS sleep interrupt and wake',flush=True)
 page.evaluate("state.sleeping=false;state.cozy.night=false;state.cozy.companion=true;state.autoDaily=true;state.reduceMotion=false;lastInteraction=0;readingNext=0;Math.random=()=>.5;companionHold('reading');")
 assert page.evaluate('!readingEvent(Date.now())');page.evaluate('companionRestSince=Date.now()-3000;homeEvents()');waitmode('reading_peek');waitrest();assert page.evaluate('readingRecovery && sprite.dataset.frame==="0"');page.wait_for_timeout(600);assert page.evaluate('readingRecovery && sprite.dataset.frame==="0"');print('PASS still-frame minimum dwell and untouched peek returns to still',flush=True)
 page.evaluate("state.cozy.companion=false;idle();Math.random=()=>.5;state.autoDaily=true;lastInteraction=Date.now()-20000;peekNext=0;homeEvents()");waitmode('peek');print('PASS original back-turn peek',flush=True)
 page.evaluate("state.cozy.companion=true;idle();state.autoDaily=false;lastInteraction=0;readingNext=0");waitrest();assert page.evaluate('!readingEvent(Date.now())');print('PASS autoDaily gate',flush=True)
 assert not errors,errors;print('PASS no JS errors',flush=True);b.close()
server.shutdown()
