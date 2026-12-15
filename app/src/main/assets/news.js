(function(root){
'use strict';
function plain(s){
 var names={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“',ndash:'–',mdash:'—',hellip:'…'};
 return (s||'').replace(/<[^>]{0,300}>/g,' ').replace(/&([a-z]+|#\d+|#x[\da-f]+);/gi,function(m,x){
  if(Object.prototype.hasOwnProperty.call(names,x))return names[x];
  if(x.charAt(0)==='#'){
   var n=x.charAt(1).toLowerCase()==='x'?parseInt(x.slice(2),16):Number(x.slice(1));
   if(Number.isInteger(n)&&n>=32&&n<=0x10ffff&&(n<0xd800||n>0xdfff))return String.fromCodePoint(n);
  }
  return ' ';
 }).replace(/\s+/g,' ').trim();
}
function brief(s){
 s=plain(s);
 if(s.length<24||/©|\ball rights reserved\b|\bcopyrighted\b/i.test(s))return '';
 if(s.length<=245)return /[.!?]["”’')\]]?$/.test(s)?s:'';
 // Keep only complete opening sentences, and don't pretend a truncated brief is complete.
 var sentences=s.match(/.*?[.!?]["”’')\]]?(?=\s|$)/g)||[], result='';
 for(var i=0;i<sentences.length;i++){
  var choice=(result+' '+sentences[i].trim()).trim();
  if(choice.length>245)break;
  result=choice;
 }
 return result.length>=70?result:'';
}
function allowed(link){
 try{
  var u=new URL(link);
  return u.protocol==='https:'&&u.host==='www.nist.gov'&&!u.username&&!u.password&&/^\/news-events\/news\/[\w/-]+$/.test(u.pathname);
 }catch(e){return false;}
}
function rows(doc,now){
 if(!doc||!doc.querySelector('rss > channel')||doc.querySelector('parsererror'))return [];
 var items=doc.querySelectorAll('rss > channel > item'),out=[],seen=Object.create(null);
 for(var i=0;i<Math.min(items.length,40)&&out.length<6;i++){
  var item=items[i];
  function field(k){var node=item.querySelector(k);return node?node.textContent.trim():'';}
  var link=field('link'),stamp=Date.parse(field('pubDate')),title=plain(field('title')),desc=brief(field('description'));
  if(!allowed(link)||!title||title.length>160||!desc||!Number.isFinite(stamp)||stamp>now+300000||now-stamp>60*86400000||seen[link])continue;
  seen[link]=true;
  var creator=item.getElementsByTagNameNS('http://purl.org/dc/elements/1.1/','creator')[0];
  out.push({title:title,brief:desc,byline:creator?plain(creator.textContent).slice(0,70):'',stamp:stamp});
 }
 return out;
}
if(typeof module==='object'&&module.exports){module.exports={plain:plain,brief:brief,allowed:allowed,rows:rows};return;}
var doc=root.document,track=doc.getElementById('tickerTrack'),meta=doc.getElementById('tickerMeta'),toggle=doc.getElementById('newsSource');
if(!track||!meta||!toggle)return;
var reduced=typeof root.matchMedia==='function'&&root.matchMedia('(prefers-reduced-motion: reduce)').matches;
var preference='auto',live=[],queued=null,next=0,pending=null,requestId=0,staticIndex=0;
try{var saved=root.localStorage.getItem('pixel-news-nist');if(saved==='on'||saved==='off')preference=saved;}catch(e){}
function on(){return preference==='on'||(preference==='auto'&&!!root.pixelForecastEnabled&&root.pixelForecastEnabled());}
function setLabel(word){meta.textContent=word;}
function message(word){track.classList.remove('news-crawl');track.textContent=word;}
function date(ms){return new Date(ms).toLocaleDateString('en-US',{month:'short',day:'numeric'});}
function line(s){return s.title+' · '+s.brief+(s.byline?' · '+s.byline:'');}
function paint(){
 if(!live.length)return;
 track.classList.remove('news-crawl');
 if(reduced){message(line(live[staticIndex%live.length]));return;}
 track.textContent='';
 var group=doc.createElement('div');group.className='news-loop';
 live.forEach(function(s){
  var item=doc.createElement('span'),label=doc.createElement('b'),copy=doc.createElement('span');
  label.textContent='NIST NEWS · '+date(s.stamp);copy.textContent=line(s);
  item.appendChild(label);item.appendChild(copy);group.appendChild(item);
 });
 track.classList.add('news-crawl');
 track.appendChild(group);
 var second=group.cloneNode(true);second.setAttribute('aria-hidden','true');track.appendChild(second);
 var width=group.scrollWidth;
 if(width<1){track.classList.remove('news-crawl');return;}
 track.style.setProperty('--news-width',width+'px');track.style.setProperty('--news-seconds',Math.max(15,width/44)+'s');
}
track.addEventListener('animationiteration',function(){if(queued){live=queued;queued=null;paint();}});
function refresh(){
 toggle.textContent=on()?'NIST NEWS: ON':'NIST NEWS: OFF';
 if(doc.hidden||!on()){
  requestId++;if(pending){pending.abort();pending=null;}
  if(!doc.hidden){setLabel('OFF');message('News is off. For current weather warnings, use your official weather service.');live=[];queued=null;next=0;}
  return;
 }
 if(pending||Date.now()<next)return;
 if(!live.length){setLabel('NIST NEWS');message('Loading science and technology news…');}
 var g=++requestId;pending=new AbortController();
 fetch('/live/news/nist',{cache:'no-store',signal:pending.signal}).then(function(r){
  if(!r.ok)throw Error('News unavailable');return r.text();
 }).then(function(t){
  if(g!==requestId)return;
  if(t.length>300000||/<!DOCTYPE|<!ENTITY/i.test(t))throw Error('Unsupported feed');
  var parsed=new DOMParser().parseFromString(t,'application/xml'),list=rows(parsed,Date.now());
  if(!list.length)throw Error('No recent complete briefs');
  next=Date.now()+3600000;setLabel('NIST NEWS');
  if(live.length&&!reduced)queued=list;else{live=list;staticIndex=0;paint();}
 }).catch(function(){
  if(g!==requestId)return;
  next=Date.now()+600000;
  if(live.length)setLabel('NIST · PRIOR HEADLINES');
  else{setLabel('NIST NEWS');message('News is temporarily unavailable. Weather and clocks keep running.');}
 }).finally(function(){if(g===requestId)pending=null;});
}
root.pixelRefreshNews=refresh;
toggle.onclick=function(){
 preference=on()?'off':'on';try{root.localStorage.setItem('pixel-news-nist',preference);}catch(e){}
 refresh();
};
doc.addEventListener('visibilitychange',refresh);
setInterval(refresh,60000);
if(reduced)setInterval(function(){if(!doc.hidden&&live.length){staticIndex++;paint();}},18000);
refresh();
})(typeof window==='undefined'?this:window);
