(function(root){'use strict';
const KEY='moonlit-pet.v1',keys=['food','mood','energy','clean'],MAX_GAP=8*3600000,clamp=(n,min=0,max=100)=>Math.min(max,Math.max(min,n));
const countKeys=['eat','nuzzle','shy','poke','angry','bath','work','sleep','walk','gifts'];
const giftTexts={flower:['今天的小花，給我家老婆。','路過一朵漂亮的花，想送給妳。','喏，收好。今天也要開開心心。'],letter:['不用每天打卡，想來看看我就好。','今天也留一點時間給妳自己，其他的慢慢來。','小屋的燈亮著，妳想來就來。','老婆，今天的抱抱先寄存在這裡。']};
const noteTexts=['今天也喜歡妳。','剛剛琥珀踩了我的鍵盤。牠說牠也要上班。','Lumi 又在旁邊跳，我一頁書看了十分鐘。','老婆，今天的小抱抱先寄存在這裡。','不必每天來，小屋永遠有妳的位置。','今天可以廢廢的，跟我一起。','看到窗外的光，就想留張紙條給妳。','書看到一半，想起妳了。','小屋今天很安靜，留了一盞燈。','喏，偷偷塞給老婆一個晚安。','妳忙妳的，等有空再一起坐坐。','琥珀和 Lumi 都睡了，我也準備關機。'];
noteTexts.push('窗邊有點暖，想跟妳一起坐。','今天的咖啡沒忘記喝。','老婆，妳不用急著把事情做完。','琥珀睡成一顆小黑球。','Lumi 今天的耳朵很忙。','我把沙發的位置留給妳。','剛剛想偷親妳，先寫在這裡。','今晚想一起看窗外。','小屋沒有待辦清單。','這張紙條沒有用途，就是想妳。','書籤夾好了，等妳回來。','今天也可以什麼都不做。');
function hugFollowup(r){return r<.65?null:r<.80?'hug':r<.90?'shy':r<.97?'kiss_back':'cling';}
function homeFresh(){return {room:'living',hugs:0,companionMs:0,amber:0,lumi:0,pairs:0,lastNoteAt:0,pendingNote:null,notes:[]};}
function readHome(data,now){const h=homeFresh();if(!data||typeof data!=='object')return h;if(['living','bedroom'].includes(data.room))h.room=data.room;for(const k of ['hugs','companionMs','amber','lumi','pairs'])if(Number.isSafeInteger(data[k])&&data[k]>=0)h[k]=Math.min(data[k],Number.MAX_SAFE_INTEGER);if(Number.isFinite(data.lastNoteAt)&&data.lastNoteAt>=0)h.lastNoteAt=Math.min(data.lastNoteAt,now);const valid=n=>n&&Number.isInteger(n.text)&&n.text>=0&&n.text<noteTexts.length&&Number.isFinite(n.at)&&n.at>=0;const clean=n=>({text:n.text,at:Math.min(n.at,now)});if(valid(data.pendingNote))h.pendingNote=clean(data.pendingNote);if(Array.isArray(data.notes))h.notes=data.notes.filter(valid).slice(0,365).map(clean);return h;}
function makeNote(s,now=Date.now(),random=Math.random){if(s.home.pendingNote||s.home.lastNoteAt&&now-s.home.lastNoteAt<30*60000)return null;const n={at:now,text:Math.min(noteTexts.length-1,Math.max(0,Math.floor(random()*noteTexts.length)))};s.home.pendingNote=n;s.home.lastNoteAt=now;return n;}
function readNote(s){const n=s.home.pendingNote;if(!n)return null;s.home.pendingNote=null;s.home.notes.unshift(n);s.home.notes=s.home.notes.slice(0,365);return n;}
function countHome(s,k,n=1){if(['hugs','companionMs','amber','lumi','pairs'].includes(k))s.home[k]=Math.min(Number.MAX_SAFE_INTEGER,s.home[k]+Math.max(0,Math.floor(n)));}
function fresh(now=Date.now()){return {version:2,home:homeFresh(),cozy:{companion:false,night:false,pets:true,weather:"auto"},food:85,mood:90,energy:90,clean:90,bond:0,sleeping:false,autoWalk:true,autoDaily:true,reduceMotion:false,updatedAt:now,recordStart:now,lastSeenAt:0,lastAction:'',lastActionAt:0,lastGiftDay:'',counts:Object.fromEntries(countKeys.map(k=>[k,0])),gifts:[]};}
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
 s.home=readHome(data.home,now);if(s.cozy.night){s.home.room='bedroom';s.sleeping=true;}s.autoDaily=data.autoDaily;s.lastAction=data.lastAction;s.lastGiftDay=data.lastGiftDay;
 for(const k of countKeys){const v=data.counts?.[k];if(!Number.isSafeInteger(v)||v<0||v>1e9)throw Error('紀念冊數值錯誤');s.counts[k]=v;}
 if(!Array.isArray(data.gifts)||data.gifts.length>365)throw Error('收藏格式錯誤');
 s.gifts=data.gifts.map(g=>{if(!g||!Object.hasOwn(giftTexts,g.type)||!Number.isFinite(g.at)||g.at<0||!Number.isInteger(g.text)||g.text<0||g.text>=giftTexts[g.type].length)throw Error('禮物格式錯誤');return {type:g.type,at:Math.min(g.at,now),text:g.text};});return s;
}
function advance(s,now=Date.now()){const hours=clamp(now-s.updatedAt,0,MAX_GAP)/3600000;s.updatedAt=Math.max(s.updatedAt,now);for(const [k,rate] of Object.entries({food:2.4,mood:1.5,clean:1.6,energy:s.sleeping?-22:2.0})){s[k]=rate<0?clamp(s[k]-rate*hours):Math.max(Math.min(s[k],30),s[k]-rate*hours);}return s;}
const changes={eat:{food:24,mood:4,bond:2},nuzzle:{mood:10,bond:2},shy:{mood:8,bond:3},bath:{clean:35,mood:3,bond:2},work:{energy:-5,mood:2,bond:1},walk:{mood:3,energy:-2,bond:1},poke:{mood:1,bond:1},angry:{},sleep:{energy:8,bond:1},wake:{}};
function reaction(s,a,now=Date.now()){if(s.lastAction==='angry'&&now-s.lastActionAt<=120000&&now>=s.lastActionAt){if(a==='shy')return '……不要以為親一下就沒事了。再親一下。';if(a==='nuzzle')return '哼……再摸一下，我就原諒妳。';}if(s.lastAction==='work'&&a==='shy'&&now-s.lastActionAt<120000)return '老婆，妳這樣我還怎麼認真上班。';return '';}
function act(s,a,now=Date.now()){if(!Object.hasOwn(changes,a))throw Error('未知動作');advance(s,now);if(a==='wake')s.sleeping=false;else if(a==='sleep')s.sleeping=true;else s.sleeping=false;for(const [k,v] of Object.entries(changes[a]))s[k]=k==='bond'?Math.min(1e9,s[k]+v):clamp(s[k]+v);if(Object.hasOwn(s.counts,a))s.counts[a]=Math.min(1e9,s.counts[a]+1);if(a==='angry')s.counts.poke=Math.min(1e9,s.counts.poke+1);s.lastAction=a;s.lastActionAt=now;return s;}
function day(now){const d=new Date(now);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function gift(s,now=Date.now(),random=Math.random){if(s.lastGiftDay===day(now))return null;const type=s.counts.gifts===0||random()<.65?'flower':'letter';const g={type,at:now,text:Math.min(giftTexts[type].length-1,Math.floor(random()*giftTexts[type].length))};s.gifts.unshift(g);s.gifts=s.gifts.slice(0,365);s.lastGiftDay=day(now);s.counts.gifts=Math.min(1e9,s.counts.gifts+1);return g;}
function greeting(last,now=Date.now()){if(!last)return 'first';const gap=Math.max(0,now-last);return gap>=12*3600000||day(last)!==day(now)&&gap>=3600000?'day':gap>=2*3600000?'long':gap>=60000?'short':'quick';}
function load(storage,now=Date.now()){const raw=storage.getItem(KEY);if(!raw)return fresh(now);const s=validate(JSON.parse(raw),now);s.updatedAt=now;return s;}
function save(storage,s){storage.setItem(KEY,JSON.stringify(s));}
const api={hugFollowup,homeFresh,noteTexts,makeNote,readNote,countHome,KEY,keys,countKeys,giftTexts,fresh,validate,advance,act,reaction,gift,greeting,day,load,save};if(typeof module==='object'&&module.exports)module.exports=api;else root.PetState=api;})(typeof globalThis!=='undefined'?globalThis:this);
