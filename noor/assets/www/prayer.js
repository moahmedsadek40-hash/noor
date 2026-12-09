(function(){
var R=Math.PI/180;
function sin(d){return Math.sin(d*R)}function cos(d){return Math.cos(d*R)}function tan(d){return Math.tan(d*R)}
function asin(x){return Math.asin(x)/R}function acos(x){return Math.acos(x)/R}function atan2(y,x){return Math.atan2(y,x)/R}
function arccot(x){return Math.atan(1/x)/R}
function fx(a,b){a=a-b*Math.floor(a/b);return a<0?a+b:a}
function julian(y,m,d){if(m<=2){y-=1;m+=12}var A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunPos(jd){var D=jd-2451545.0,g=fx(357.529+0.98560028*D,360),q=fx(280.459+0.98564736*D,360),L=fx(q+1.915*sin(g)+0.020*sin(2*g),360),e=23.439-0.00000036*D;
var RA=fx(atan2(cos(e)*sin(L),cos(L))/15,24);return{decl:asin(sin(e)*sin(L)),eqt:q/15-RA}}
var METHODS={
 egypt:{n:"الهيئة المصرية العامة للمساحة",f:19.5,i:17.5},
 mwl:{n:"رابطة العالم الإسلامي",f:18,i:17},
 makkah:{n:"أم القرى (مكة)",f:18.5,im:90},
 karachi:{n:"جامعة العلوم الإسلامية - كراتشي",f:18,i:18},
 isna:{n:"أمريكا الشمالية (ISNA)",f:15,i:15}
};
// returns Date objects for given local calendar date (y,m,d)
function times(y,m,d,lat,lng,method,tzHours){
 var p=METHODS[method]||METHODS.egypt;
 var jd=julian(y,m,d)-lng/(15*24);
 function mid(t){return fx(12-sunPos(jd+t).eqt,24)}
 function ang(a,t,ccw){var dec=sunPos(jd+t).decl;var v=(-sin(a)-sin(dec)*sin(lat))/(cos(dec)*cos(lat));v=Math.max(-1,Math.min(1,v));var h=acos(v)/15;return mid(t)+(ccw?-h:h)}
 function asr(t){var dec=sunPos(jd+t).decl;var a=-arccot(1+tan(Math.abs(lat-dec)));var v=(-sin(a)-sin(dec)*sin(lat))/(cos(dec)*cos(lat));v=Math.max(-1,Math.min(1,v));return mid(t)+acos(v)/15}
 var T={fajr:ang(p.f,5/24,true),sunrise:ang(0.833,6/24,true),dhuhr:mid(12/24),asr:asr(13/24),maghrib:ang(0.833,18/24,false)};
 T.isha=p.im?T.maghrib+p.im/60:ang(p.i,18/24,false);
 var out={};var off=tzHours-lng/15;
 for(var k in T){var h=T[k]+off;if(k=="dhuhr")h+=1/60;out[k]=h}
 return out;
}
function dayTimes(date,lat,lng,method){
 var tz=-date.getTimezoneOffset()/60;
 var h=times(date.getFullYear(),date.getMonth()+1,date.getDate(),lat,lng,method,tz);
 var res={};
 for(var k in h){var x=h[k];var mins=Math.round(x*60);var dt=new Date(date.getFullYear(),date.getMonth(),date.getDate(),0,0,0,0);dt.setMinutes(mins);res[k]=dt}
 return res;
}
window.Prayer={METHODS:METHODS,dayTimes:dayTimes};
if(typeof module!="undefined")module.exports=window.Prayer;
})();
