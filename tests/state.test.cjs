const test=require('node:test'),assert=require('node:assert/strict'),S=require('../state.js');const now=1000000000;
test('fresh defaults',()=>{const s=S.fresh(now);assert.equal(s.version,2);assert.equal(s.bond,0);assert.equal(s.sleeping,false)});
test('feeding clamped and bond increases',()=>{const s=S.fresh(now);S.act(s,'eat',now);assert.equal(s.food,100);assert.equal(s.bond,2)});
test('kiss and nuzzle',()=>{const s=S.fresh(now);S.act(s,'shy',now);S.act(s,'nuzzle',now);assert.equal(s.bond,5);assert.equal(s.mood,100)});
test('sleep recovery and wake',()=>{const s=S.fresh(now);s.energy=20;S.act(s,'sleep',now);S.advance(s,now+3600000);assert.equal(s.energy,100);assert.equal(s.sleeping,true);S.act(s,'wake',now+3600000);assert.equal(s.sleeping,false)});
test('offline time capped and bond retained',()=>{const s=S.fresh(now);s.bond=50;S.advance(s,now+100*3600000);assert.ok(Math.abs(s.food-65.8)<.001);assert.equal(s.bond,50)});
test('decay floor and low values not raised',()=>{const s=S.fresh(now);s.food=31;s.energy=12;S.advance(s,now+3600000);assert.equal(s.food,30);assert.equal(s.energy,12)});
test('invalid backup rejected',()=>{assert.throws(()=>S.validate({version:99}));assert.throws(()=>S.validate({...S.fresh(now),food:200}));assert.throws(()=>S.validate({...S.fresh(now),bond:-1}))});
test('storage roundtrip',()=>{const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};const s=S.fresh(now);S.act(s,'eat',now);S.save(storage,s);assert.deepEqual(S.load(storage,now),s)});
test('future time and unknown action',()=>{const s=S.validate(S.fresh(now+100),now);assert.equal(s.updatedAt,now);assert.throws(()=>S.act(s,'unknown',now))});
test('migrate old save without losing values',()=>{const old={version:1,food:77,mood:80,energy:50,clean:60,bond:42,sleeping:true,autoWalk:false,reduceMotion:true,updatedAt:now};const s=S.validate(old,now);for(const k of ['food','mood','energy','clean','bond','sleeping','autoWalk','reduceMotion'])assert.equal(s[k],old[k]);assert.equal(s.counts.shy,0);assert.equal(s.version,2);assert.equal(S.KEY,'moonlit-pet.v1');});
test('angry then kiss response and counters',()=>{const s=S.fresh(now);S.act(s,'poke',now);S.act(s,'poke',now);S.act(s,'angry',now);assert.match(S.reaction(s,'shy',now+1000),/不要以為/);S.act(s,'shy',now+1000);assert.equal(s.counts.poke,3);assert.equal(s.counts.angry,1);assert.equal(s.counts.shy,1);});
test('old anger expires',()=>{const s=S.fresh(now);S.act(s,'angry',now);assert.equal(S.reaction(s,'shy',now+121000),'');});
test('first gift flower, once per day, next day letter',()=>{const s=S.fresh(now);assert.equal(S.gift(s,now,()=>.99).type,'flower');assert.equal(S.gift(s,now,()=>.99),null);assert.equal(S.gift(s,now+86400000,()=>.99).type,'letter');assert.equal(s.counts.gifts,2);assert.deepEqual(S.validate(s,now+86400000).gifts,s.gifts);});
test('greeting durations',()=>{assert.equal(S.greeting(0,now),'first');assert.equal(S.greeting(now,now+5000),'quick');assert.equal(S.greeting(now,now+7200000),'long');assert.equal(S.greeting(now,now+86400000),'day');});
test('reject malformed gift and counters',()=>{const s=S.fresh(now);assert.throws(()=>S.validate({...s,gifts:[{type:'bad',at:now,text:0}]},now));assert.throws(()=>S.validate({...s,counts:{...s.counts,poke:-1}},now));});
test('v2 old backup preserves all existing data and adds cozy defaults',()=>{const old=S.fresh(now);delete old.cozy;S.act(old,'shy',now);S.gift(old,now,()=>.1);const next=S.validate(old,now);for(const k of Object.keys(old))assert.deepEqual(next[k],old[k]);assert.deepEqual(next.cozy,{companion:false,night:false,pets:true,weather:'auto'});});
test('cozy settings roundtrip and invalid optional values default safely',()=>{const s=S.fresh(now);s.cozy={companion:true,night:false,pets:false,weather:'rain'};assert.deepEqual(S.validate(s,now).cozy,s.cozy);s.cozy.weather='bogus';assert.equal(S.validate(s,now).cozy.weather,'auto');});
test('return after absence does not decay resources or bond',()=>{const s=S.fresh(now);const storage={getItem:()=>JSON.stringify(s)};const next=S.load(storage,now+30*86400000);for(const k of [...S.keys,'bond'])assert.equal(next[k],s[k]);});
test('v3.0 backup without home migrates without changing old data',()=>{const s=S.fresh(now);delete s.home;S.act(s,'shy',now);S.gift(s,now,()=>.1);const next=S.validate(s,now);for(const k of Object.keys(s))assert.deepEqual(next[k],s[k]);assert.deepEqual(next.home,S.homeFresh());});
test('paper note persists, cannot duplicate, and can be collected only once',()=>{const s=S.fresh(now);const n=S.makeNote(s,now,()=>.5);assert.ok(n);assert.equal(S.makeNote(s,now+1),null);const next=S.validate(JSON.parse(JSON.stringify(s)),now);assert.deepEqual(next.home.pendingNote,n);assert.deepEqual(S.readNote(next),n);assert.equal(S.readNote(next),null);assert.equal(next.home.notes.length,1);assert.equal(S.makeNote(next,now+1000),null);assert.ok(S.makeNote(next,now+10800000));});
test('home counters and bedroom persist',()=>{const s=S.fresh(now);s.home.room='bedroom';S.countHome(s,'hugs');S.countHome(s,'companionMs',10000);S.countHome(s,'lumi');assert.deepEqual(S.validate(s,now).home,s.home);});
test('old night-mode save enters bedroom',()=>{const s=S.fresh(now);delete s.home;s.cozy.night=true;s.sleeping=true;assert.equal(S.validate(s,now).home.room,'bedroom');});

test("v3.2 note cooldown and old indexes",()=>{const s=S.fresh(now);S.makeNote(s,now,()=>0);S.readNote(s);assert.equal(S.makeNote(s,now+1799999),null);assert.ok(S.makeNote(s,now+1800000,()=>.99));assert.equal(S.noteTexts.length,24);assert.equal(S.validate(s,now+1800000).home.notes[0].text,0);});
test("hug followup buckets",()=>{assert.equal(S.hugFollowup(.1),null);assert.equal(S.hugFollowup(.65),"hug");assert.equal(S.hugFollowup(.8),"shy");assert.equal(S.hugFollowup(.9),"kiss_back");assert.equal(S.hugFollowup(.97),"cling");});
test('v3.3 new gift categories preserve old gifts and roundtrip',()=>{const s=S.fresh(now);S.gift(s,now,()=>0);const g=S.gift(s,now+86400000,()=>.1);assert.match(g.type,/^cake_/);const h=S.gift(s,now+2*86400000,()=>.8);assert.ok(!['flower','letter'].includes(h.type));assert.deepEqual(S.validate(s,now+2*86400000).gifts,s.gifts);assert.equal(Object.keys(S.giftNames).length,20);});
test('v3.3 extras defaults and validated settings',()=>{const s=S.fresh(now);delete s.extras;const n=S.validate(s,now);assert.equal(n.extras.sound,false);assert.equal(n.extras.christmas,'auto');n.extras.volume=200;n.extras.sound=true;n.extras.napUntil=now+50000;const r=S.validate(n,now);assert.equal(r.extras.volume,100);assert.equal(r.extras.sound,true);assert.equal(r.extras.napUntil,now+50000);});

test('v3.5 gifts cover all 20 before repeats, preserve daily cap',()=>{const s=S.fresh(now);for(let i=0;i<20;i++){const t=now+i*86400000;assert.ok(S.gift(s,t,()=>.12));assert.equal(S.gift(s,t,()=>.12),null);}assert.equal(new Set(s.gifts.map(g=>g.type)).size,20);assert.ok(S.gift(s,now+20*86400000,()=>.12));assert.deepEqual(S.validate(s,now+20*86400000).gifts,s.gifts);});

test('status reset preserves keepsakes, bond, counters and preferences',()=>{const s=S.fresh(now);S.act(s,'eat',now);S.gift(s,now);S.makeNote(s,now);S.readNote(s);S.countHome(s,'hugs');s.home.room='bedroom';s.cozy.night=true;s.sleeping=true;s.extras.napUntil=now+30000;s.extras.sound=true;s.autoDaily=false;const r=S.resetStatus(s,now+1000);for(const k of ['bond','counts','gifts','recordStart','lastGiftDay','autoDaily'])assert.deepEqual(r[k],s[k]);for(const k of ['notes','hugs','lastNoteAt'])assert.deepEqual(r.home[k],s.home[k]);assert.equal(r.extras.sound,true);assert.equal(r.extras.napUntil,0);assert.equal(r.home.room,'living');assert.equal(r.sleeping,false);assert.equal(r.cozy.night,false);assert.equal(r.cozy.companion,false);assert.equal(r.food,85);assert.equal(s.home.room,'bedroom');assert.deepEqual(S.validate(r,now+1000),r);});
test('factory reset creates clean compatible state',()=>{const s=S.fresh(now);S.gift(s,now);S.makeNote(s,now);S.act(s,'shy',now);const r=S.fresh(now+1000);assert.equal(r.bond,0);assert.equal(r.gifts.length,0);assert.equal(r.home.pendingNote,null);assert.equal(r.counts.gifts,0);assert.deepEqual(S.validate(r,now+1000),r);});

test('v3.6.2 sleep recovers 1 per 25 seconds without instant bonus',()=>{const s=S.fresh(now);s.energy=40;S.act(s,'sleep',now);assert.equal(s.energy,40);S.advance(s,now+120000);assert.ok(Math.abs(s.energy-44.8)<1e-8);});
test('background sleep recovers but other resources stay fixed',()=>{const s=S.fresh(now);s.energy=40;S.act(s,'sleep',now);const before=[s.food,s.mood,s.clean];S.advance(s,now+120000,false);assert.ok(Math.abs(s.energy-44.8)<1e-8);assert.deepEqual([s.food,s.mood,s.clean],before);});
test('background awake and companion do not decay resources',()=>{const s=S.fresh(now);const before=S.keys.map(k=>s[k]);S.advance(s,now+120000,false);s.cozy.companion=true;S.advance(s,now+240000);assert.deepEqual(S.keys.map(k=>s[k]),before);});
test('sleep recovery survives reopening and nap ends at deadline',()=>{const s=S.fresh(now);s.energy=40;s.sleeping=true;s.extras.napUntil=now+90000;const next=S.load({getItem:()=>JSON.stringify(s)},now+300000);assert.ok(Math.abs(next.energy-43.6)<1e-8);assert.equal(next.food,s.food);});
test('manual work and walk charges reduced',()=>{const s=S.fresh(now);S.act(s,'work',now);S.act(s,'walk',now);assert.equal(s.energy,88.5);});
test('night sleep same recovery rate and other resources frozen',()=>{const s=S.fresh(now);s.energy=40;s.sleeping=true;s.cozy.night=true;S.advance(s,now+120000);assert.ok(Math.abs(s.energy-44.8)<1e-8);assert.equal(s.food,85);});

test('v3.9 gift tiers, new gift validation and old backup roundtrip',()=>{const s=S.fresh(now);S.gift(s,now,()=>0);const old=S.validate(s,now);assert.deepEqual(old.gifts,s.gifts);const a=S.gift(s,now+86400000,()=>.4);assert.ok(['moon_pendant','bunny_plush','cat_plush','dried_flowers','wish_jar','music_box'].includes(a.type));const b=S.gift(s,now+2*86400000,()=>.8);assert.ok(['cream_mug','heart_cookies','bear_warmer','moon_bookmark','scented_candle','rose_dome'].includes(b.type));assert.deepEqual(S.validate(s,now+2*86400000).gifts,s.gifts);});
test('v3.9 old BGM preferences and new position survive validation',()=>{const s=S.fresh(now);s.extras.bgm={enabled:true,track:1,volume:35,mode:'shuffle'};const v=S.validate(s,now);assert.equal(v.extras.bgm.position,0);v.extras.bgm.position=24;v.extras.bgm.pending=true;assert.deepEqual(S.validate(v,now).extras.bgm,v.extras.bgm);});

test('v4.0 holiday calendar, automatic and manual themes',()=>{
 const date=(y,m,d)=>new Date(y,m-1,d,12);const s=S.fresh(now);
 assert.equal(S.festivalForDate(date(2026,2,10)),'newyear');
 assert.equal(S.festivalForDate(date(2026,2,17)),'newyear');
 assert.equal(S.festivalForDate(date(2026,3,3)),'newyear');
 assert.equal(S.festivalForDate(date(2026,3,4)),'off');
 assert.equal(S.festivalForDate(date(2026,9,22)),'mid');
 assert.equal(S.festivalForDate(date(2026,9,25)),'mid');
 assert.equal(S.festivalForDate(date(2026,9,29)),'off');
 assert.equal(S.festivalForDate(date(2027,2,6)),'newyear');
 assert.equal(S.festivalForDate(date(2026,12,1)),'christmas');
 assert.equal(S.festivalForDate(date(2026,12,31)),'christmas');
 assert.equal(S.festivalForDate(date(2027,1,1)),'off');
 s.extras.festival='mid';assert.equal(S.festivalSnack(s,date(2026,12,1)),'festival_mooncake');
 s.extras.festival='newyear';assert.equal(S.festivalSnack(s,date(2026,12,1)),'festival_radish');
 s.extras.festivalFood=false;assert.equal(S.festivalSnack(s),'snack');
 s.extras.festival='off';assert.equal(S.festivalTheme(s,date(2026,12,1)),'off');
});
test('v4.0 legacy Christmas settings and new festival preferences migrate',()=>{
 for(const [legacy,want] of [['auto','auto'],['on','christmas'],['off','off']]){const s=S.fresh(now);delete s.extras.festival;delete s.extras.festivalFood;s.extras.christmas=legacy;const v=S.validate(s,now);assert.equal(v.extras.festival,want);assert.equal(v.extras.festivalFood,true);}
 const s=S.fresh(now);s.extras.festival='newyear';s.extras.festivalFood=false;s.extras.bgm.mode='scene';s.bond=123;const v=S.validate(s,now);assert.equal(v.extras.festival,'newyear');assert.equal(v.extras.festivalFood,false);assert.equal(v.extras.bgm.mode,'scene');assert.equal(v.bond,123);
});
test('v4.0 contextual music prioritizes actual activity',()=>{
 const s=S.fresh(now),day=new Date(2026,11,1,14),night=new Date(2026,11,1,23);assert.equal(S.sceneTrack(s,'idle',day),0);assert.equal(S.sceneTrack(s,'work',night),1);assert.equal(S.sceneTrack(s,'idle',night),2);s.cozy.companion=true;assert.equal(S.sceneTrack(s,'snack',night),1);s.sleeping=true;assert.equal(S.sceneTrack(s,'sleep',day),2);s.sleeping=false;s.cozy.companion=false;s.home.room='bedroom';assert.equal(S.sceneTrack(s,'idle',day),2);
});
