(function(){
"use strict";
var $=function(s,e){return (e||document).querySelector(s)};
var N=window.NoorNative||null;
var Q=window.QM, AD=window.ADHKAR||[];
var rd=null;
function loadQ(cb){if(window.QURAN)return cb();var sc=document.createElement("script");sc.src="quran.js";sc.onload=cb;sc.onerror=function(){toast("تعذّر تحميل المصحف")};document.head.appendChild(sc)}
var AR="٠١٢٣٤٥٦٧٨٩";
function ar(n){return String(n).replace(/\d/g,function(d){return AR[d]})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

var RECITERS=[
 ["Alafasy_128kbps","مشاري العفاسي"],["Husary_128kbps","محمود خليل الحصري"],["Minshawy_Murattal_128kbps","محمد صديق المنشاوي"],
 ["Abdul_Basit_Murattal_64kbps","عبد الباسط عبد الصمد"],["MaherAlMuaiqly128kbps","ماهر المعيقلي"],["Abdurrahmaan_As-Sudais_64kbps","عبد الرحمن السديس"],
 ["Saood_ash-Shuraym_128kbps","سعود الشريم"],["Abu_Bakr_Ash-Shaatree_128kbps","أبو بكر الشاطري"],["Hudhaify_128kbps","علي الحذيفي"],
 ["Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net","أحمد العجمي"],["Muhammad_Ayyoub_128kbps","محمد أيوب"],["Muhammad_Jibreel_128kbps","محمد جبريل"],
 ["Salah_Al_Budair_128kbps","صلاح البدير"],["Hani_Rifai_64kbps","هاني الرفاعي"],["Mohammad_al_Tablaway_128kbps","محمد الطبلاوي"]
];
var ADHANS=["أذان الحرم المكي","أذان الحرم المدني","عبد الباسط عبد الصمد","محمد رفعت","نصر الدين طوبار","مصطفى إسماعيل","محمود خليل الحصري","محمود علي البنا"];
var PNAMES={fajr:"الفجر",dhuhr:"الظهر",asr:"العصر",maghrib:"المغرب",isha:"العشاء"};
var CITIES=[["القاهرة",30.0444,31.2357],["الجيزة",30.0131,31.2089],["الإسكندرية",31.2001,29.9187],["المنصورة",31.0409,31.3785],["طنطا",30.7865,31.0004],["أسيوط",27.1809,31.1837],["الأقصر",25.6872,32.6396],["أسوان",24.0889,32.8998],["بورسعيد",31.2653,32.3019],["الإسماعيلية",30.5965,32.2715],["السويس",29.9668,32.5498],["شرم الشيخ",27.9158,34.33],["مكة المكرمة",21.4225,39.8262],["المدينة المنورة",24.4672,39.6111],["الرياض",24.7136,46.6753],["جدة",21.4858,39.1925],["دبي",25.2048,55.2708],["الكويت",29.3759,47.9774],["الدوحة",25.2854,51.531],["عمّان",31.9454,35.9284],["الدار البيضاء",33.5731,-7.5898],["الجزائر",36.7538,3.0588],["تونس",36.8065,10.1815]];
var THEMES=[["green","#17392f","أخضر"],["night","#141a2b","ليلي"],["gold","#4a3818","ذهبي"],["blue","#1a435f","أزرق"],["rose","#4b2339","وردي"],["paper","#f6f0e0","ورقي"]];
var BASIC=["سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ","أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ","لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ","اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ","لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ","سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ","حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ","رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ"];

var DEF={mode:"auto",theme:"green",layout:"cards",fs:26,qfs:32,qmode:"page",mdata:false,mstyle:"classic",mzoom:1,mdim:30,reciter:0,last:null,bm:[],custom:[],counts:{},hidden:{},day:"",mig:0,tasbih:{i:0,c:{}},gps:null,
 city:0,lat:30.0444,lon:31.2357,method:"egypt",offs:{fajr:0,dhuhr:0,asr:0,maghrib:0,isha:0},
 adhanOn:{fajr:true,dhuhr:true,asr:true,maghrib:true,isha:true},adhanVoice:{fajr:1,dhuhr:2,asr:2,maghrib:2,isha:2},
 dhikr:{on:false,every:60,start:480,end:1320,cats:{basic:true,morning:true,custom:true,sleep:false}},
 track:{on:true,off:15},pray:{},
 zk:{cash:"",goldG:"",silverG:"",trade:"",recv:"",debt:"",basis:"gold",gp:"",sp:""}};
var S;
try{S=JSON.parse(localStorage.getItem("noor")||"null")}catch(e){S=null}
S=merge(DEF,S||{});
function merge(a,b){var o={};for(var k in a){var v=a[k];if(v&&typeof v=="object"&&!Array.isArray(v))o[k]=merge(v,(b&&b[k])||{});else o[k]=(b&&b[k]!==undefined)?b[k]:v}for(var k2 in (b||{}))if(!(k2 in o))o[k2]=b[k2];return o}
function todayKey(){var d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
function dayCheck(){var t=todayKey();if(S.day!==t){S.day=t;S.counts={};S.hidden={};try{localStorage.setItem("noor",JSON.stringify(S))}catch(e){}}}
if(!S.mig||S.mig<4){if(S.fs===24)S.fs=26;if(S.qfs===30)S.qfs=32;if(!S.mig||S.mig<3)S.adhanVoice={fajr:1,dhuhr:1,asr:1,maghrib:1,isha:1};S.qmode="page";try{S.bm=(S.bm||[]).filter(function(b){return b&&+b[0]>=1&&+b[0]<=114&&+b[1]>=1}).map(function(b){return [+b[0],+b[1],pageOf(+b[0],+b[1])]})}catch(e){S.bm=[]}try{S.bm=(function(a,seen){var o=[];for(var i=0;i<a.length;i++){var k=a[i][0]+":"+a[i][1];if(!seen[k]){seen[k]=1;o.push(a[i])}}return o})(S.bm,{})}catch(e){}S.mig=4;try{localStorage.setItem("noor",JSON.stringify(S))}catch(e){}}
function sysDark(){try{if(N&&N.isDark)return !!N.isDark()}catch(e){}return window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches}
function effDark(){return S.mode=="night"||(S.mode=="auto"&&sysDark())}
function effTheme(){if(!effDark())return "paper";return S.theme=="paper"?"green":S.theme}
window.noorSys=function(){if(S.mode=="auto")render()};
window.noorKeepState=function(){try{return cur().v=="reader"}catch(e){return false}};
function save(){localStorage.setItem("noor",JSON.stringify(S));pushNative()}

var nav=[{v:"home"}];
function cur(){return nav[nav.length-1]}
function go(v,p){var o={v:v};if(p)for(var k in p)o[k]=p[k];nav.push(o);render()}
function tab(v){nav=[{v:v}];render()}
window.noorBack=function(){
 if($(".sheet")){closeSheet();return true}
 if(nav.length>1){nav.pop();render();return true}
 if(cur().v!="home"){tab("home");return true}
 return false;
};
function toast(t){var d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},2200)}

/* ---------- prayer ---------- */
function todayTimes(d){
 var t=Prayer.dayTimes(d||new Date(),S.lat,S.lon,S.method),o={};
 ["fajr","sunrise","dhuhr","asr","maghrib","isha"].forEach(function(k){var x=new Date(t[k]);x.setMinutes(x.getMinutes()+(S.offs[k]||0));o[k]=x});
 return o;
}
function hm(d){var h=d.getHours(),m=d.getMinutes(),s=h>=12?"م":"ص";h=h%12||12;return ar(h)+":"+ar(("0"+m).slice(-2))+" "+s}
function nextPrayer(){
 var now=new Date(),keys=["fajr","dhuhr","asr","maghrib","isha"];
 for(var day=0;day<2;day++){var d=new Date();d.setDate(d.getDate()+day);var t=todayTimes(d);
  for(var i=0;i<keys.length;i++)if(t[keys[i]]>now)return{k:keys[i],t:t[keys[i]]}}
}
function hijri(){try{return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura",{day:"numeric",month:"long",year:"numeric"}).format(new Date())}catch(e){return""}}

/* ---------- native sync ---------- */
function dhikrPool(){
 var p=[],c=S.dhikr.cats;
 if(c.basic)p=p.concat(BASIC);
 if(c.morning&&AD[0]&&0<(window.MORE_START||0))AD[0].items.forEach(function(i){if(i.t.length<260)p.push(i.t)});
 if(c.sleep){[1,2].forEach(function(ix){if(AD[ix]&&ix<(window.MORE_START||0))AD[ix].items.forEach(function(i){if(i.t.length<260)p.push(i.t)})})}
 if(c.custom)S.custom.forEach(function(i){p.push(i.t)});
 // deterministic shuffle so it alternates between different adhkar
 var seed=7,r=function(){seed=(seed*9301+49297)%233280;return seed/233280};
 for(var i=p.length-1;i>0;i--){var j=Math.floor(r()*(i+1));var x=p[i];p[i]=p[j];p[j]=x}
 return p;
}
var pt;function pushNative(){clearTimeout(pt);pt=setTimeout(doPush,600)}
function doPush(){
 if(!N)return;
 var times=[],keys=["fajr","dhuhr","asr","maghrib","isha"],now=Date.now();
 for(var day=0;day<30;day++){var d=new Date();d.setDate(d.getDate()+day);var t=todayTimes(d);
  keys.forEach(function(k){if(S.adhanOn[k]&&t[k].getTime()>now)times.push({t:t[k].getTime(),name:PNAMES[k],voice:S.adhanVoice[k]})})}
 var tt=[];var off=S.track.off||15;
 if(S.track.on){for(var day=0;day<2;day++){var dd=new Date();dd.setDate(dd.getDate()+day);var tx=todayTimes(dd);
  keys.forEach(function(k){var at=tx[k].getTime()+off*60000;if(at>now)tt.push({k:k,n:PNAMES[k],d:dkey(dd),t:at})})}}
 var cfg={dhikr:{on:S.dhikr.on,intervalMin:S.dhikr.every,startMin:S.dhikr.start,endMin:S.dhikr.end,pool:dhikrPool()},adhanTimes:times,trackTimes:tt};
 try{N.saveConfig(JSON.stringify(cfg))}catch(e){}
}

/* ---------- audio ---------- */
var aud=new Audio();aud.preload="auto";
var play=null; // {s,a}
function pad(n,l){n=String(n);while(n.length<l)n="0"+n;return n}
function ayUrl(s,a){return "https://everyayah.com/data/"+RECITERS[S.reciter][0]+"/"+pad(s,3)+pad(a,3)+".mp3"}
function playAyah(s,a){
 play={s:s,a:a};aud.src=ayUrl(s,a);
 var pr=aud.play();if(pr&&pr.catch)pr.catch(function(){toast("التلاوة تحتاج إنترنت");stopAyah()});
 S.last={s:s,a:a};localStorage.setItem("noor",JSON.stringify(S));
 markPlaying();updatePlayer();
}
function stopAyah(){aud.pause();play=null;markPlaying();updatePlayer()}
aud.onended=function(){
 if(!play)return;var sur=Q.s[play.s-1];ensureV(play.a+2);
 if(play.a<sur.c){playAyah(play.s,play.a+1);var el=$("#v"+play.a);if(el&&el.scrollIntoView)el.scrollIntoView({block:"center",behavior:"smooth"})}else stopAyah();
};
aud.onerror=function(){if(play){toast("تعذّر تشغيل التلاوة. تحتاج إنترنت");stopAyah()}};
function markPlaying(){
 document.querySelectorAll(".v.play").forEach(function(e){e.classList.remove("play")});
 if(play&&cur().v=="reader"&&cur().s==play.s){var e=$("#v"+play.a);if(e)e.classList.add("play")}
}
function updatePlayer(){
 var p=$(".player");if(!p)return;
 if(!play){p.classList.remove("on");return}
 p.classList.add("on");
 $(".player .t").innerHTML="سورة "+esc(Q.s[play.s-1].name)+" - آية "+ar(play.a)+"<br><span class=mut>"+esc(RECITERS[S.reciter][1])+"</span>";
}

/* ---------- views ---------- */
var main,hdr,navEl;
function shell(){
 document.body.dataset.theme=effTheme();document.body.dataset.layout=S.layout;document.body.dataset.mstyle=S.mstyle||"classic";
 document.documentElement.style.setProperty("--fs",S.fs+"px");document.documentElement.style.setProperty("--qfs",S.qfs+"px");
 $("#app").innerHTML='<header></header><main></main><div class="player"><button data-a="pprev">⏮</button><div class="t"></div><button data-a="ptoggle">⏸</button><button data-a="pnext">⏭</button><button data-a="pstop">✕</button></div><nav></nav>';
 hdr=$("header");main=$("main");navEl=$("nav");
}
var TABS=[["home","home","الرئيسية"],["adhkar","beads","الأذكار"],["quran","book","المصحف"],["prayer","mosque","الصلاة"],["settings","gear","الإعدادات"]];
function root(v){return {reader:"quran",listen:"quran",dhikrlist:"adhkar",custom:"adhkar",qibla:"prayer",mosques:"prayer",track:"prayer",zakat:"prayer",radio:"home",tasbih:"adhkar"}[v]||v}
function render(){
 dayCheck();shell();var c=cur();
 var titles={home:"نور",adhkar:"الأذكار",quran:"المصحف الشريف",prayer:"مواقيت الصلاة والأذان",settings:"الإعدادات",custom:"أذكاري",dhikrlist:c.name||"",reader:c.s?"سورة "+Q.s[c.s-1].name:"",listen:c.s?"تلاوة سورة "+Q.s[c.s-1].name:"الاستماع للتلاوة",qibla:"اتجاه القبلة",mosques:"أقرب مسجد",radio:"إذاعة القرآن الكريم",tasbih:"السبحة الإلكترونية",track:"متابعة الصلوات",zakat:"حساب الزكاة"};
 hdr.innerHTML=(nav.length>1?'<button data-a="back">›</button>':"")+"<h1>"+esc(titles[c.v]||"")+"</h1>"+(c.v=="home"?"<span class=mut>"+hijri()+"</span>":"")+'<button data-a="mode" title="الوضع">'+ico(effDark()?"moon":"sun")+"</button>";
 navEl.innerHTML=TABS.map(function(t){return '<button data-t="'+t[0]+'" class="'+(root(c.v)==t[0]?"on":"")+'">'+ico(t[1])+"<span>"+t[2]+"</span></button>"}).join("");
 var fn=V[c.v];fn(c);updatePlayer();
 try{if(N&&N.keepOn)N.keepOn(c.v=="reader")}catch(e){}
 if(c.v!="qibla"&&qRun){try{if(N&&N.stopCompass)N.stopCompass()}catch(e){}qRun=false}
 main.scrollTop=0;
}
var V={};
V.home=function(){
 var np=nextPrayer(),t=todayTimes(),city=esc(CITIES[S.city]?CITIES[S.city][0]:"موقع مخصص");
 var h='<div class="hero"><div class="hero-top"><span class="hero-city">'+city+'</span><span class="hero-date">الصلاة القادمة</span></div>'+
  '<div class="hero-name" id=npn>'+(np?PNAMES[np.k]:"")+'</div>'+
  '<div class="hero-time"><span id=npt>'+(np?hm(np.t):"")+'</span><span class="hero-left" id=npc></span></div>'+
  '<div class="hero-row">'+["fajr","dhuhr","asr","maghrib","isha"].map(function(k){return '<div class="hero-cell'+(np&&np.k==k?" on":"")+'"><span>'+PNAMES[k]+'</span><b>'+hm(t[k])+'</b></div>'}).join("")+'</div></div>';
 h+='<div class="quick">'+
  '<button class="qb" data-a="open" data-v="qibla">'+ico("compass")+'<span>القبلة</span></button>'+
  '<button class="qb" data-a="open" data-v="tasbih">'+ico("beads")+'<span>السبحة</span></button>'+
  '<button class="qb" data-a="open" data-v="radio">'+ico("radio")+'<span>الراديو</span></button>'+
  '<button class="qb" data-a="open" data-v="mosques">'+ico("location")+'<span>أقرب مسجد</span></button></div>';
 h+='<div class="grid">'+
  (window.MORE_START>0?'<button class=tile data-a="open" data-v="dhikrlist" data-id="0">'+ico("moon")+'<span>أذكار الصباح والمساء</span></button>':'<div class="card mut">ملفات الأذكار غير مرفقة بهذا المصدر.</div>')+
  (AD[window.MORE_START+1]?'<button class=tile data-a="open" data-v="dhikrlist" data-id="'+(window.MORE_START+1)+'">'+ico("moon")+'<span>أدعية من القرآن الكريم</span></button>':'')+
  '<button class=tile data-t="quran">'+ico("book")+'<span>المصحف</span></button>'+
  '<button class=tile data-a="open" data-v="tasbih">'+ico("beads")+'<span>سبحة إلكترونية</span></button></div>';
 if(S.last)h+='<div class=card><h3>أكمل القراءة</h3><div class="row sp"><span>سورة '+esc(Q.s[S.last.s-1].name)+' · آية '+ar(S.last.a)+'</span><button class="btn sm" data-a="read" data-s="'+S.last.s+'" data-ay="'+S.last.a+'">متابعة</button></div></div>';
 var pool=BASIC.concat(AD[0]&&0<(window.MORE_START||0)?AD[0].items.filter(function(i){return i.t.length<200}).map(function(i){return i.t}):[]);
 var d=new Date(),idx=(d.getFullYear()*400+d.getMonth()*31+d.getDate()+d.getHours())%pool.length;
 h+='<div class=card><h3>ذكر الساعة</h3><div class=dh style="--fs:'+Math.min(S.fs,26)+'px">'+esc(pool[idx])+'</div></div>';
 h+='<div class="card ded">صدقة جارية عن ابني وأبي وأمي  وكل حرف يُتلى ويُذكر في ميزان حسناتهما<div class=mut style="margin-top:8px;font-size:16px">تم إنتاج التطبيق بواسطة محمد صادق</div></div>';
 main.innerHTML=h;
 tickHome();
};
var tk;function tickHome(){
 clearInterval(tk);var f=function(){
  if(cur().v!="home"){clearInterval(tk);return}
  var np=nextPrayer();if(!np)return;var ms=np.t-new Date(),m=Math.floor(ms/60000),hh=Math.floor(m/60);
  var e=$("#npc");if(e)e.textContent="· بعد "+(hh?ar(hh)+" س ":"")+ar(m%60)+" د";
 };f();tk=setInterval(f,30000);
}
V.adhkar=function(){
 var h='<div class=list>';
 if((window.MORE_START||0)>0)h+='<div class=it data-a="open" data-v="dhikrlist" data-id="0"><span>🌅 أذكار الصباح والمساء</span><span class=mut>‹</span></div>';else h+='<div class="card mut">ملفات أذكار الصباح والمساء غير مرفقة بهذا المصدر. راجع THIRD_PARTY.md.</div>';
 h+='<div class=it data-a="open" data-v="custom"><span>✨ أذكاري (أضف وعدّل)</span><span class=mut>'+ar(S.custom.length)+' ‹</span></div>';
 h+='<div class=it data-a="open" data-v="tasbih"><span>📿 السبحة والتسبيح</span><span class=mut>عدّاد ‹</span></div>';
 if(window.MORE_START!=null&&AD[window.MORE_START+1]){h+='<div class=it data-a="open" data-v="dhikrlist" data-id="'+(window.MORE_START+1)+'"><span>📖 أدعية من القرآن الكريم</span><span class=mut>‹</span></div>'}
 h+='<input class=search id=sq placeholder="ابحث في الأذكار" style="margin:10px 0">';
 h+='<div id=cl>'+AD.map(function(c,i){return (i==0||(window.MORE_START!=null&&i>=window.MORE_START))?"":'<div class=it data-a="open" data-v="dhikrlist" data-id="'+i+'"><span>'+esc(c.name)+'</span><span class=mut>'+ar(c.items.length)+' ‹</span></div>'}).join("")+'</div></div>';
 main.innerHTML=h;
 $("#sq").oninput=function(){
  var q=this.value.trim(),out="";
  if(!q){$("#cl").innerHTML=AD.map(function(c,i){return i==0?"":'<div class=it data-a="open" data-v="dhikrlist" data-id="'+i+'"><span>'+esc(c.name)+'</span><span class=mut>'+ar(c.items.length)+' ‹</span></div>'}).join("");return}
  AD.forEach(function(c,i){if(c.name.indexOf(q)>=0)out+='<div class=it data-a="open" data-v="dhikrlist" data-id="'+i+'"><span>'+esc(c.name)+'</span><span class=mut>‹</span></div>'});
  $("#cl").innerHTML=out||'<div class=mut style="padding:14px">لا نتائج</div>';
 };
};
V.dhikrlist=function(c){
 var cat=AD[c.id];if(!cat){main.innerHTML="<div class=card>ملفات الأذكار غير مرفقة بهذا المصدر. راجع THIRD_PARTY.md للحصول على معلومات المصدر والترخيص.</div>";return}var h="";var t=todayKey();var hid=0,shown=0;
 cat.items.forEach(function(it,i){if(S.hidden[c.id+"_"+i]===t)hid++});
 if(c.id==0)h+='<div class="card mut">هذه الأذكار تُقال صباحًا ومساءً. اضغط على الدائرة لعدّ التكرار، ولمّا تظهر علامة ✓ اضغط عليها يختفي الذكر من القائمة.</div>';
 if(hid)h+='<button class="btn ghost" data-a="showall" data-id="'+c.id+'" style="width:100%;margin-bottom:10px">إظهار المخفي ('+ar(hid)+')</button>';
 cat.items.forEach(function(it,i){
  var key=c.id+"_"+i;if(S.hidden[key]===t)return;shown++;
  var done=S.counts[key]!==undefined?S.counts[key]:it.c;
  h+='<div class="card dh'+(cat.q?" qq":"")+'"><div class=tx>'+esc(it.t)+'</div><div class="row sp" style="margin-top:8px"><span class=mut>التكرار: '+ar(it.c)+'</span><button class="cnt'+(done==0?" done":"")+'" data-a="count" data-key="'+key+'" data-n="'+it.c+'">'+(done==0?"✓":ar(done))+'</button><button class=\"btn sm ghost\" data-a=\"dhide\" data-key=\"'+key+'\">›</button></div></div>';
 });
 if(!shown)h+='<div class="card" style="text-align:center;line-height:2;font-size:20px">تمّت أذكار هذا الباب ✓<div class=mut>سترجع تلقائيًا غدًا.</div></div>';
 if(shown)h+='<button class="btn ghost" data-a="resetc" data-id="'+c.id+'" style="width:100%">إعادة العدّاد</button>';
 main.innerHTML=h;
};
V.custom=function(){
 var t=todayKey(),hid=0,shown=0;
 var h='<button class=btn data-a="addc" style="width:100%;margin-bottom:12px">+ إضافة ذكر جديد</button>';
 if(!S.custom.length)h+='<div class="empty">'+ico("beads")+'<div>لا توجد أذكار بعد.</div><div>أضف ما تحب، وستظهر أيضًا في إشعارات الذكر الدورية.</div></div>';
 S.custom.forEach(function(it,i){if(S.hidden["c_"+i]===t)hid++});
 if(hid)h+='<button class="btn ghost" data-a="showall" data-id="c" style="width:100%;margin-bottom:10px">إظهار المخفي ('+ar(hid)+')</button>';
 S.custom.forEach(function(it,i){
  var key="c_"+i;if(S.hidden[key]===t)return;shown++;
  var done=S.counts[key]!==undefined?S.counts[key]:it.c;
  h+='<div class="card dh"><div class=tx>'+esc(it.t)+'</div><div class="row sp" style="margin-top:8px"><span><button class="btn sm ghost" data-a="editc" data-i="'+i+'">تعديل</button> <button class="btn sm danger" data-a="delc" data-i="'+i+'">حذف</button></span><button class="cnt'+(done==0?" done":"")+'" data-a="count" data-key="'+key+'" data-n="'+it.c+'">'+(done==0?"✓":ar(done))+'</button><button class=\"btn sm ghost\" data-a=\"dhide\" data-key=\"'+key+'\">›</button></div></div>';
 });
 if(S.custom.length&&!shown)h+='<div class="card" style="text-align:center;line-height:2;font-size:20px">تمّت أذكارك ✓<div class=mut>سترجع تلقائيًا غدًا.</div></div>';
 main.innerHTML=h;
};
function sheet(html){closeSheet();var d=document.createElement("div");d.className="sheet";d.innerHTML="<div>"+html+"</div>";d.onclick=function(e){if(e.target==d)closeSheet()};document.body.appendChild(d)}
function closeSheet(){var s=$(".sheet");if(s)s.remove()}
function editC(i){
 var it=i>=0?S.custom[i]:{t:"",c:1};
 sheet('<h3 style="color:var(--acc)">'+(i>=0?"تعديل الذكر":"ذكر جديد")+'</h3><label>النص</label><textarea id=ct>'+esc(it.t)+'</textarea><label>عدد التكرار</label><input id=cc type=number min=1 value="'+it.c+'"><div class=row style="margin-top:14px"><button class=btn data-a="savec" data-i="'+i+'" style="flex:1">حفظ</button><button class="btn ghost" data-a="closes">إلغاء</button></div>');
}
// ---------------- Quran text search ----------------
var QSX=null;
function qn(s,drop){
 var out="";
 for(var i=0;i<s.length;i++){
  var c=s.charCodeAt(i);
  if(c==0x0670){if(!drop)out+="ا";continue}
  if((c>=0x0610&&c<=0x061A)||(c>=0x064B&&c<=0x065F)||(c>=0x06D6&&c<=0x06ED)||c==0x0640)continue;
  if(c==0x0622||c==0x0623||c==0x0625||c==0x0671){out+="ا";continue}
  if(c==0x0649){out+="ي";continue}
  if(c==0x0629){out+="ه";continue}
  if(c==0x0621)continue;
  out+=s[i];
 }
 return out;
}
function qbuild(){
 if(QSX)return QSX;
 QSX={a:[],b:[],s:[],n:[]};
 for(var s=1;s<=114;s++){
  var arr=QURAN.s[s-1].a;
  for(var a=1;a<=arr.length;a++){QSX.a.push(qn(arr[a-1],false));QSX.b.push(qn(arr[a-1],true));QSX.s.push(s);QSX.n.push(a)}
 }
 return QSX;
}
function qsnippet(raw,words){
 var kept=[],map=[];
 for(var i=0;i<raw.length;i++){
  var c=raw.charCodeAt(i);
  if(c==0x0670||(c>=0x0610&&c<=0x061A)||(c>=0x064B&&c<=0x065F)||(c>=0x06D6&&c<=0x06ED)||c==0x0640||c==0x0621)continue;
  var ch=raw[i];
  if(c==0x0622||c==0x0623||c==0x0625||c==0x0671)ch="ا";
  else if(c==0x0649)ch="ي";
  else if(c==0x0629)ch="ه";
  kept.push(ch);map.push(i);
 }
 var t=kept.join(""),hit=-1,wlen=0;
 for(var w=0;w<words.length;w++){var k=t.indexOf(words[w]);if(k>=0){hit=k;wlen=words[w].length;break}}
 if(hit<0)return esc(raw.length>170?raw.slice(0,170)+"…":raw);
 var st=map[hit],en=map[Math.min(map.length-1,hit+wlen-1)]+1;
 var from=Math.max(0,st-45),to=Math.min(raw.length,en+65);
 return (from>0?"… ":"")+esc(raw.slice(from,st))+'<mark>'+esc(raw.slice(st,en))+'</mark>'+esc(raw.slice(en,to))+(to<raw.length?" …":"");
}
function qrun(q){
 q=(q||"").trim();
 if(q.length<2)return {n:0,items:[]};
 var idx=qbuild();
 var wa=qn(q,false).split(/\s+/).filter(Boolean),wb=qn(q,true).split(/\s+/).filter(Boolean);
 if(!wa.length)return {n:0,items:[]};
 var items=[],total=0;
 for(var i=0;i<idx.a.length;i++){
  var A=idx.a[i],B=idx.b[i],ok=true,okb=true;
  for(var w=0;w<wa.length;w++){if(A.indexOf(wa[w])<0){ok=false;break}}
  if(!ok){for(var w2=0;w2<wb.length;w2++){if(B.indexOf(wb[w2])<0){okb=false;break}}}
  if(ok||okb){total++;if(items.length<80)items.push(i)}
 }
 return {n:total,items:items,words:wb};
}
function qresHtml(q){
 if(!window.QURAN)return '<div class="mut" style="margin-top:12px">جارٍ تحميل نص المصحف…</div>';
 var r=qrun(q);
 if(!r.n)return '<div class="empty">'+ico("book")+'<div>لا توجد نتائج.</div><div>جرّب كلمة واحدة، أو بدون ال التعريف.</div></div>';
 var h='<div class="mut" style="margin:6px 2px 10px">'+ar(r.n)+' نتيجة'+(r.n>80?" · أول ٨٠ فقط":"")+'</div>';
 h+='<div class=list>';
 for(var k=0;k<r.items.length;k++){
  var i=r.items[k],s=QSX.s[i],a=QSX.n[i],raw=QURAN.s[s-1].a[a-1];
  h+='<div class="it sr" data-a="sgo" data-s="'+s+'" data-ay="'+a+'"><div class="row sp"><span class="num">'+ar(s)+':'+ar(a)+'</span><span class="mut">سورة '+esc(Q.s[s-1].name)+' · صفحة '+ar(pageOf(s,a))+'</span></div><div class="tx">'+qsnippet(raw,r.words)+'</div></div>';
 }
 return h+'</div>';
}
// ---------------- tafsir ----------------
var TFS=[
 {k:"jalalayn",n:"تفسير الجلالين",bundled:true},
 {k:"saadi",n:"تفسير السعدي",bundled:true},
 {k:"ar-tafsir-ibn-kathir",n:"تفسير ابن كثير",mb:89.8},
 {k:"ar-tafsir-al-tabari",n:"تفسير الطبري",mb:61.4},
 {k:"ar-tafseer-al-qurtubi",n:"تفسير القرطبي",mb:74.4},
 {k:"ar-tafsir-al-baghawi",n:"تفسير البغوي",mb:38.6},
 {k:"ar-tafseer-tahrir-al-tanwir",n:"التحرير والتنوير",mb:79.6},
 {k:"ar-tafsir-al-wasit",n:"تفسير الوسيط",mb:18.1},
 {k:"ru-tafseer-al-saddi",n:"تفسير السعدي (روسي)",mb:11.0}
];
var TFC={},TFBUSY={};
function tfByKey(k){for(var i=0;i<TFS.length;i++)if(TFS[i].k==k)return TFS[i];return TFS[0]}
function tfArr(e){return e.bundled?(window["TF_"+e.k.toUpperCase()]||null):(TFC[e.k]||null)}
function tfClean(t){
 t=String(t||"").replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'");
 return t.replace(/\s+/g," ").trim();
}
function tfLoadBundled(e,cb){
 if(tfArr(e)){cb(null);return}
 var sc=document.createElement("script");
 sc.src="tf/"+e.k+".js";
 sc.onload=function(){cb(tfArr(e)?null:"err")};
 sc.onerror=function(){cb("err")};
 document.head.appendChild(sc);
}
function tfLoadSurah(e,s,cb){
 if(e.bundled){tfLoadBundled(e,function(err){cb(err)});return}
 if(!TFC[e.k])TFC[e.k]={};
 if(TFC[e.k][s]){cb(null);return}
 var txt="";
 try{txt=(N&&N.tfRead)?N.tfRead(e.k,s):""}catch(x){txt=""}
 if(!txt){cb("missing");return}
 try{
  var raw=JSON.parse(txt),arr=[];
  for(var i=0;i<raw.length;i++){arr[(+raw[i].ayah||i+1)-1]=tfClean(raw[i].text)}
  TFC[e.k][s]=arr;cb(null);
 }catch(x){cb("bad")}
}
function tfCount(k){try{return (N&&N.tfCount)?N.tfCount(k):0}catch(e){return 0}}
function tfSize(e){return e.mb?("تنزيل "+ar(String(e.mb).replace(".",","))+" ميجا"):"داخل التطبيق"}
function tfSurahList(){
 var h='<input class=search id=tfs placeholder="ابحث باسم السورة أو رقمها"><div class=list id=tfl></div>';
 return h;
}
function tfDrawSurahs(q){
 var el=$("#tfl");if(!el)return;
 el.innerHTML=Q.s.filter(function(s){return !q||s.name.indexOf(q)>=0||String(s.n)==q}).map(function(s){
  return '<div class="it" data-a="tfopen" data-s="'+s.n+'"><span><span class=num>'+ar(s.n)+'</span> &nbsp;'+esc(s.name)+'</span><span class=mut>'+ar(s.c)+' آية</span></div>'}).join("");
}
function tfAyahs(e,s,from){
 if(!window.QURAN)return '<div class="mut">جارٍ تحميل نص المصحف…</div>';
 var n=from||0,arr=tfArr(e),out="",cnt=0;
 var total=Q.s[s-1].c;
 for(var a=n+1;a<=total&&cnt<12;a++){
  var tx="";
  if(e.bundled){tx=arr?(arr[gidx(s,a)]||""):""}
  else{var sa=(TFC[e.k]||{})[s];tx=sa?(sa[a-1]||""):""}
  out+='<div class=tcard><div class=tref>سورة '+esc(Q.s[s-1].name)+' · آية '+ar(a)+'</div><div class=tay>'+esc(QURAN.s[s-1].a[a-1])+'</div><div class=ttx>'+(tx?esc(tx):'<span class=mut>لا يوجد تفسير منفصل لهذه الآية في هذه النسخة.</span>')+'</div></div>';
  cnt=a;
 }
 if(cnt<total)out+='<button class="btn ghost" style="width:100%;margin:6px 0 14px" data-a="tfmore" data-n="'+cnt+'">عرض الآيات التالية</button>';
 return out;
}
window.tfProgress=function(k,d,f){var e=$("#tfp");if(e)e.textContent="محمّل "+ar(d)+" من ١١٤ سورة"+(f?(" · فشل "+ar(f)):"");};
window.tfDone=function(k,d,f){toast(f?("تم التنزيل، وفشلت "+ar(f)+" سورة. جرّب التنزيل تاني لإكمالها."):"تم تنزيل التفسير كاملًا");if(S.tfE==k)render();};
function tfBody(){
 var e=tfByKey(S.tfE||"jalalayn"),s=S.tfS?+S.tfS:0;
 var h='<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">';
 TFS.forEach(function(x){
  var st=x.bundled?"":(tfCount(x.k)>=114?" ✓":"");
  h+='<button class="chip '+(x.k==e.k?"on":"")+'" data-a="tfe" data-k="'+x.k+'">'+esc(x.n)+st+'</button>';
 });
 h+='</div>';
 if(!s){
  h+='<div class="card"><div class="mut" style="line-height:1.8">'+esc(e.n)+' · '+(e.bundled?'مضمّن داخل التطبيق ويعمل بدون إنترنت.':'غير محمّل بعد. نزّله مرة واحدة ليعمل بدون إنترنت.')+'</div>';
  if(!e.bundled){
   var c=tfCount(e.k);
   h+='<div class=row style="margin-top:10px;gap:8px;flex-wrap:wrap"><button class=btn data-a="tfd" data-k="'+e.k+'">'+tfSize(e)+'</button>'+(c?'<button class="btn ghost" data-a="tfdel" data-k="'+e.k+'">مسح</button>':'')+'</div>';
   h+='<div class=mut id=tfp style="margin-top:8px">'+(c?('محمّل: '+ar(c)+' من ١١٤ سورة'):'')+'</div>';
  }
  h+='</div>';
  h+=tfSurahList();
  return h;
 }
 var total=Q.s[s-1].c;
 h+='<div class="row sp" style="margin-bottom:8px"><button class="btn sm ghost" data-a="tfback">‹ كل السور</button><div class=mut>'+esc(e.n)+' · سورة '+esc(Q.s[s-1].name)+'</div></div>';
 h+='<div id=tfbody>'+tfAyahs(e,s,0)+'</div>';
 return h;
}

V.quran=function(c){
 if((c.tab=="q"||c.tab=="t")&&!window.QURAN)loadQ(function(){render()});
 var h='<div class=row style="margin-bottom:10px"><button class="chip '+((c.tab||"s")=="s"?"on":"")+'" data-a="qtab" data-tab="s">السور</button><button class="chip '+(c.tab=="j"?"on":"")+'" data-a="qtab" data-tab="j">الأجزاء</button><button class="chip '+(c.tab=="b"?"on":"")+'" data-a="qtab" data-tab="b">العلامات ('+ar(S.bm.length)+')</button><button class="chip '+((c.tab||"s")=="q"?"on":"")+'" data-a="qtab" data-tab="q">بحث</button><button class="chip '+((c.tab||"s")=="t"?"on":"")+'" data-a="qtab" data-tab="t">تفسير</button></div>';
 if(c.tab=="j"){h+='<div class=list>'+Q.juz.map(function(j,i){return '<div class=it data-a="read" data-s="'+j[0]+'" data-ay="'+j[1]+'"><span>الجزء '+ar(i+1)+'</span><span class=mut>سورة '+esc(Q.s[j[0]-1].name)+' · '+ar(j[1])+'</span></div>'}).join("")+'</div>'}
else if(c.tab=="b"){h+='<div class=list>'+(S.bm.length?S.bm.map(function(b,i){var pg=b[2]||pageOf(b[0],b[1]);return '<div class=it data-a="bmgo" data-s="'+b[0]+'" data-ay="'+b[1]+'" data-p="'+pg+'"><span>سورة '+esc(Q.s[b[0]-1].name)+' · آية '+ar(b[1])+'</span><span class=mut>صفحة '+ar(pg)+' ‹</span></div>'}).join(""):'<div class="empty">'+ico("book")+'<div>لا توجد علامات بعد.</div><div>افتح المصحف، وفي وضع الصفحات اضغط "علامة" لحفظ الصفحة والآية هنا.</div></div>')+'</div>'}
 else if(c.tab=="q"){
  h+='<input class=search id=qsq placeholder="ابحث في آيات القرآن (كلمة أو أكثر)"><div id=qsr></div>';
 }
 else if(c.tab=="t"){ h+=tfBody(); }
 else{
  h+='<input class=search id=qs placeholder="ابحث باسم السورة أو رقمها"><div class=list id=sl></div>';
 }
 main.innerHTML=h;
 if(!c.tab||c.tab=="s"){
  var draw=function(q){$("#sl").innerHTML=Q.s.filter(function(s){return !q||s.name.indexOf(q)>=0||String(s.n)==q}).map(function(s){return '<div class=it data-a="read" data-s="'+s.n+'"><span><span class=num>'+ar(s.n)+'</span> &nbsp;'+esc(s.name)+'</span><span class=mut>'+(s.type=="Meccan"?"مكية":"مدنية")+' · '+ar(s.c)+' آية</span></div>'}).join("")};
  draw("");$("#qs").oninput=function(){draw(this.value.trim())};
 }
 if(c.tab=="q"){
  var qi=$("#qsq"),tm=null;
  if(qi){
   if(S.tfQ){qi.value=S.tfQ;var r0=$("#qsr");if(r0)r0.innerHTML=qresHtml(S.tfQ)}
   qi.oninput=function(){var v=this.value;clearTimeout(tm);tm=setTimeout(function(){var r=$("#qsr");if(r)r.innerHTML=qresHtml(v)},180)};
  }
 }
 if(c.tab=="t"){
  if(S.tfS){
   var e0=tfByKey(S.tfE||"jalalayn"),b0=$("#tfbody");
   if(b0&&!b0.dataset.l){b0.dataset.l="1";
    tfLoadSurah(e0,+S.tfS,function(err){
     var b=$("#tfbody");if(!b)return;
     if(err){b.innerHTML='<div class="tfcard"><div class=mut>'+(err=="missing"?"هذه السورة غير محمّلة. نزّل التفسير أولًا من الشاشة السابقة.":"تعذّر تحميل التفسير. جرّب تاني.")+'</div></div>';return}
     b.innerHTML=tfAyahs(e0,+S.tfS,0);
    });
   }
  } else {
   tfDrawSurahs("");var ti=$("#tfs");if(ti)ti.oninput=function(){tfDrawSurahs(this.value.trim())};
  }
 }
};
V.listen=function(c){
 var s=Q.s[c.s-1],h='<div class=sura-h>سورة '+esc(s.name)+'</div>';
 if(c.s!=1&&c.s!=9)h+='<div class=basmala>بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>';
 h+='<div class=qtext id=qt><span class=mut>جارٍ التحميل...</span></div>';
 if(c.s<114)h+='<button class="btn" style="width:100%;margin-top:14px" data-a="lnext" data-s="'+(c.s+1)+'">السورة التالية ›</button>';
 main.innerHTML=h;rd=null;
 var target=c.ay||1;
 S.last={s:c.s,a:target};localStorage.setItem("noor",JSON.stringify(S));
 loadQ(function(){
  if(cur()!==c)return;
  rd={s:c.s,n:0,t:QURAN.s[c.s-1].a};
  $("#qt").innerHTML="";
  ensureV(Math.max(40,target+20));
  if(target>1){setTimeout(function(){var e=$("#v"+target);if(e)e.scrollIntoView({block:"center"})},60)}
  main.onscroll=function(){if(rd&&rd.n<rd.t.length&&main.scrollTop+main.clientHeight>main.scrollHeight-1500)ensureV(rd.n+40)};
  markPlaying();
 });
};
function ensureV(upto){
 if(!rd||rd.n>=rd.t.length)return;
 var end=Math.min(upto,rd.t.length),h="",qt=$("#qt");if(!qt)return;
 for(var a=rd.n+1;a<=end;a++){var bm=false,sx=rd.s;for(var k=0;k<S.bm.length;k++)if(S.bm[k][0]==sx&&S.bm[k][1]==a)bm=true;
  h+='<span class="v'+(bm?" bm":"")+'" id="v'+a+'" data-a="verse" data-ay="'+a+'">'+esc(rd.t[a-1])+' <span class=vn>﴿'+ar(a)+'﴾</span></span> '}
 rd.n=end;qt.insertAdjacentHTML("beforeend",h);
}
V.prayer=function(){
 var t=todayTimes(),np=nextPrayer();
 var h=qrow()+'<div class=card><div class=mut>'+esc(CITIES[S.city]?CITIES[S.city][0]:"موقع مخصص")+' · '+hijri()+'</div>';
 ["fajr","sunrise","dhuhr","asr","maghrib","isha"].forEach(function(k){h+='<div class="pt'+(np&&np.k==k?" next":"")+'"><span>'+(k=="sunrise"?"الشروق":PNAMES[k])+'</span><span>'+hm(t[k])+'</span></div>'});
 h+='</div><div class=card><h3>الأذان</h3><div class="mut" style="margin-bottom:6px">يعمل بدون إنترنت. اختر الصوت لكل صلاة واضغط ▶ للتجربة.</div>';
 ["fajr","dhuhr","asr","maghrib","isha"].forEach(function(k){
  h+='<div style="padding:10px 0;border-bottom:1px solid var(--line)"><div class="row sp"><span style="font-size:19px">'+PNAMES[k]+'</span><label class=sw><input type=checkbox data-a="aon" data-k="'+k+'" '+(S.adhanOn[k]?"checked":"")+'><i></i></label></div>'+
  '<div class=row style="margin-top:6px"><select data-a="avoice" data-k="'+k+'">'+ADHANS.map(function(n,i){return '<option value="'+(i+1)+'"'+(S.adhanVoice[k]==i+1?" selected":"")+'>'+ar(i+1)+' - '+esc(n)+'</option>'}).join("")+'</select><button class="btn sm" data-a="aplay" data-k="'+k+'">▶</button></div></div>';
 });
 h+='<button class="btn ghost" style="margin-top:12px;width:100%" data-a="astop">إيقاف الصوت</button></div>';
 h+='<div class="row" style="gap:10px;margin-bottom:14px"><button class="btn ghost" style="flex:1" data-a="open" data-v="track">'+ico("check")+' متابعة الصلوات</button><button class="btn ghost" style="flex:1" data-a="open" data-v="zakat">'+ico("book")+' حساب الزكاة</button></div>';
 h+='<div class=card><h3>الموقع وطريقة الحساب</h3><label>المدينة</label><select data-a="city">'+CITIES.map(function(c,i){return '<option value="'+i+'"'+(S.city==i?" selected":"")+'>'+c[0]+'</option>'}).join("")+'<option value="-1"'+(S.city<0?" selected":"")+'>إحداثيات مخصصة</option></select>'+
  (S.city<0?'<div class=grid><div><label>خط العرض</label><input type=number step=0.0001 data-a="lat" value="'+S.lat+'"></div><div><label>خط الطول</label><input type=number step=0.0001 data-a="lon" value="'+S.lon+'"></div></div>':"")+
  '<label>طريقة الحساب</label><select data-a="method">'+Object.keys(Prayer.METHODS).map(function(k){return '<option value="'+k+'"'+(S.method==k?" selected":"")+'>'+Prayer.METHODS[k].n+'</option>'}).join("")+'</select>'+
  '<label>تعديل بالدقائق (لو تحب تقدّم أو تؤخر موعدًا)</label><div class=grid style="grid-template-columns:repeat(5,1fr)">'+["fajr","dhuhr","asr","maghrib","isha"].map(function(k){return '<div style="text-align:center"><div class=mut style="font-size:12px">'+PNAMES[k]+'</div><input type=number data-a="off" data-k="'+k+'" value="'+(S.offs[k]||0)+'" style="padding:6px;text-align:center"></div>'}).join("")+'</div>'+
  '<div class=mut style="margin-top:8px">المواعيد محسوبة داخل التطبيق بدون إنترنت. قارنها بمواعيد مسجدك ووقّت التعديل إن لزم.</div></div>';
 main.innerHTML=h;
};
function hmVal(m){return pad(Math.floor(m/60),2)+":"+pad(m%60,2)}
function parseHM(v){var p=v.split(":");return (+p[0])*60+(+p[1])}
V.settings=function(){
 var h='<div class=card><h3>الشكل</h3><label>الوضع</label><div class=chips>'+[["day","☀️ نهاري"],["night","🌙 ليلي"],["auto","📱 حسب الجهاز"]].map(function(l){return '<button class="chip'+(S.mode==l[0]?" on":"")+'" data-a="setmode" data-m="'+l[0]+'">'+l[1]+'</button>'}).join("")+'</div><label>ألوان الوضع الليلي</label><div class=themes>'+THEMES.filter(function(t){return t[0]!="paper"}).map(function(t){return '<button data-a="theme" data-th="'+t[0]+'" class="'+(S.theme==t[0]?"on":"")+'" style="background:'+t[1]+';color:'+(t[0]=="paper"?"#222":"#fff")+'">'+t[2]+'</button>'}).join("")+'</div>'+
  '<label>شكل القوائم</label><div class=chips>'+[["cards","بطاقات"],["list","قائمة"],["compact","مدمج"]].map(function(l){return '<button class="chip'+(S.layout==l[0]?" on":"")+'" data-a="layout" data-l="'+l[0]+'">'+l[1]+'</button>'}).join("")+'</div>'+
  '<label>حجم خط الأذكار: '+ar(S.fs)+'</label><input type=range min=16 max=40 value="'+S.fs+'" data-a="fs">'+
  '<label>حجم خط المصحف: '+ar(S.qfs)+'</label><input type=range min=20 max=50 value="'+S.qfs+'" data-a="qfs"></div>';
 h+='<div class=card><h3>القارئ</h3><select data-a="reciter">'+RECITERS.map(function(r,i){return '<option value="'+i+'"'+(S.reciter==i?" selected":"")+'>'+r[1]+'</option>'}).join("")+'</select><div class=mut style="margin-top:6px">التلاوة آية آية تحتاج إنترنت. باقي التطبيق يعمل بدون إنترنت.</div></div>';
 h+=mushafCard();
 var d=S.dhikr;
 h+='<div class=card><h3>إشعارات الذكر</h3><div class="row sp"><span>تفعيل الإشعارات الدورية</span><label class=sw><input type=checkbox data-a="don" '+(d.on?"checked":"")+'><i></i></label></div>'+
  '<label>التكرار</label><div class=chips>'+[[60,"كل ساعة"],[120,"كل ساعتين"],[180,"كل ٣ ساعات"]].map(function(x){return '<button class="chip'+(d.every==x[0]?" on":"")+'" data-a="every" data-m="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>'+
  '<div class=grid><div><label>من الساعة</label><input type=time data-a="dstart" value="'+hmVal(d.start)+'"></div><div><label>إلى الساعة</label><input type=time data-a="dend" value="'+hmVal(d.end)+'"></div></div>'+
  '<label>الأذكار التي تتبدل في الإشعارات</label><div class=chips>'+[["basic","تسبيح واستغفار"],["morning","أذكار الصباح والمساء"],["sleep","النوم والاستيقاظ"],["custom","أذكاري"]].map(function(x){return '<button class="chip'+(d.cats[x[0]]?" on":"")+'" data-a="dcat" data-c="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>'+
  '<div class=row style="margin-top:12px"><button class="btn sm" data-a="tdhikr">جرّب إشعار ذكر</button><button class="btn sm ghost" data-a="tadhan">جرّب إشعار أذان</button><button class="btn sm ghost" data-a="notifset">إعدادات الإشعارات</button></div></div>';
 h+=diagCard();
 h+='<div class=card><h3>عن التطبيق والمصادر</h3><div class=mut style="line-height:1.9">تم إنتاج التطبيق بواسطة محمد صادق.<br>نور: بدون إعلانات وبدون تتبّع. لا يرسل أي بيانات عنك.<br>نص المصحف: عثماني من <a href="https://tanzil.net" target="_blank">Tanzil.net</a> (يُحفظ كما هو مع الإسناد).<br>مصدر الأذكار: «حصن المسلم» للقحطاني عبر مشروع Adhkar-json؛ بيانات الأذكار غير مرفقة بهذا المصدر العام لعدم وجود رخصة إعادة توزيع واضحة.<br>التلاوات: من everyayah.com (تحتاج إنترنت).<br>الأذان: ثمانية أصوات، كلها تسجيلات متداولة وحقوقها لأصحابها، ولم نجد لها ترخيصًا صريحًا للتوزيع، فلا تُوصف بأنها مرخّصة، وأُضيفت بناءً على طلب صاحب التطبيق:<br>١) أذان الحرم المكي وأذان الحرم المدني: تسجيلات متداولة على الإنترنت.<br>٢) عبد الباسط عبد الصمد: من مجموعة adhan-mp3 على GitHub (github.com/Kiwifu/adhan-mp3).<br>٣) محمد رفعت، نصر الدين طوبار، مصطفى إسماعيل، محمود خليل الحصري، محمود علي البنا: من مجموعة «oldadhan» على archive.org (archive.org/details/oldadhan).خط المصحف: Amiri (رخصة OFL).<br>صور صفحات المصحف: مصحف المدينة النبوية كما تنشره صفحة مجمع الملك فهد لطباعة المصحف الشريف، ويسمح باستخدامها في البرمجيات والمواقع مجانًا داخل المملكة وخارجها.<br></div></div>';
 main.innerHTML=h;
};

/* ---------- events ---------- */
document.addEventListener("click",function(e){
 var t=e.target.closest("[data-t]");if(t){tab(t.dataset.t);return}
 var el=e.target.closest("[data-a]");if(!el)return;
 var a=el.dataset.a,d=el.dataset;
 switch(a){
  case "back":window.noorBack();break;
  case "open":go(d.v,{id:+d.id,name:d.id!==undefined&&AD[+d.id]?AD[+d.id].name:""});break;
  case "tick":tasbihTick();break;
  case "tpick":S.tasbih.i=+d.i;save();render();break;
  case "treset":{S.tasbih.c[S.tasbih.i]=0;save();var e=$("#tn");if(e)e.textContent=ar(0);toast("تم التصفير");break}
  case "findm":mAsk();break;
  case "widen":mStart((MQ.r||1200)*2);break;
  case "tm":markP(dkey(new Date()),d.k,!isDone(dkey(new Date()),d.k));break;
  case "allow":if(N&&N.requestLocation)N.requestLocation();else toast("تحديد الموقع يعمل داخل التطبيق");break;
  case "appset":if(N&&N.openAppSettings)N.openAppSettings();break;
  case "locset":if(N&&N.openLocationSettings)N.openLocationSettings();break;
  case "gmaps":if(N&&N.openUrl)N.openUrl("https://www.google.com/maps/search/"+encodeURIComponent("مسجد")+"/@"+(MQ.la||0)+","+(MQ.lo||0)+",15z");break;
  case "map":if(N&&N.openMap)N.openMap(+d.la,+d.lo,d.nm);break;
  case "rtoggle":radioToggle();break;
  case "ropen":if(N&&N.openUrl)N.openUrl("https://misrquran.gov.eg/home");break;
  case "opennotif":if(N&&N.openNotifSettings)N.openNotifSettings();break;
  case "exactalarm":if(N&&N.openExactSettings)N.openExactSettings();break;
  case "battery":if(N&&N.askIgnoreBattery)N.askIgnoreBattery();break;
  case "testadhan":if(N&&N.testAdhan)N.testAdhan(S.adhanVoice.fajr);else toast("التجربة تعمل داخل التطبيق");break;
  case "stopadhan":if(N&&N.stopAdhanPlayback)N.stopAdhanPlayback();break;
  case "read":stopAyahIf(d.s);go("reader",{s:+d.s,ay:d.ay?+d.ay:1});break;
  case "qtab":nav[nav.length-1].tab=d.tab;render();break;
  case "verse":{var ay=+d.ay,s=cur().s,bm=S.bm.some(function(b){return b[0]==s&&b[1]==ay});
   sheet('<h3 style="color:var(--acc)">سورة '+esc(Q.s[s-1].name)+' · آية '+ar(ay)+'</h3><div class=row style="flex-wrap:wrap;gap:8px"><button class=btn data-a="pv" data-s="'+s+'" data-ay="'+ay+'">▶ استمع من هنا</button><button class="btn ghost" data-a="bmk" data-s="'+s+'" data-ay="'+ay+'">'+(bm?"إزالة العلامة":"علامة")+'</button><button class="btn ghost" data-a="cpy" data-s="'+s+'" data-ay="'+ay+'">نسخ</button><button class="btn ghost" data-a="tfsgo" data-s="'+s+'" data-ay="'+ay+'">تفسير</button></div>');break}
  case "pv":closeSheet();playAyah(+d.s,+d.ay);break;
  case "bmk":closeSheet();var i=-1;S.bm.forEach(function(b,k){if(b[0]==d.s&&b[1]==d.ay)i=k});if(i>=0)S.bm.splice(i,1);else S.bm.push([+d.s,+d.ay,pageOf(+d.s,+d.ay)]);save();render();break;
  case "cpy":closeSheet();var tx=window.QURAN?QURAN.s[d.s-1].a[d.ay-1]:"";try{navigator.clipboard.writeText(tx);toast("تم النسخ")}catch(x){toast("تعذّر النسخ")}break;
  case "ptoggle":if(aud.paused){aud.play()}else aud.pause();el.textContent=aud.paused?"▶":"⏸";break;
  case "pstop":stopAyah();break;
  case "pnext":if(play){var s2=Q.s[play.s-1];if(play.a<s2.c)playAyah(play.s,play.a+1)}break;
  case "pprev":if(play&&play.a>1)playAyah(play.s,play.a-1);break;
  case "count":{var k=d.key,n=+d.n,c=S.counts[k]!==undefined?S.counts[k]:n;if(c>0){c--;S.counts[k]=c;localStorage.setItem("noor",JSON.stringify(S));el.textContent=c==0?"✓":ar(c);if(c==0)el.classList.add("done");if(navigator.vibrate)navigator.vibrate(c==0?60:15)}else{S.hidden[k]=todayKey();localStorage.setItem("noor",JSON.stringify(S));if(navigator.vibrate)navigator.vibrate(30);toast("تم إخفاء الذكر");var st=main.scrollTop;render();main.scrollTop=st}break}
  case "showall":{var pre=d.id=="c"?"c_":d.id+"_";for(var kh in S.hidden)if(kh.indexOf(pre)===0)delete S.hidden[kh];for(var kc in S.counts)if(kc.indexOf(pre)===0)delete S.counts[kc];localStorage.setItem("noor",JSON.stringify(S));render();break}
  case "resetc":{for(var kk in S.counts)if(kk.indexOf(d.id+"_")==0)delete S.counts[kk];for(var kh2 in S.hidden)if(kh2.indexOf(d.id+"_")==0)delete S.hidden[kh2];localStorage.setItem("noor",JSON.stringify(S));render();break}
  case "addc":editC(-1);break;
  case "editc":editC(+d.i);break;
  case "closes":closeSheet();break;
  case "savec":{var tx2=$("#ct").value.trim(),cc=Math.max(1,+$("#cc").value||1);if(!tx2){toast("اكتب نص الذكر");break}var ix=+d.i;if(ix>=0)S.custom[ix]={t:tx2,c:cc};else S.custom.push({t:tx2,c:cc});save();closeSheet();render();break}
  case "delc":if(confirm("حذف هذا الذكر؟")){S.custom.splice(+d.i,1);save();render()}break;
  case "aplay":{var v=S.adhanVoice[d.k];if(N)N.playAdhan(v);else toast("المعاينة تعمل داخل التطبيق");break}
  case "astop":if(N)N.stopAdhan();break;
  case "mpg":mGo(PG.p+(+d.d));break;
  case "mretry":{mMsg(PG.p,"loading");mFetch(PG.p);break}
  case "mdatayes":S.mdata=true;save();mRender();break;
  case "mlisten":{var f1=firstOnPage(PG.p);go("listen",{s:f1.s,ay:f1.a});break}
  case "lnext":go("listen",{s:+d.s,ay:1});break;
  case "qmode":break;
  case "mstyle":S.mstyle=d.m;save();render();break;
  case "mzoom":S.mzoom=S.mzoom>=2?1:Math.round((S.mzoom+0.5)*10)/10;save();render();break;
  case "mdim":S.mdim=Math.max(0,Math.min(70,+d.v||0));save();mRender();break;
  case "mdimcyc":S.mdim=(S.mdim>=60?0:S.mdim+20);save();mRender();break;
  case "mbm":{var f0=firstOnPage(PG.p);var i0=-1;S.bm.forEach(function(b,k){if(b[0]==f0.s&&b[1]==f0.a)i0=k});if(i0>=0){S.bm.splice(i0,1);toast("تمت إزالة العلامة")}else{S.bm.push([f0.s,f0.a,PG.p]);toast("تم حفظ العلامة")}save();mRender();break}
  case "mjump":tab("quran");break;
  case "mdlall":{try{if(N&&N.mushafDownloadAll){N.mushafDownloadAll();toast("بدأ التنزيل")}else toast("التنزيل يعمل داخل التطبيق")}catch(e){}break}
  case "mclear":{try{if(N&&N.mushafClear){N.mushafClear();toast("تم مسح الصفحات المحمّلة")}}catch(e){}break}
  case "bmgo":go("reader",{s:+d.s,ay:+d.ay,p:+d.p,hl:1});break;
  case "sgo":S.tfQ="";go("reader",{s:+d.s,ay:+d.ay,p:pageOf(+d.s,+d.ay),hl:1});break;
  case "tfe":S.tfE=d.k;S.tfS=0;save();render();break;
  case "tfopen":S.tfS=+d.s;save();render();break;
  case "tfback":S.tfS=0;save();render();break;
  case "tfmore":{var e2=tfByKey(S.tfE||"jalalayn"),b2=$("#tfbody");if(b2)b2.insertAdjacentHTML("beforeend",tfAyahs(e2,+S.tfS,+d.n));break}
  case "tfd":{try{if(N&&N.tfDownload){N.tfDownload(d.k);toast("بدأ التنزيل، يمكنك متابعة القراءة")}else toast("التنزيل يعمل داخل التطبيق")}catch(x){}break}
  case "tfdel":{try{if(N&&N.tfClear)N.tfClear(d.k);delete TFC[d.k];toast("تم مسح التفسير المحمّل");render()}catch(x){}break}
  case "tfsgo":{S.tfE=S.tfE||"jalalayn";S.tfS=+d.s;closeSheet();tab("quran");nav[nav.length-1].tab="t";render();break}
  case "dhide":{S.hidden[d.key]=todayKey();save();render();toast("تم، واختفى الذكر من القائمة");break}
  case "dshowall":{for(var kk3 in S.hidden)delete S.hidden[kk3];save();render();break}
  case "theme":S.theme=d.th;if(S.mode=="day")S.mode="night";save();render();break;
  case "mode":S.mode=effDark()?"day":"night";save();render();break;
  case "setmode":S.mode=d.m;save();render();break;
  case "layout":S.layout=d.l;save();render();break;
  case "every":S.dhikr.every=+d.m;save();render();break;
  case "dcat":S.dhikr.cats[d.c]=!S.dhikr.cats[d.c];save();render();break;
  case "tdhikr":{var p=dhikrPool();if(N){N.testDhikr(p[0]||BASIC[0])}else toast("الإشعارات تعمل داخل التطبيق");break}
  case "tadhan":if(N)N.testAdhan(S.adhanVoice.fajr);else toast("الإشعارات تعمل داخل التطبيق");break;
  case "notifset":if(N)N.openNotifSettings();break;
 }
});
document.addEventListener("change",function(e){
 var el=e.target.closest("[data-a]");if(!el)return;var a=el.dataset.a,d=el.dataset;
 switch(a){
  case "aon":S.adhanOn[d.k]=el.checked;save();break;
  case "mdata":S.mdata=el.checked;save();break;
  case "avoice":S.adhanVoice[d.k]=+el.value;save();if(N)N.playAdhan(+el.value);break;
  case "city":S.city=+el.value;if(S.city>=0){S.lat=CITIES[S.city][1];S.lon=CITIES[S.city][2]}save();render();break;
  case "lat":S.lat=+el.value;save();break;
  case "lon":S.lon=+el.value;save();break;
  case "method":S.method=el.value;save();render();break;
  case "off":S.offs[d.k]=+el.value||0;save();break;
  case "reciter":S.reciter=+el.value;save();break;
  case "don":S.dhikr.on=el.checked;save();if(el.checked&&N&&!N.canNotify())N.askNotify();break;
  case "dstart":S.dhikr.start=parseHM(el.value);save();break;
  case "dend":S.dhikr.end=parseHM(el.value);save();break;
  case "trakon":S.track.on=el.checked;save();break;
  case "zbase":S.zk.basis=el.value;try{localStorage.setItem("noor",JSON.stringify(S))}catch(e){};zCalc();break;
 }
});
document.addEventListener("input",function(e){
 var el=e.target.closest("[data-a]");if(!el)return;
 if(el.dataset.a=="fs"){S.fs=+el.value;document.documentElement.style.setProperty("--fs",S.fs+"px");localStorage.setItem("noor",JSON.stringify(S))}
 if(el.dataset.a=="qfs"){S.qfs=+el.value;document.documentElement.style.setProperty("--qfs",S.qfs+"px");localStorage.setItem("noor",JSON.stringify(S))}
 if(el.dataset.a=="zk"){S.zk[el.dataset.k]=el.value;try{localStorage.setItem("noor",JSON.stringify(S))}catch(e){};zCalc()}
});
function stopAyahIf(s){if(play&&play.s!=+s)stopAyah()}
window.adhanEnded=function(){};
render();setTimeout(pushNative,1500);
if(N&&!N.canNotify())setTimeout(function(){try{N.askNotify()}catch(e){}},1500);
window.__noor={S:S,render:render,go:go,tab:tab};

/* ==================== v1.6 additions ==================== */

function ico(n){
 var M={
  home:'<path d="M3.6 10.6 12 3.9l8.4 6.7V20a1 1 0 0 1-1 1h-4.9v-5.5H9.5V21H4.6a1 1 0 0 1-1-1z" fill="currentColor" fill-opacity=".13" stroke="none"/><path d="M3.6 10.6 12 3.9l8.4 6.7"/><path d="M5.6 9.2V20a1 1 0 0 0 1 1h10.8a1 1 0 0 0 1-1V9.2"/><path d="M9.6 21v-5.2h4.8V21"/>',
  beads:'<circle cx="12" cy="4.4" r="1.9" fill="currentColor" fill-opacity=".8" stroke="none"/><circle cx="17.4" cy="6.6" r="1.9" fill="currentColor" fill-opacity=".8" stroke="none"/><circle cx="19.6" cy="12" r="1.9" fill="currentColor" fill-opacity=".8" stroke="none"/><circle cx="17.4" cy="17.4" r="1.9" fill="currentColor" fill-opacity=".8" stroke="none"/><circle cx="12" cy="19.6" r="1.9" fill="currentColor" fill-opacity=".8" stroke="none"/><circle cx="6.6" cy="17.4" r="1.9" fill="currentColor" fill-opacity=".8" stroke="none"/><circle cx="4.4" cy="12" r="1.9" fill="currentColor" fill-opacity=".8" stroke="none"/><circle cx="6.6" cy="6.6" r="1.9" fill="currentColor" fill-opacity=".8" stroke="none"/><path d="M12 21.6v1.2"/>',
  book:'<path d="M12 6.2C10.4 4.9 7.9 4.3 4.6 4.3v12.9c3.3 0 5.8.6 7.4 2 1.6-1.4 4.1-2 7.4-2V4.3c-3.3 0-5.8.6-7.4 1.9z" fill="currentColor" fill-opacity=".13" stroke="none"/><path d="M12 6.2v12.9"/><path d="M4.6 4.3v12.9c3.3 0 5.8.6 7.4 2 1.6-1.4 4.1-2 7.4-2V4.3c-3.3 0-5.8.6-7.4 1.9C10.4 4.9 7.9 4.3 4.6 4.3z"/>',
  mosque:'<path d="M12 2.6c2.1 2.5 3.2 4.2 3.2 5.7a3.2 3.2 0 0 1-6.4 0c0-1.5 1.1-3.2 3.2-5.7z" fill="currentColor" fill-opacity=".22" stroke="none"/><path d="M12 2.6c2.1 2.5 3.2 4.2 3.2 5.7a3.2 3.2 0 0 1-6.4 0c0-1.5 1.1-3.2 3.2-5.7z"/><path d="M5.8 21v-7.2a6.2 6.2 0 0 1 12.4 0V21"/><path d="M3.4 21h17.2"/><path d="M3.4 21v-8.2"/><path d="M20.6 21v-8.2"/>',
  compass:'<circle cx="12" cy="12" r="8.8"/><path d="M15.9 8.1l-2.4 5.4-5.4 2.4 2.4-5.4z" fill="currentColor" fill-opacity=".22" stroke="none"/><path d="M15.9 8.1l-2.4 5.4-5.4 2.4 2.4-5.4z"/><path d="M12 3.2v1.2M12 19.6v1.2M3.2 12h1.2M19.6 12h1.2"/>',
  radio:'<rect x="3" y="8.6" width="18" height="11.4" rx="2.4" fill="currentColor" fill-opacity=".13" stroke="none"/><rect x="3" y="8.6" width="18" height="11.4" rx="2.4"/><path d="M7.6 8.6 16.8 4.8"/><circle cx="8.2" cy="14.3" r="2.3"/><path d="M13.4 12.6h4.8M13.4 16.2h4.8"/>',
  gear:'<path d="M4 7.4h6.2M14.6 7.4H20"/><circle cx="12.4" cy="7.4" r="2.2" fill="currentColor" fill-opacity=".18"/><circle cx="12.4" cy="7.4" r="2.2"/><path d="M4 16.6h4.2M12.6 16.6H20"/><circle cx="10.4" cy="16.6" r="2.2" fill="currentColor" fill-opacity=".18"/><circle cx="10.4" cy="16.6" r="2.2"/>',
  location:'<path d="M12 21.3c4.2-4.4 6.4-7.7 6.4-10.6a6.4 6.4 0 1 0-12.8 0c0 2.9 2.2 6.2 6.4 10.6z" fill="currentColor" fill-opacity=".14" stroke="none"/><path d="M12 21.3c4.2-4.4 6.4-7.7 6.4-10.6a6.4 6.4 0 1 0-12.8 0c0 2.9 2.2 6.2 6.4 10.6z"/><circle cx="12" cy="10.6" r="2.5"/>',
  moon:'<path d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11z" fill="currentColor" fill-opacity=".14" stroke="none"/><path d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11z"/>',
  sun:'<circle cx="12" cy="12" r="4.2" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="12" r="4.2"/><path d="M12 2.4v2M12 19.6v2M2.4 12h2M19.6 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/>',
  play:'<path d="M8.4 5.6 18.6 12 8.4 18.4z" fill="currentColor" fill-opacity=".22"/><path d="M8.4 5.6 18.6 12 8.4 18.4z"/>',
  pause:'<rect x="8" y="5.4" width="2.9" height="13.2" rx="1.3" fill="currentColor" stroke="none"/><rect x="13.1" y="5.4" width="2.9" height="13.2" rx="1.3" fill="currentColor" stroke="none"/>',
  stop:'<rect x="6.4" y="6.4" width="11.2" height="11.2" rx="2.6" fill="currentColor" stroke="none"/>',
  map:'<path d="M9.2 3.6 3.6 5.8v14.6l5.6-2.2 5.6 2.2 5.6-2.2V3.6l-5.6 2.2z" fill="currentColor" fill-opacity=".12"/><path d="M9.2 3.6 3.6 5.8v14.6l5.6-2.2 5.6 2.2 5.6-2.2V3.6l-5.6 2.2z"/><path d="M9.2 3.6v14.6M14.8 5.8v14.6"/>',
  refresh:'<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20.4 4.4v4.8h-4.8"/>',
  search:'<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20.4 20.4"/>',
  warn:'<path d="M12 3.8 21 20H3z" fill="currentColor" fill-opacity=".14"/><path d="M12 3.8 21 20H3z"/><path d="M12 9.6v4.4M12 17.1h.01"/>',
  external:'<path d="M14 4h6v6"/><path d="M20 4 11.5 12.5"/><path d="M19 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5H10"/>',
  chev:'<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
  check:'<path d="M4.8 12.6 9.6 17.4 19.2 6.6"/>',
  bell:'<path d="M6.4 17.4V11a5.6 5.6 0 0 1 11.2 0v6.4z" fill="currentColor" fill-opacity=".14"/><path d="M6.4 17.4V11a5.6 5.6 0 0 1 11.2 0v6.4z"/><path d="M4.4 17.4h15.2"/><path d="M10 20.4a2.2 2.2 0 0 0 4 0"/>'
 };
 return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(M[n]||"")+'</svg>';
}

function qrow(){
 return '<div class="quick q3">'+
  '<button class="qb" data-a="open" data-v="qibla">'+ico("compass")+'<span>القبلة</span></button>'+
  '<button class="qb" data-a="open" data-v="mosques">'+ico("location")+'<span>أقرب مسجد</span></button>'+
  '<button class="qb" data-a="open" data-v="radio">'+ico("radio")+'<span>الراديو</span></button></div>';
}

/* ---------- qibla ---------- */
var KA={la:21.4225,lo:39.8262};
var qRun=false,qHead=null;
function qBearing(la,lo){
 var p1=la*Math.PI/180,p2=KA.la*Math.PI/180,dl=(KA.lo-lo)*Math.PI/180;
 var y=Math.sin(dl),x=Math.cos(p1)*Math.tan(p2)-Math.sin(p1)*Math.cos(dl);
 return (Math.atan2(y,x)*180/Math.PI+360)%360;
}
function qPaint(){
 var b=qBearing(S.lat,S.lon),d=$("#qdial"),dg=$("#qdg"),hd=$("#qhd"),hn=$("#qhint");
 if(!d)return;
 var rot=qHead==null?0:-qHead;
 d.style.transform="rotate("+rot+"deg)";
 var cs=document.querySelectorAll(".cd i");
 for(var i=0;i<cs.length;i++)cs[i].style.transform="rotate("+(-rot)+"deg)";
 if(dg)dg.textContent=ar(Math.round(b))+" درجة من الشمال";
 if(hd)hd.textContent=qHead==null?"لا يوجد":ar(Math.round(qHead))+" درجة";
 if(hn)hn.textContent=qHead==null
   ?"حساس البوصلة مش متاح على الجهاز. وجّه أعلى التليفون ناحية الشمال، والقبلة على "+ar(Math.round(b))+"° من الشمال."
   :"حرّك التليفون في الهوا على شكل ∞ لو الاتجاه مش ثابت، وخلّيه بعيد عن المعادن.";
}
window.onHeading=function(d){qHead=d;qPaint()};
V.qibla=function(){
 var b=qBearing(S.lat,S.lon),ticks="";
 for(var i=0;i<72;i++){ticks+='<span class="tk'+(i%18==0?" maj":"")+'" style="transform:rotate('+(i*5)+'deg)"></span>'}
 var h='<div class="card qcard"><div class="rose">'+
  '<div class="dial" id="qdial">'+ticks+
   '<span class="cd n"><i>ش</i></span><span class="cd e"><i>ق</i></span><span class="cd s"><i>ج</i></span><span class="cd w"><i>غ</i></span>'+
   '<div class="qmark" style="transform:rotate('+b+'deg)"><div class="qarr"></div></div>'+
  '</div><div class="ptr"></div></div>'+
  '<div class="qdeg" id="qdg">'+ar(Math.round(b))+'° من الشمال</div>'+
  '<div class="mut" id="qhint" style="text-align:center;margin-top:8px"></div></div>'+
  '<div class="card"><div class="row sp"><span>اتجاه التليفون الآن</span><span class="mut" id="qhd">—</span></div>'+
  '<div class="mut" style="margin-top:10px">القبلة محسوبة من إحداثياتك الحالية. لو غيّرت المدينة من تبويب الصلاة، الاتجاه يتحدّث تلقائيًا.</div>'+
  '<div class="row" style="margin-top:12px"><button class="btn ghost sm" data-a="open" data-v="mosques">أقرب مسجد</button><button class="btn ghost sm" data-a="open" data-v="prayer">مواقيت الصلاة</button></div></div>';
 main.innerHTML=h;
 qHead=null;
 if(N&&N.startCompass){try{N.startCompass();qRun=true}catch(e){}}
 qPaint();
};

/* ---------- nearest mosque ---------- */
var MQ={st:"idle",it:[],r:0,src:"",la:0,lo:0,acc:0};
function distM(la1,lo1,la2,lo2){
 var R=6371000,dLa=(la2-la1)*Math.PI/180,dLo=(lo2-lo1)*Math.PI/180;
 var a=Math.sin(dLa/2)*Math.sin(dLa/2)+Math.cos(la1*Math.PI/180)*Math.cos(la2*Math.PI/180)*Math.sin(dLo/2)*Math.sin(dLo/2);
 return 2*R*Math.asin(Math.min(1,Math.sqrt(a)));
}
function fmtD(m){return m<950?ar(Math.round(m/10)*10)+" متر":ar((Math.round(m/100)/10).toFixed(1))+" كم"}
function mBtn(a,ic,t,cls){return '<button class="btn '+(cls||"")+'" data-a="'+a+'">'+ico(ic)+' '+t+'</button>'}
function mPaint(){
 var st=$("#mstat"),ac=$("#mact"),li=$("#mlist");
 if(!st)return;
 var s="",b="";
 if(MQ.st=="idle"){s="بنحدد موقعك وبندوّر على المساجد المسجّلة على خريطة OpenStreetMap، ولو مفيش قريب بنوسّع النطاق لوحدنا.";b=mBtn("findm","location","حدّد موقعي والبحث");}
 else if(MQ.st=="loc"){s="بندوّر على موقعك... استنى ثانية.";}
 else if(MQ.st=="search"){s="بندوّر على المساجد"+(MQ.r?" في نطاق "+fmtD(MQ.r):"")+"...";}
 else if(MQ.st=="list"){s="لقينا "+ar(MQ.it.length)+" مسجد في نطاق "+fmtD(MQ.r)+(MQ.acc>300?" · دقة موقعك حوالي "+fmtD(MQ.acc):"")+" · بيانات OpenStreetMap";b=mBtn("findm","refresh","تحديث الموقع","ghost")+mBtn("widen","search","وسّع النطاق","ghost");}
 else if(MQ.st=="empty"){s="مفيش مساجد مسجّلة على الخريطة في نطاق "+fmtD(MQ.r)+" حواليك.";b=mBtn("widen","search","وسّع البحث")+mBtn("gmaps","map","خرائط جوجل","ghost");}
 else if(MQ.st=="denied"){s="التطبيق مش مسموح له بالموقع، ومن غير الموقع مش هينفع نلاقي مساجد.";b=mBtn("allow","location","اسمح بالموقع")+mBtn("appset","gear","إعدادات التطبيق","ghost");}
 else if(MQ.st=="locoff"){s="خدمة الموقع (GPS) مقفولة في الهاتف.";b=mBtn("locset","gear","افتح إعدادات الموقع");}
 else if(MQ.st=="err"){s="تعذّر الوصول لخريطة المساجد دلوقتي. اتأكد إن النت شغال وجرب تاني.";b=mBtn("findm","refresh","حاول تاني")+mBtn("gmaps","map","خرائط جوجل","ghost");}
 st.innerHTML=s;
 if(ac)ac.innerHTML=b?'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px">'+b+'</div>':"";
 if(li){
  if(MQ.st=="list"){
   li.innerHTML=MQ.it.map(function(m){
    return '<div class="card mrow"><div class="mname">'+esc(m.n)+'</div><div class="row sp" style="margin-top:8px"><span class="mut">'+fmtD(m.d)+'</span>'+
     '<button class="btn sm" data-a="map" data-la="'+m.la+'" data-lo="'+m.lo+'" data-nm="'+esc(m.n)+'">'+ico("map")+' الاتجاهات</button></div></div>';
   }).join("");
  } else li.innerHTML="";
 }
}
function mStart(radius){
 MQ.r=radius||1200;
 if(!(N&&N.findMosques)){MQ.st="err";mPaint();return}
 var la=MQ.la,lo=MQ.lo;
 if(!la&&S.gps&&S.gps.la){la=S.gps.la;lo=S.gps.lo;MQ.la=la;MQ.lo=lo}
 if(!la){mAsk();return}
 MQ.st="search";mPaint();
 N.findMosques(la,lo,MQ.r);
}
function mAsk(){
 if(!N){MQ.st="err";mPaint();return}
 if(N.hasLocationPermission&&!N.hasLocationPermission()){MQ.st="denied";mPaint();return}
 if(N.locationOn&&!N.locationOn()){MQ.st="locoff";mPaint();return}
 MQ.st="loc";mPaint();
 if(N.requestLocation)N.requestLocation();
}
V.mosques=function(){
 main.innerHTML='<div class="card"><h3>أقرب مسجد ليك</h3><div class="mut">بنستخدم موقعك من الـGPS ومساجد خريطة OpenStreetMap. مفيش حساب ولا تسجيل.</div>'+
  '<div class="mut" id="mstat" style="margin-top:10px"></div><div id="mact"></div></div><div id="mlist"></div>';
 if(S.gps&&S.gps.la){MQ.la=S.gps.la;MQ.lo=S.gps.lo;mStart(1200)}
 else {MQ.st="idle";mPaint()}
};
window.onLocation=function(la,lo,acc){
 MQ.la=la;MQ.lo=lo;MQ.acc=acc||0;
 S.gps={la:la,lo:lo,acc:acc||0};try{localStorage.setItem("noor",JSON.stringify(S))}catch(e){}
 if($("#mstat"))mStart(MQ.r||1200);
};
window.onLocationError=function(m){
 if(!$("#mstat")){toast(m);return}
 if(N&&N.hasLocationPermission&&!N.hasLocationPermission())MQ.st="denied";
 else if(N&&N.locationOn&&!N.locationOn())MQ.st="locoff";
 else MQ.st="err";
 mPaint();
};
window.onMosquesList=function(radius,json,src){
 var it=[];
 try{it=JSON.parse(json)||[]}catch(e){it=[]}
 MQ.it=it;MQ.r=radius||MQ.r;MQ.src=src||"";
 MQ.st=it.length?"list":"empty";
 mPaint();
};
window.onMosquesError=function(){
 if(!$("#mstat"))return;
 MQ.st="err";mPaint();
};

/* ---------- quran radio ---------- */
var RAD=null,radI=0,radOn=false;
var RST=[["https://stream.radiojar.com/8s5u5tpdtwzuv","إذاعة القرآن الكريم من القاهرة"],["https://stream.zeno.fm/tv0x28xvyc9uv","بث احتياطي"]];
function radEl(){
 if(RAD)return RAD;
 RAD=new Audio();RAD.preload="none";
 RAD.addEventListener("playing",function(){radOn=true;paintRadio()});
 RAD.addEventListener("pause",function(){radOn=false;paintRadio()});
 RAD.addEventListener("error",function(){
  if(!radOn)return;
  radI++;
  if(radI<RST.length){RAD.src=RST[radI][0];RAD.play().catch(function(){})}
  else{radOn=false;paintRadio("تعذّر تشغيل البث. جرّب تاني بعد شوية أو اتأكد من النت.")}
 });
 return RAD;
}
function paintRadio(msg){
 var b=$("#rbtn"),s=$("#rstat");
 if(b)b.innerHTML=radOn?ico("pause"):ico("play");
 if(s)s.textContent=msg||(radOn?"شغّال الآن · "+RST[radI][1]:"متوقف");
 var c=$("#rcard");if(c)c.className="card radio-card"+(radOn?" on":"");
}
function radioToggle(){
 var r=radEl();
 if(radOn){try{r.pause()}catch(e){}radOn=false;paintRadio();return}
 stopAyah();
 radI=0;r.src=RST[0][0];radOn=true;paintRadio("بنجهّز البث...");
 var p=r.play();if(p&&p.catch)p.catch(function(){radOn=false;paintRadio("تعذّر تشغيل البث. جرّب تاني.")});
}
V.radio=function(){
 var h='<div class="card radio-card" id="rcard"><div class="radio-top"><span class="live">بث مباشر</span><span class="mut">بدون إنترنت مفيش بث</span></div>'+
  '<div class="radio-name">إذاعة القرآن الكريم من القاهرة</div>'+
  '<div class="radio-sub">تلاوات ومحاضرات على مدار اليوم</div>'+
  '<button class="radio-btn" id="rbtn" data-a="rtoggle">'+ico(radOn?"pause":"play")+'</button>'+
  '<div class="mut" id="rstat" style="text-align:center;margin-top:10px">'+(radOn?"شغّال الآن · "+RST[radI][1]:"متوقف")+'</div></div>'+
  '<div class="card"><div class="mut" style="line-height:1.9">البث من الإذاعة نفسها. لو الصوت وقف، اضغط ▶ تاني. الصوت بيشتغل في وضع الصامت؟ شغّل صوت الوسائط.</div>'+
  '<button class="btn ghost sm" style="margin-top:10px" data-a="ropen">موقع الإذاعة</button></div>';
 main.innerHTML=h;
};

/* ---------- tasbih ---------- */
var TAS=[];try{TAS=(window.MORE_START!=null&&AD[window.MORE_START])?AD[window.MORE_START].items:[]}catch(e){TAS=[]}
function tasbihTick(){
 if(!TAS.length)return;
 var i=S.tasbih.i||0;S.tasbih.c[i]=(S.tasbih.c[i]||0)+1;
 var e=$("#tn");if(e)e.textContent=ar(S.tasbih.c[i]);
 try{if(N&&N.vibrate)N.vibrate(12);else if(navigator.vibrate)navigator.vibrate(12)}catch(x){}
 save();
}
V.tasbih=function(){
 if(!TAS.length){main.innerHTML='<div class="card mut">تعذّر تحميل قائمة التسبيح.</div>';return}
 var i=S.tasbih.i||0;if(i>=TAS.length)i=0;
 var n=S.tasbih.c[i]||0,it=TAS[i];
 var h='<div class="card tcard" data-a="tick"><div class="tname">'+esc(it.t)+'</div><div class="tnum" id="tn">'+ar(n)+'</div><div class="tmut">اضغط في أي مكان للعدّ</div></div>';
 h+='<div class="row" style="gap:10px;margin-bottom:14px"><button class="btn ghost" data-a="treset" style="flex:1">تصفير العدّاد</button></div>';
 h+='<div class="card"><h3>اختر الذكر</h3><div class="chips tchips">'+TAS.map(function(t,k){return '<button class="chip'+(k==i?" on":"")+'" data-a="tpick" data-i="'+k+'">'+esc(t.t)+'</button>'}).join("")+'</div>'+
  '<div class="mut" style="margin-top:10px">العدّاد محفوظ لكل ذكر على حدة، حتى لو قفلت التطبيق.</div></div>';
 main.innerHTML=h;
};

/* ---------- settings diagnostics ---------- */
function drow(lbl,ok,act){
 return '<div class="drow" data-a="'+act+'"><span>'+lbl+'</span><span class="pill '+(ok?"ok":"bad")+'">'+(ok?"مفعّل":"اضغط للسماح")+'</span></div>';
}
function diagCard(){
 var nok=true,ex=true,bt=true;
 try{if(N&&N.canNotify)nok=!!N.canNotify()}catch(e){}
 try{if(N&&N.canExact)ex=!!N.canExact()}catch(e){}
 try{if(N&&N.ignoringBattery)bt=!!N.ignoringBattery()}catch(e){}
 var h='<div class=card><h3>الأذان والإشعارات</h3>';
 h+=drow("إشعارات التطبيق",nok,"opennotif");
 h+=drow("الأذان في وقته بالظبط",ex,"exactalarm");
 h+=drow("العمل في الخلفية بدون قيود",bt,"battery");
 h+='<div class="mut" style="margin-top:10px">لو أي واحدة مكتوب عليها «اضغط للسماح»، اضغط عليها واسمح من شاشة النظام. قيود البطارية هي السبب الأشهر إن الأذان ميجيش في معاده.</div>';
 h+='<div class="row" style="margin-top:12px;gap:10px;flex-wrap:wrap"><button class="btn" data-a="testadhan" style="flex:1">'+ico("play")+' تجربة الأذان</button><button class="btn ghost" data-a="stopadhan">إيقاف</button></div>';
 h+='<div class="mut" style="margin-top:8px">التجربة بتشغّل الأذان على قناة المنبّه، زي ما هيشتغل في معاده بالظبط.</div></div>';
 return h;
}

/* ---------- prayer tracking ---------- */
var PKEYS=["fajr","dhuhr","asr","maghrib","isha"];
function dkey(d){return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
function prayedAll(){try{if(N&&N.getPrayed)return JSON.parse(N.getPrayed()||"{}")}catch(e){}return S.pray||{}}
function isDone(date,k){var p=prayedAll();return !!(p[date]&&p[date][k])}
function markP(date,k,on){
 try{if(N&&N.markPrayed)N.markPrayed(date,k,!!on)}catch(e){}
 var p=S.pray||{};p[date]=p[date]||{};if(on)p[date][k]=1;else delete p[date][k];S.pray=p;
 try{localStorage.setItem("noor",JSON.stringify(S))}catch(e){}
 render();
}
function trackStats(days){
 var p=prayedAll(),now=new Date(),done=0,rows=[];
 for(var i=0;i<days;i++){
  var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i),k=dkey(d),c=0;
  PKEYS.forEach(function(x){if(p[k]&&p[k][x])c++});
  done+=c;rows.push({k:k,c:c,d:d});
 }
 return {done:done,total:days*5,rows:rows};
}
function statLine(lbl,s){
 var pct=s.total?Math.round(s.done*100/s.total):0;
 return '<div style="margin:10px 0"><div class="row sp"><span>'+lbl+'</span><span class=mut>'+ar(s.done)+' من '+ar(s.total)+' · '+ar(pct)+'٪</span></div>'+
  '<div class="bar"><i style="width:'+pct+'%"></i></div></div>';
}
V.track=function(){
 var t=todayTimes(),tk=dkey(new Date());
 var h='<div class=card><div class="row sp"><h3 style="margin:0">صلوات اليوم</h3><span class=mut>'+hijri()+'</span></div>';
 PKEYS.forEach(function(k){
  var done=isDone(tk,k);
  h+='<div class="pt"><span>'+PNAMES[k]+' <span class="mut" style="font-size:15px">'+hm(t[k])+'</span></span>'+
   '<button class="btn sm '+(done?"":"ghost")+'" data-a="tm" data-k="'+k+'">'+(done?ico("check")+" صليت":"لم تُصلِّ")+'</button></div>';
 });
 h+='<div class="mut" style="margin-top:12px">هيوصلك تذكير بعد كل صلاة بربع ساعة، وتقدر تعلمها من هنا أو من الإشعار نفسه.</div>'+
  '<div class="row sp" style="margin-top:12px"><span>تذكير المتابعة</span><label class=sw><input type=checkbox data-a="trakon" '+(S.track.on?"checked":"")+'><i></i></label></div></div>';
 var wk=trackStats(7),mo=trackStats(30);
 h+='<div class=card><h3>الملخص</h3>'+statLine("آخر ٧ أيام",wk)+statLine("آخر ٣٠ يوم",mo);
 h+='<div class="mut" style="margin-top:6px">آخر ٧ أيام:</div><div class="wk">';
 wk.rows.slice().reverse().forEach(function(r){
  var cls=r.c>=5?"full":(r.c>0?"part":"none");
  h+='<div class="wkc"><div class="wkb '+cls+'" title="'+ar(r.c)+'">'+ar(r.c)+'</div><div class="mut" style="font-size:12px">'+ar(r.d.getDate())+'</div></div>';
 });
 h+='</div><div class="mut" style="margin-top:10px">الملخص محسوب من غير إنترنت ومن غير حساب.</div></div>';
 main.innerHTML=h;
};

/* ---------- zakat ---------- */
function znum(v){var n=parseFloat(String(v==null?"":v).replace(/[^\d.]/g,""));return isNaN(n)?0:n}
function zMoney(n){return ar(Math.round(n).toLocaleString("en-US"))}
function zCalc(){
 var z=S.zk, gp=znum(z.gp), sp=znum(z.sp);
 var goldV=znum(z.goldG)*gp, silV=znum(z.silverG)*sp;
 var total=znum(z.cash)+goldV+silV+znum(z.trade)+znum(z.recv)-znum(z.debt);
 var nisab=z.basis=="silver"?595*sp:85*gp;
 var priceMissing=(z.basis=="silver"?sp:gp)<=0;
 var out="";
 if(priceMissing){
  out='<div class="mut">اكتب سعر جرام '+(z.basis=="silver"?"الفضة":"الذهب")+' النهارده عشان نحسب النصاب.</div>';
 } else {
  var reached=total>=nisab;
  out='<div class="zres '+(reached?"on":"off")+'"><div class="mut">إجمالي المال الخاضع للزكاة</div><div class="zbig">'+zMoney(Math.max(total,0))+' ج.م</div>'+
   '<div class="mut" style="margin-top:8px">النصاب ('+(z.basis=="silver"?"٥٩٥ جم فضة":"٨٥ جم ذهب")+') = '+zMoney(nisab)+' ج.م</div>'+
   (reached?'<div class="zakat" style="margin-top:12px">الزكاة المستحقة (٢٫٥٪): <b>'+zMoney(Math.max(total,0)*0.025)+' ج.م</b></div>'
           :'<div class="mut" style="margin-top:12px">مالك أقل من النصاب، فمفيش زكاة عليه دلوقتي.</div>')+'</div>';
 }
 var el=$("#zres"); if(el) el.innerHTML=out;
}
function zf(k,lbl,ph){
 return '<label>'+lbl+'</label><input type=number inputmode=decimal data-a="zk" data-k="'+k+'" value="'+esc(String(S.zk[k]==null?"":S.zk[k]))+'" placeholder="'+(ph||"0")+'">';
}
V.zakat=function(){
 var z=S.zk;
 var h='<div class=card><h3>حساب الزكاة</h3><div class="mut">اكتب اللي عندك، والتطبيق يحسب. مفيش بيانات بتطلع من الجهاز.</div>'+
  zf("cash","فلوس (كاش + البنك)")+
  zf("goldG","جرامات ذهب")+zf("silverG","جرامات فضة")+
  zf("trade","بضاعة للتجارة (قيمتها)")+
  zf("recv","فلوس ليك عند ناس")+
  zf("debt","ديون عليك")+
  '<label>النصاب بأي حاجة</label><select data-a="zbase"><option value="gold"'+(z.basis!="silver"?" selected":"")+'>الذهب (٨٥ جرام)</option><option value="silver"'+(z.basis=="silver"?" selected":"")+'>الفضة (٥٩٥ جرام)</option></select>'+
  '<div class="grid"><div>'+zf("gp","سعر جرام الذهب النهارده")+'</div><div>'+zf("sp","سعر جرام الفضة النهارده")+'</div></div>'+
  '<div id="zres" style="margin-top:12px"></div></div>';
 h+='<div class=card><h3>إزاي بنحسب</h3><div class="zk">'+
  '<p>الزكاة = ٢٫٥٪ من المال اللي عدّى عليه حول (سنة قمرية) وبيلغي النصاب.</p>'+
  '<p>النصاب: ٨٥ جرام ذهب، أو ٥٩٥ جرام فضة. لو مالك وصل نصاب الفضة يبقى عليه زكاة حتى لو مكنش وصل نصاب الذهب، وده الأحوط والأرحم للفقراء.</p>'+
  '<p>بنجمع: الكاش والبنك + قيمة الذهب والفضة + البضاعة + الفلوس اللي ليك عند الناس، وبنخصم الديون اللي عليك.</p>'+
  '<p>الأسعار بتتغير كل يوم، فاكتب سعر الجرام النهارده. الحساب تقديري، ولو مالك فيه تفاصيل (أسهم، أرض، شركة) اسأل أهل العلم.</p>'+
  '</div></div>';
 main.innerHTML=h; zCalc();
};

/* ---------- mushaf page reader ---------- */
function mpages(){return (window.MUSHAF&&window.MUSHAF.pages)||null}
function gidx(s,a){var n=0,SQ=Q.s;for(var i=0;i<s-1;i++)n+=(SQ[i].c||0);return n+(a-1)}
function pageOf(s,a){var P=mpages();if(!P)return 1;var g=gidx(s,a);return P[g]||1}
function ayahAt(i){var s=1,acc=0;for(;s<=Q.s.length;s++){var n=Q.s[s-1].c||0;if(i<acc+n)return {s:s,a:i-acc+1};acc+=n}return {s:1,a:1}}
function firstOnPage(p){var P=mpages();if(!P)return{s:1,a:1};var i=P.indexOf(p);if(i<0)return{s:1,a:1};return ayahAt(i)}
function lastOnPage(p){var P=mpages();if(!P)return{s:1,a:1};var i=P.lastIndexOf(p);if(i<0)return{s:1,a:1};return ayahAt(i)}
function pageLabel(p){var f=firstOnPage(p),l=lastOnPage(p);var t="صفحة "+ar(p)+" · ";
 if(l.s!=f.s)t+=esc(Q.s[f.s-1].name)+" "+ar(f.a)+" – "+esc(Q.s[l.s-1].name)+" "+ar(l.a);
 else if(l.a!=f.a)t+="سورة "+esc(Q.s[f.s-1].name)+" · آية "+ar(f.a)+" إلى "+ar(l.a);
 else t+="سورة "+esc(Q.s[f.s-1].name)+" · آية "+ar(f.a);
 return t}
function bmHas(s,a){return S.bm.some(function(b){return b[0]==s&&b[1]==a})}
var PG={p:1};
function readerPage(c){
 var p=(c&&c.p)?+c.p:pageOf((c&&c.s)||1,(c&&c.ay)?+c.ay:1);
 if(!mpages())p=1;
 if(c&&c.hl&&c.s&&c.ay)S.hl=[+c.s,+c.ay];else if(c&&c.s)S.hl=null;
 PG.p=Math.max(1,Math.min(604,p));
 S.last={s:(c&&c.s)||1,a:(c&&c.ay)?+c.ay:1,p:PG.p};try{localStorage.setItem("noor",JSON.stringify(S))}catch(e){}
 main.innerHTML='<div id="mpage"></div>';
 mRender();
}
function mRender(){
 var p=PG.p,f=firstOnPage(p);
 var h='<div class="mtop"><button class="mnavb" data-a="mpg" data-d="-1">‹</button><div class="mlab" id="mlab">'+pageLabel(p)+'</div><button class="mnavb" data-a="mpg" data-d="1">›</button></div>'+
  ((S.hl&&pageOf(S.hl[0],S.hl[1])==p)?('<div class="hlbar">الآية '+ar(S.hl[1])+' من سورة '+esc(Q.s[S.hl[0]-1].name)+'</div>'):'')+
  '<div id="mbody" class="mbody"></div>'+
  '<div class="mrow"><button class="btn sm ghost" data-a="mlisten">استماع</button><button class="btn sm ghost" data-a="mbm">'+(bmHas(f.s,f.a)?"إزالة العلامة":"علامة")+'</button><button class="btn sm ghost" data-a="mjump">فهرس</button><button class="btn sm ghost" data-a="mzoom">حجم '+ar(Math.round(S.mzoom*100))+'%</button><button class="btn sm ghost" data-a="mdimcyc">إضاءة '+ar(S.mdim)+'٪</button></div>';
 var host=$("#mpage");if(host)host.innerHTML=h;
 mLoad(p);
}
function mLoad(p){
 var box=$("#mbody");if(!box)return;
 var path="";try{path=(N&&N.mushafPath)?(N.mushafPath(p)||""):""}catch(e){}
 if(path){mShow(p,path);return}
 if(navigator.onLine===false){mMsg(p,"off");return}
 var wifi=true;try{wifi=(N&&N.mushafWifi)?!!N.mushafWifi():true}catch(e){}
 if(!wifi&&!S.mdata){mMsg(p,"data");return}
 mMsg(p,"loading");mFetch(p);
}
function mFetch(p){
 try{if(N&&N.mushafDownload){N.mushafDownload(p);return}}catch(e){}
 mMsg(p,"fail");
}
function mShow(p,path){
 var box=$("#mbody");if(!box)return;
 var w=Math.round(S.mzoom*100);
 var marks=S.bm.filter(function(b){return (b[2]||pageOf(b[0],b[1]))===p});
 var dots="";
 if(marks.length&&window.MUSHAF&&window.MUSHAF.xy){
  marks.forEach(function(b){var xy=window.MUSHAF.xy[gidx(b[0],b[1])];if(!xy)return;
   dots+='<i class="mdot" style="right:'+xy[0]+'%;top:'+xy[1]+'%"></i>'});
 }
 if(S.hl&&pageOf(S.hl[0],S.hl[1])===p&&window.MUSHAF&&window.MUSHAF.xy){
  var hx=window.MUSHAF.xy[gidx(S.hl[0],S.hl[1])];
  if(hx)dots+='<i class="mdot hl" style="right:'+hx[0]+'%;top:'+hx[1]+'%"></i>';
 }
 var dim=0;try{dim=(effDark()||S.mstyle=="night")?(+S.mdim||0):0}catch(e){}
 box.innerHTML='<div class="mcard" id="mcard"><img id="mimg" src="'+path+'" style="width:'+w+'%" onerror="mPageImgFail('+p+')">'+(dim>0?'<i class="mdim" style="opacity:'+(dim/100)+'"></i>':'')+dots+'</div>';
 mSwipe();
}
function mMsg(p,kind){
 var box=$("#mbody");if(!box)return;var h="";
 if(kind=="loading")h='<div class="mwait"><div class="spin"></div><div>جارٍ تنزيل الصفحة '+ar(p)+'…</div><div class="mut" style="font-size:13px;margin-top:6px">حجمها أقل من ١٠٠ كيلو</div></div>';
 else if(kind=="off")h='<div class="mwait"><div class="mic">!</div><div>الصفحة '+ar(p)+' غير محمّلة، ومفيش اتصال بالإنترنت.</div><div class="mut" style="margin-top:8px">الجزء الأول (صفحات ١ إلى ٢٠) موجود داخل التطبيق ويعمل دايمًا.</div><button class="btn sm" style="margin-top:12px" data-a="mretry">حاول تاني</button></div>';
 else if(kind=="data")h='<div class="mwait"><div class="mic">⇩</div><div>الصفحة '+ar(p)+' غير محمّلة.</div><div class="mut" style="margin-top:8px">تنزيلها يحتاج الإنترنت، وحجمها أقل من ١٠٠ كيلو.</div><div class="row" style="justify-content:center;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn sm" data-a="mretry">تنزيل الصفحة</button><button class="btn sm ghost" data-a="mdatayes">السماح على البيانات</button></div></div>';
 else h='<div class="mwait"><div class="mic">!</div><div>تعذّر تنزيل الصفحة '+ar(p)+'.</div><div class="mut" style="margin-top:8px">اتأكد من الاتصال بالإنترنت وجرّب تاني.</div><button class="btn sm" style="margin-top:12px" data-a="mretry">أعد المحاولة</button></div>';
 box.innerHTML=h;
}
function mGo(p){S.hl=null;p=Math.max(1,Math.min(604,p));if(p===PG.p){mLoad(p);return}PG.p=p;S.last.p=p;S.last.s=firstOnPage(p).s;try{localStorage.setItem("noor",JSON.stringify(S))}catch(e){}mRender();try{main.scrollTop=0}catch(e){}}
var swX=0,swY=0;
function mSwipe(){
 var c=$("#mcard");if(!c||c.dataset.sw)return;c.dataset.sw="1";
 c.addEventListener("touchstart",function(e){swX=e.touches[0].clientX;swY=e.touches[0].clientY},{passive:true});
 c.addEventListener("touchend",function(e){
  var dx=e.changedTouches[0].clientX-swX,dy=e.changedTouches[0].clientY-swY;
  if(Math.abs(dx)<70||Math.abs(dy)>90)return;
  if(dx<0)mGo(PG.p+1);else mGo(PG.p-1);
 },{passive:true});
}
window.mPageImgFail=function(p){
 if(!window.__mFail)window.__mFail={};
 if(window.__mFail[p])return;window.__mFail[p]=1;
 try{if(N&&N.mushafDownload){mMsg(p,"loading");N.mushafDownload(p);return}}catch(e){}
 mMsg(p,"fail");
};
window.mushafPageReady=function(p,path){try{delete window.__mFail[p]}catch(e){}if(!$("#mbody"))return;if(+p===PG.p)mShow(+p,path)};
window.mushafPageFail=function(p,code){if(+p===PG.p)mMsg(+p,"fail")};
window.mushafAllProgress=function(done,total,failed){
 var b=$("#mdlbar");if(!b)return;
 b.innerHTML='<div class="mprog"><i style="width:'+Math.round(done*100/Math.max(1,total))+'%"></i></div><div class="mut" style="font-size:12px;margin-top:4px">'+ar(done)+' من '+ar(total)+(failed?(" · فشل "+ar(failed)):"")+'</div>';
};
window.mushafAllDone=function(ok,failed){toast(failed?("تم تنزيل "+ar(ok)+" صفحة وتعذّر "+ar(failed)):("تم تنزيل المصحف كامل"));render()};
function mushafCard(){
 var have=0;try{have=(N&&N.mushafCached)?+N.mushafCached():0}catch(e){}
 var h='<div class=card><h3>المصحف: صور الصفحات</h3>'+
  '<label>لون الصفحة</label><div class=chips>'+[["classic","أبيض"],["sepia","ورقي"],["night","ليلي"]].map(function(x){return '<button class="chip'+(S.mstyle==x[0]?" on":"")+'" data-a="mstyle" data-m="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>'+
  '<div class="row sp" style="margin-top:14px"><span>التنزيل على بيانات الموبايل</span><label class=sw><input type=checkbox data-a="mdata" '+(S.mdata?"checked":"")+'><i></i></label></div>'+
  '<div class="mut" style="margin-top:6px">الجزء الأول محمّل داخل التطبيق ويعمل بدون إنترنت. باقي الصفحات تتحمّل لما تفتحها على الواي فاي، أو لما تسمح بالبيانات من هنا.</div>'+
  '<div class="mut" style="margin-top:10px">المحمّل: '+ar(Math.min(604,20+have))+' من '+ar(604)+' صفحة</div>'+
  '<div id="mdlbar"></div>'+
  '<label style="margin-top:14px">تعتيم صفحة المصحف في الوضع الليلي: '+ar(S.mdim)+'٪</label><input type=range min=0 max=70 step=5 value="'+S.mdim+'" data-a="mdim"><div class="mut" style="font-size:13px">٣٠٪ هي الافتراضية، و٧٠٪ أقصى حد حتى تفضل الصفحة مقروءة.</div>'+
  '<button class="btn" style="width:100%;margin-top:10px" data-a="mdlall">تنزيل المصحف كامل (٤٩ ميجا)</button>'+
  '<div class="mut" style="margin-top:6px;font-size:12px">مرة واحدة، وبعدها يفتح بدون إنترنت.</div>'+
  (have?'<button class="btn ghost sm" style="width:100%;margin-top:8px" data-a="mclear">مسح الصفحات المحمّلة</button>':"")+
  '</div>';
 return h;
}
V.reader=function(c){return readerPage(c)};

})();
