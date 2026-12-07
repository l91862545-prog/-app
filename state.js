(function(root){'use strict';
const KEY='moonlit-pet.v1',keys=['food','mood','energy','clean'],MAX_GAP=8*3600000,clamp=(n,min=0,max=100)=>Math.min(max,Math.max(min,n));
const countKeys=['eat','nuzzle','shy','poke','angry','bath','work','sleep','walk','gifts'];
const giftTexts={flower:['今天的小花，給我家老婆。','路過一朵漂亮的花，想送給妳。','喏，收好。今天也要開開心心。'],letter:['不用每天打卡，想來看看我就好。','今天也留一點時間給妳自己，其他的慢慢來。','小屋的燈亮著，妳想來就來。','老婆，今天的抱抱先寄存在這裡。']};
Object.assign(giftTexts,{"cake_strawberry": ["老婆，草莓最多的那塊給妳。"], "cake_chocolate": ["今天吃點甜的。"], "cake_matcha": ["這個不會太甜，陪我吃。"], "cake_blueberry": ["小小一個，剛好給妳。"], "cake_heart": ["這顆心給老婆。"], "cake_caramel": ["琥珀的餅乾可不准牠偷吃。"], "moon_pendant": ["把月亮帶回來給妳了。"], "bunny_plush": ["抱不到我的時候，先抱這個。"], "cat_plush": ["琥珀的替身，不會亂跑。"], "dried_flowers": ["這次送妳不會枯萎的花。"], "wish_jar": ["妳的願望，慢慢實現就好。"], "music_box": ["想送妳一個安靜的夜晚。"]});
giftTexts.flower.push('今天沒有特別的理由，就是想送妳花。','這束給妳，老婆的份不准被兩隻小傢伙偷走。','看到花就想到妳，帶回來了。');const giftNames={"flower": "月光花束", "letter": "小情書", "cake_strawberry": "草莓蛋糕", "cake_chocolate": "巧克力蛋糕", "cake_matcha": "抹茶卷", "cake_blueberry": "藍莓杯子蛋糕", "cake_heart": "愛心草莓慕斯", "cake_caramel": "焦糖貓咪蛋糕", "moon_pendant": "月亮吊飾", "bunny_plush": "垂耳兔玩偶", "cat_plush": "黑貓玩偶", "dried_flowers": "乾燥花瓶", "wish_jar": "星星許願瓶", "music_box": "月亮音樂盒"};
const secondGifts={cream_mug:'奶油色馬克杯',heart_cookies:'手工愛心餅乾禮盒',bear_warmer:'小熊暖暖包',moon_bookmark:'月亮造型書籤',scented_candle:'迷你香氛蠟燭',rose_dome:'淺粉色永生玫瑰玻璃罩'};
Object.assign(giftNames,secondGifts);Object.assign(giftTexts,{cream_mug:['這個杯子留給老婆。喝完咖啡，過來陪我坐一下。'],heart_cookies:['每一塊都留給妳。好啦，讓我偷吃半塊就好。'],bear_warmer:['手冷就抱著它。先讓它替我暖一下。'],moon_bookmark:['看到哪一頁都沒關係，我會陪妳慢慢看。'],scented_candle:['今天把燈調暗一點，留個香香的小角落給妳。'],rose_dome:['這朵花不用換水。想我的時候，就看看它。']});
// v4.0.10: permanent and calendar-limited collections; old IDs are unchanged.
const thirdGifts={"moon_perfume":"月光香水","moon_snowglobe":"星月水晶球","pearl_bow_clip":"珍珠蝴蝶結髮夾","mini_camera":"迷你拍立得","pets_plush_pair":"琥珀與 Lumi 玩偶組","moon_cottage":"迷你月光小屋","love_letter_box":"手寫情書禮盒","moon_jewelry_box":"星月首飾盒"};
const christmasGifts={"christmas_tree":"珍珠白聖誕樹","christmas_gingerbread_house":"飄雪月光薑餅屋","christmas_gingerbread_yao":"薑餅小曜","christmas_stocking":"奶油色刺繡聖誕襪","christmas_bells":"星月蝴蝶結鈴鐺","christmas_gift_box":"霧粉緞帶聖誕禮盒","christmas_carousel":"飄雪旋轉木馬水晶球","christmas_pets":"聖誕琥珀與 Lumi","christmas_letter":"雪花火漆印聖誕情書"};
Object.assign(giftNames,thirdGifts,christmasGifts);
Object.assign(giftTexts,{"moon_perfume":["這個味道很像妳靠過來時，我想留住的那一點溫柔。"],"moon_snowglobe":["把一小片夜空送給老婆。搖一搖，星星就會下來陪妳。"],"pearl_bow_clip":["過來，我幫妳別上。嗯，好看。"],"mini_camera":["想把我們在小屋裡的平凡日子，一張一張留下來。"],"pets_plush_pair":["兩個小傢伙今天乖乖貼在一起。這對玩偶就給老婆收藏。"],"moon_cottage":["把我們的小屋縮小了，這樣妳到哪裡都能帶著。"],"love_letter_box":["這些信慢慢拆，不急。每一封都是寫給妳的。"],"moon_jewelry_box":["月亮替妳收好了。過來，讓我替妳戴上。"],"christmas_tree":["老婆，今年的小樹也要掛滿我們的星星。"],"christmas_gingerbread_house":["外面下雪了，薑餅小屋裡有燈，過來跟我一起窩著。"],"christmas_gingerbread_yao":["喏，迷你版的我。老婆不准一口先咬掉我的頭。"],"christmas_stocking":["偷偷把一點聖誕驚喜塞進妳的襪子裡。"],"christmas_bells":["聽，叮叮噹。小屋的聖誕節到了。"],"christmas_gift_box":["這份是老婆專屬的，連緞帶都是我挑的。"],"christmas_carousel":["轉一圈，再看一場小小的雪。今天就慢慢過。"],"christmas_pets":["兩隻小傢伙也戴好帽子了，等老婆一起過節。"],"christmas_letter":["聖誕快樂，老婆。這封信替我先抱抱妳。"]});
giftTexts.christmas_letter.push('老婆，平安夜快樂。今晚小屋的燈為妳亮著，來拆信、抱抱，陪我一起過聖誕。');
const christmasTypes=Object.keys(christmasGifts),thirdTypes=Object.keys(thirdGifts);
const permanentGiftTypes=Object.keys(giftNames).filter(t=>!christmasTypes.includes(t));
function christmasGiftSeason(now=Date.now()){return new Date(now).getMonth()===11;}
function activeGiftTypes(now=Date.now()){return christmasGiftSeason(now)?[...permanentGiftTypes,...christmasTypes]:permanentGiftTypes.slice();}
const noteTexts=['今天也喜歡妳。','剛剛琥珀踩了我的鍵盤。牠說牠也要上班。','Lumi 又在旁邊跳，我一頁書看了十分鐘。','老婆，今天的小抱抱先寄存在這裡。','不必每天來，小屋永遠有妳的位置。','今天可以廢廢的，跟我一起。','看到窗外的光，就想留張紙條給妳。','書看到一半，想起妳了。','小屋今天很安靜，留了一盞燈。','喏，偷偷塞給老婆一個晚安。','妳忙妳的，等有空再一起坐坐。','琥珀和 Lumi 都睡了，我也準備關機。'];
noteTexts.push('窗邊有點暖，想跟妳一起坐。','今天的咖啡沒忘記喝。','老婆，妳不用急著把事情做完。','琥珀睡成一顆小黑球。','Lumi 今天的耳朵很忙。','我把沙發的位置留給妳。','剛剛想偷親妳，先寫在這裡。','今晚想一起看窗外。','小屋沒有待辦清單。','這張紙條沒有用途，就是想妳。','書籤夾好了，等妳回來。','今天也可以什麼都不做。');
function hugFollowup(r){return r<.65?null:r<.80?'hug':r<.90?'shy':r<.97?'kiss_back':'cling';}
function homeFresh(){return {room:'living',hugs:0,companionMs:0,amber:0,lumi:0,pairs:0,lastNoteAt:0,pendingNote:null,notes:[]};}
function readHome(data,now){const h=homeFresh();if(!data||typeof data!=='object')return h;if(['living','bedroom'].includes(data.room))h.room=data.room;for(const k of ['hugs','companionMs','amber','lumi','pairs'])if(Number.isSafeInteger(data[k])&&data[k]>=0)h[k]=Math.min(data[k],Number.MAX_SAFE_INTEGER);if(Number.isFinite(data.lastNoteAt)&&data.lastNoteAt>=0)h.lastNoteAt=Math.min(data.lastNoteAt,now);const valid=n=>n&&Number.isInteger(n.text)&&n.text>=0&&n.text<noteTexts.length&&Number.isFinite(n.at)&&n.at>=0;const clean=n=>({text:n.text,at:Math.min(n.at,now)});if(valid(data.pendingNote))h.pendingNote=clean(data.pendingNote);if(Array.isArray(data.notes))h.notes=data.notes.filter(valid).map(clean);return h;}
function makeNote(s,now=Date.now(),random=Math.random){if(s.home.pendingNote||s.home.lastNoteAt&&now-s.home.lastNoteAt<30*60000)return null;const n={at:now,text:Math.min(noteTexts.length-1,Math.max(0,Math.floor(random()*noteTexts.length)))};s.home.pendingNote=n;s.home.lastNoteAt=now;return n;}
function readNote(s){const n=s.home.pendingNote;if(!n)return null;s.home.pendingNote=null;s.home.notes.unshift(n);return n;}
function countHome(s,k,n=1){if(['hugs','companionMs','amber','lumi','pairs'].includes(k))s.home[k]=Math.min(Number.MAX_SAFE_INTEGER,s.home[k]+Math.max(0,Math.floor(n)));}
function fresh(now=Date.now()){return {version:2,home:homeFresh(),extras:{napUntil:0,sound:false,volume:35,rain:true,page:true,purr:true,christmas:"auto",festival:"auto",festivalFood:true,bgm:{enabled:false,track:0,volume:25,mode:"one",position:0,pending:false}},cozy:{companion:false,night:false,pets:true,weather:"auto"},food:85,mood:90,energy:90,clean:90,bond:0,sleeping:false,autoWalk:true,autoDaily:true,reduceMotion:false,updatedAt:now,recordStart:now,lastSeenAt:0,lastAction:'',lastActionAt:0,lastGiftDay:'',counts:Object.fromEntries(countKeys.map(k=>[k,0])),gifts:[]};}
function resetStatus(s,now=Date.now()){const f=fresh(now);return {...s,...Object.fromEntries(keys.map(k=>[k,f[k]])),sleeping:false,updatedAt:now,lastAction:'',lastActionAt:0,home:{...s.home,room:'living'},cozy:{...s.cozy,night:false,companion:false},extras:{...s.extras,napUntil:0}};}
function validate(data,now=Date.now()){
 if(!data||typeof data!=='object'||![1,2].includes(data.version))throw Error('不相容的備份版本');
 for(const k of keys)if(!Number.isFinite(data[k])||data[k]<0||data[k]>100)throw Error('數值格式錯誤');
 if(!Number.isSafeInteger(data.bond)||data.bond<0||data.bond>1e9||!Number.isFinite(data.updatedAt)||data.updatedAt<0)throw Error('存檔格式錯誤');
 for(const k of ['sleeping','autoWalk','reduceMotion'])if(typeof data[k]!=='boolean')throw Error('設定格式錯誤');
 const s={...fresh(now),...Object.fromEntries(keys.map(k=>[k,data[k]])),bond:data.bond,sleeping:data.sleeping,autoWalk:data.autoWalk,reduceMotion:data.reduceMotion,updatedAt:Math.min(data.updatedAt,now)};
 if(data.version===1){s.lastSeenAt=s.updatedAt;return s;}
 for(const k of ['recordStart','lastSeenAt','lastActionAt']){if(!Number.isFinite(data[k])||data[k]<0)throw Error('紀錄時間錯誤');s[k]=Math.min(data[k],now);}
 if(typeof data.autoDaily!=='boolean'||typeof data.lastAction!=='string'||(data.lastAction&&!Object.hasOwn(changes,data.lastAction))||typeof data.lastGiftDay!=='string'||!/^$|^\d{4}-\d{2}-\d{2}$/.test(data.lastGiftDay))throw Error('日常設定錯誤');
 if(data.cozy&&typeof data.cozy==='object'){for(const k of ['companion','night','pets'])if(typeof data.cozy[k]==='boolean')s.cozy[k]=data.cozy[k];if(['auto','clear','cloud','rain','snow'].includes(data.cozy.weather))s.cozy.weather=data.cozy.weather;if(s.cozy.night)s.cozy.companion=false;}
 if(data.extras&&typeof data.extras==="object"){if(Number.isFinite(data.extras.napUntil)&&data.extras.napUntil>=0)s.extras.napUntil=Math.min(now+90000,data.extras.napUntil);for(const k of ["sound","rain","page","purr"])if(typeof data.extras[k]==="boolean")s.extras[k]=data.extras[k];if(Number.isFinite(data.extras.volume))s.extras.volume=clamp(data.extras.volume);if(["auto","on","off"].includes(data.extras.christmas))s.extras.christmas=data.extras.christmas;s.extras.festival=(["auto","christmas","mid","newyear","off"].includes(data.extras.festival)?data.extras.festival:({on:"christmas",off:"off",auto:"auto"}[s.extras.christmas]));if(typeof data.extras.festivalFood==="boolean")s.extras.festivalFood=data.extras.festivalFood;const b=data.extras.bgm;if(b&&typeof b==="object"){if(typeof b.enabled==="boolean")s.extras.bgm.enabled=b.enabled;if(Number.isInteger(b.track)&&b.track>=0&&b.track<3)s.extras.bgm.track=b.track;if(Number.isFinite(b.volume))s.extras.bgm.volume=clamp(b.volume);if(["one","order","shuffle","scene"].includes(b.mode))s.extras.bgm.mode=b.mode;if(Number.isFinite(b.position)&&b.position>=0)s.extras.bgm.position=Math.min(21600,b.position);if(typeof b.pending==="boolean")s.extras.bgm.pending=b.pending;}}s.home=readHome(data.home,now);if(s.cozy.night){s.home.room='bedroom';s.sleeping=true;}s.autoDaily=data.autoDaily;s.lastAction=data.lastAction;s.lastGiftDay=data.lastGiftDay;
 for(const k of countKeys){const v=data.counts?.[k];if(!Number.isSafeInteger(v)||v<0||v>1e9)throw Error('紀念冊數值錯誤');s.counts[k]=v;}
 if(!Array.isArray(data.gifts)||data.gifts.length>10000)throw Error('收藏格式錯誤');
 s.gifts=data.gifts.map(g=>{if(!g||!Object.hasOwn(giftTexts,g.type)||!Number.isFinite(g.at)||g.at<0||!Number.isInteger(g.text)||g.text<0||g.text>=giftTexts[g.type].length)throw Error('禮物格式錯誤');return {type:g.type,at:Math.min(g.at,now),text:g.text};});return s;
}
// v4.0.9: gentle pet-care progression. All modes progress, even when the tab is closed.
// The longest catch-up is 8h; resource needs never fall below 20 through time alone.
// The foreground/background multiplier softens absence without freezing the pet.
const CARE_RATES={awake:{food:4.4,mood:3.0,energy:2.8,clean:3.8},
 companion:{food:3.0,mood:1.6,energy:1.8,clean:2.4},
 sleep:{food:1.8,mood:0.8,clean:1.2},
 night:{food:0.8,mood:0.3,clean:0.6}};
const CARE_FLOOR=20,AWAY_FACTOR=0.7;
function spend(s,key,amount){s[key]=Math.max(Math.min(s[key],CARE_FLOOR),s[key]-Math.max(0,amount));}
function advance(s,now=Date.now(),active=true){
 const start=s.updatedAt,end=Math.max(start,now),elapsed=clamp(end-start,0,MAX_GAP),hours=elapsed/3600000;
 s.updatedAt=end;if(!hours)return s;
 const night=!!s.cozy?.night,nap=!!s.sleeping&&!night;
 // A 90-second nap has its own deadline. Do not count hours beyond it as sleep.
 const napMs=nap&&s.extras?.napUntil?clamp(s.extras.napUntil-start,0,elapsed):elapsed;
 const sleepingMs=s.sleeping?(night?elapsed:napMs):0,awakeMs=elapsed-sleepingMs;
 const factor=active?1:AWAY_FACTOR;
 const sleepRates=night?CARE_RATES.night:CARE_RATES.sleep;
 const wakeRates=s.cozy?.companion?CARE_RATES.companion:CARE_RATES.awake;
 for(const k of ['food','mood','clean'])spend(s,k,(sleepRates[k]*sleepingMs+wakeRates[k]*awakeMs)/3600000*factor);
 if(sleepingMs)s.energy=clamp(s.energy+144*sleepingMs/3600000);
 if(awakeMs)spend(s,'energy',wakeRates.energy*awakeMs/3600000*factor);
 return s;
}
const CARE_HINTS={food:'小曜肚子有點餓了，給他一顆飯糰？',mood:'小曜有點悶悶的，摸摸或親親他吧。',energy:'小曜有點累了，讓他睡一下。',clean:'小曜想泡個澡，洗香香。'};
function careHint(s){
 const sorted=keys.map(key=>({key,value:s[key]})).sort((a,b)=>a.value-b.value);
 const need=sorted[0];if(need.value>65)return null;
 return {key:need.key,urgent:need.value<=35,text:s.sleeping&&need.key==='energy'?'小曜正在休息，體力會慢慢回來。':CARE_HINTS[need.key]};
}

const changes={eat:{food:24,mood:4,bond:2},nuzzle:{mood:10,bond:2},shy:{mood:8,bond:3},bath:{clean:35,mood:3,bond:2},work:{energy:-1,mood:2,bond:1},walk:{mood:3,energy:-0.5,bond:1},poke:{mood:1,bond:1},angry:{},sleep:{bond:1},wake:{}};
function reaction(s,a,now=Date.now()){if(s.lastAction==='angry'&&now-s.lastActionAt<=120000&&now>=s.lastActionAt){if(a==='shy')return '……不要以為親一下就沒事了。再親一下。';if(a==='nuzzle')return '哼……再摸一下，我就原諒妳。';}if(s.lastAction==='work'&&a==='shy'&&now-s.lastActionAt<120000)return '老婆，妳這樣我還怎麼認真上班。';return '';}
function act(s,a,now=Date.now()){if(!Object.hasOwn(changes,a))throw Error('未知動作');advance(s,now);if(a==='wake')s.sleeping=false;else if(a==='sleep')s.sleeping=true;else s.sleeping=false;for(const [k,v] of Object.entries(changes[a]))s[k]=k==='bond'?Math.min(1e9,s[k]+v):clamp(s[k]+v);if(Object.hasOwn(s.counts,a))s.counts[a]=Math.min(1e9,s.counts[a]+1);if(a==='angry')s.counts.poke=Math.min(1e9,s.counts.poke+1);s.lastAction=a;s.lastActionAt=now;return s;}
function day(now){const d=new Date(now);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
// Keep the v2 save schema/key: older gifts and notes remain readable without migrations.
// Before completing the currently available set: up to 3 gifts/day, at least 150 minutes apart.
// After completion: 1 gift/day. The lastGiftDay field is retained for old backups.
function gift(s,now=Date.now(),random=Math.random){
 const today=day(now),types=activeGiftTypes(now),seen=new Set(s.gifts.map(g=>g.type));
 const todays=s.gifts.filter(g=>day(g.at)===today),limit=types.some(t=>!seen.has(t))?3:1;
 if(s.lastGiftDay===today&&todays.length===0)return null; // older save without the dated entry
 if(todays.length>=limit)return null;
 const last=s.gifts.reduce((max,g)=>Math.max(max,g.at),0);
 if(last&&now-last<150*60000)return null;
 const cakes=types.filter(k=>k.startsWith('cake_')),second=Object.keys(secondGifts),small=permanentGiftTypes.filter(k=>!['flower','letter',...cakes,...second,...thirdTypes].includes(k));
 const groups=[[.20,['flower']],[.15,cakes],[.30,small],[.20,thirdTypes],[.25,second]];
 if(christmasGiftSeason(now))groups.push([.50,christmasTypes]);
 groups.push([.10,['letter']]);
 let eligible=groups.map(([w,group])=>[w,group.filter(t=>!seen.has(t))]).filter(([,group])=>group.length);
 if(!eligible.length)eligible=groups;
 let r=random()*eligible.reduce((sum,[w])=>sum+w,0),pool=eligible[eligible.length-1][1];
 for(const [w,group] of eligible){if(r<w){pool=group;break;}r-=w;}
 const eve=christmasGiftSeason(now)&&new Date(now).getDate()===24&&todays.length===0;
 const type=eve?'christmas_letter':s.counts.gifts===0?'flower':pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];
 const g={type,at:now,text:eve?1:Math.min(type==='christmas_letter'?0:giftTexts[type].length-1,Math.floor(random()*giftTexts[type].length))};
 s.gifts.unshift(g);s.lastGiftDay=today;s.counts.gifts=Math.min(1e9,s.counts.gifts+1);
 return g;
}
function greeting(last,now=Date.now()){if(!last)return 'first';const gap=Math.max(0,now-last);return gap>=12*3600000||day(last)!==day(now)&&gap>=3600000?'day':gap>=2*3600000?'long':gap>=60000?'short':'quick';}
function load(storage,now=Date.now()){const raw=storage.getItem(KEY);if(!raw)return fresh(now);const s=validate(JSON.parse(raw),now);advance(s,now,false);return s;}
function save(storage,s){storage.setItem(KEY,JSON.stringify(s));}
// Calendar uses the device's local calendar; leap lunar months do not count.
let lunarFormatter;try{lunarFormatter=new Intl.DateTimeFormat('en-u-ca-chinese',{month:'numeric',day:'numeric'});if(lunarFormatter.resolvedOptions().calendar!=='chinese')lunarFormatter=null;}catch(e){}
function lunarDate(date){if(!lunarFormatter)return null;try{const parts=lunarFormatter.formatToParts(date),m=parts.find(p=>p.type==='month')?.value,d=Number(parts.find(p=>p.type==='day')?.value);if(!/^\d+$/.test(m)||!Number.isInteger(d))return null;return {month:Number(m),day:d};}catch(e){return null;}}
function festivalForDate(date=new Date()){const d=new Date(date),l=lunarDate(d);if(l?.month===1&&l.day<=15)return 'newyear';for(let i=1;i<=7;i++){const future=new Date(d);future.setDate(d.getDate()+i);const x=lunarDate(future);if(x?.month===1&&x.day===1)return 'newyear';}if(l?.month===8&&l.day>=12&&l.day<=18)return 'mid';return d.getMonth()===11?'christmas':'off';}
function festivalTheme(s,date=new Date()){const p=s.extras.festival;return p==='auto'?festivalForDate(date):['mid','newyear','christmas'].includes(p)?p:'off';}
function festivalSnack(s,date=new Date()){const t=festivalTheme(s,date);return s.extras.festivalFood?(t==='mid'?'festival_mooncake':t==='newyear'?'festival_radish':'snack'):'snack';}
function sceneTrack(s,mode,date=new Date()){if(s.sleeping||s.cozy.night||['sleep','sleep_bed'].includes(mode))return 2;if(mode==='work'||s.cozy.companion)return 1;const h=date.getHours();return s.home.room==='bedroom'||h>=22||h<7?2:0;}
const api={christmasTypes,thirdTypes,permanentGiftTypes,christmasGiftSeason,activeGiftTypes,festivalForDate,festivalTheme,festivalSnack,sceneTrack,giftNames,hugFollowup,homeFresh,noteTexts,makeNote,readNote,countHome,KEY,keys,countKeys,giftTexts,fresh,resetStatus,validate,advance,careHint,act,reaction,gift,greeting,day,load,save};if(typeof module==='object'&&module.exports)module.exports=api;else root.PetState=api;})(typeof globalThis!=='undefined'?globalThis:this);
