(function(){
'use strict';
function el(id){return document.getElementById(id);}
var options=[
 ['KDTX','Detroit radar','NWS · KDTX',30],
 ['KGRR','Grand Rapids radar','NWS · KGRR',30],
 ['KIWX','Northern Indiana radar','NWS · KIWX',30],
 ['KCLE','Cleveland radar','NWS · KCLE',30],
 ['KAPX','Northern Michigan radar','NWS · KAPX',30],
 ['CONUS','U.S. radar overview','NWS · U.S. mosaic',30],
 ['aurora','Northern lights forecast','NOAA SWPC · OVATION',30],
 ['satellite','Great Lakes satellite','NOAA GOES-East',30],
 ['off','Off']
], source=Object.create(null), order=['left','right'], active=null, buttons=[], screen='main', page=0, area=null, pageSize=10;
var byArea=Object.create(null);
(window.pixelRadarStations||[]).forEach(function(row){
 var a=row[0],id=row[1];
 if(!byArea[a])byArea[a]=[];
 byArea[a].push(id);
 source[id]={name:row[2]+' radar',credit:'NWS · '+id,maxAge:1800000,path:'/live/radar/'+id};
});
function station(id){return /^[KPRT][A-Z]{3}$/.test(id||'');}
options.forEach(function(o){source[o[0]]={name:o[1],credit:o[2],maxAge:o[3]*60000,path:station(o[0])||o[0]==='CONUS'?'/live/radar/'+o[0]:'/live/extra/'+o[0]};});
var storageKey='pixel-live-tiles';
function read(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function valid(id){return typeof id==='string'&&Object.prototype.hasOwnProperty.call(source,id);}
var left=read('pixel-live-station'),right=read('pixel-live-extra'),saved=null;
try{saved=JSON.parse(read(storageKey));}catch(e){}
var choices={
 left:saved&&valid(saved.left)?saved.left:(valid(left)&&station(left)?left:'CONUS'),
 right:saved&&valid(saved.right)?saved.right:(valid(right)&&!station(right)?right:'satellite')
};
var slots={};
window.pixelForecastEnabled=function(){return choices.left!=='off'||choices.right!=='off';};
order.forEach(function(k){slots[k]={tile:el(k+'Tile'),body:el(k+'Body'),title:el(k+'Title'),status:el(k+'Status'),generation:0,url:null,last:'',pending:null};});
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(choices));}catch(e){}}
function cancel(s){s.generation++;if(s.pending){s.pending.abort();s.pending=null;}}
function clear(s){
 if(s.url){URL.revokeObjectURL(s.url);s.url=null;}
 s.last='';s.body.textContent='';
}
function current(s,g){return s.generation===g&&!s.tile.hidden&&!document.hidden;}
function replace(s,node,detail,url){clear(s);s.body.appendChild(node);s.last=detail;s.url=url||null;s.status.textContent=detail;}
function format(a){return new Date(a).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});}
function refresh(k){
 var s=slots[k],id=choices[k],f=source[id];
 if(id==='off'||document.hidden)return;
 cancel(s);
 var g=s.generation, init={cache:'no-store'};
 if(typeof AbortController!=='undefined'){s.pending=new AbortController();init.signal=s.pending.signal;}
 if(!s.last)s.status.textContent=f.path.indexOf('/live/radar/')===0?'Loading '+f.credit+'…':'Loading…';
 function failed(code){
  var labels={timeout:'Provider timeout',network:'Connection failed',upstream:'Provider unavailable',image:'Image not usable',busy:'Feed busy; try again',display:'TV could not display image'};
  var label=typeof code==='string'&&Object.prototype.hasOwnProperty.call(labels,code)?labels[code]:'Feed unavailable';
  if(typeof code==='string'&&/^http-[345][0-9]{2}$/.test(code))label='Provider HTTP '+code.substring(5);
  if(current(s,g))s.status.textContent=s.last?'Refresh failed · '+s.last:f.credit+' · '+label;
 }
 fetch(f.path,init).then(function(res){
  if(!current(s,g))return;
  if(!res.ok){failed(res.headers&&res.headers.get('X-Pixel-Feed-Status'));return;}
  function detail(updated){
   var frame=f.path.indexOf('/live/radar/')===0?res.headers.get('X-Pixel-Radar-Frame'):null;
   return f.credit+(frame==='Previous frame'?' · Previous frame':'')+' · '+(updated>0?((Date.now()-updated>f.maxAge?'Stale · ':'')+format(updated)):'Image time unknown');
  }
  return res.blob().then(function(blob){
   if(!current(s,g))return;
   var url=URL.createObjectURL(blob),img=document.createElement('img');
   img.alt=f.name;
   img.onload=function(){
    if(current(s,g))replace(s,img,detail(Number(res.headers.get('X-Pixel-Modified'))),url);
    else URL.revokeObjectURL(url);
   };
   img.onerror=function(){URL.revokeObjectURL(url);failed('display');};
   img.src=url;
  });
 }).catch(failed);
}
function render(k){
 var s=slots[k],id=choices[k];
 cancel(s);clear(s);
 s.tile.hidden=false;s.title.textContent=id==='off'?'Feed off':source[id].name;
 if(id==='off'){s.status.textContent='Choose a source when you want one.';}
 el(k+'Feed').setAttribute('aria-label',(k==='left'?'Feed A: ':'Feed B: ')+source[id].name);
 refresh(k);
}
function close(){
 if(!active)return false;
 var opener=el(active+'Feed');active=null;
 el('feedMenu').hidden=true;screen='main';opener.setAttribute('aria-expanded','false');opener.focus();
 return true;
}
function open(k){
 if(active)close();
 active=k;el('feedMenu').hidden=false;el(k+'Feed').setAttribute('aria-expanded','true');
 showMenu('main',0);
}
function selectFeed(id){
 if(!active||!valid(id))return;
 var k=active;
 if(choices[k]!==id){choices[k]=id;persist();render(k);if(window.pixelRefreshForecast)window.pixelRefreshForecast();if(window.pixelRefreshNews)window.pixelRefreshNews();}
 close();
}
function addButton(name,id,fn){
 var b=document.createElement('button');b.textContent=name;b.dataset.source=id;
 b.setAttribute('aria-pressed',String(choices[active]===id));
 b.onclick=fn;el('feedChoices').appendChild(b);buttons.push(b);
}
function listing(){
 return screen==='states'?Object.keys(byArea).sort():byArea[area]||[];
}
function showMenu(mode,number){
 screen=mode;page=number;
 el('feedChoices').textContent='';buttons=[];
 var list=listing(), maxPage=Math.max(0,Math.ceil(list.length/pageSize)-1);
 var title=active==='left'?'Choose Feed A':'Choose Feed B';
 el('radarPages').hidden=mode==='main';
 el('radarPrev').hidden=page===0;
 el('radarNext').hidden=page>=maxPage;
 el('swapFeeds').hidden=mode!=='main';
 el('closeFeeds').textContent=mode==='main'?'CLOSE':'BACK';
 if(mode==='main'){
  addButton('Local radar · choose state','local-radar',function(){showMenu('states',0);});
  options.filter(function(o){return !station(o[0]);}).forEach(function(o){addButton(o[1],o[0],function(){selectFeed(o[0]);});});
 }else{
  title=(mode==='states'?'Local radar · choose state':area+' · choose a radar station')+' · '+(page+1)+'/'+(maxPage+1);
  list.slice(page*pageSize,(page+1)*pageSize).forEach(function(id){
   if(mode==='states')addButton(id,id,function(){area=id;showMenu('stations',0);});
   else addButton(source[id].name+(mode==='stations'?' · '+id:''),id,function(){selectFeed(id);});
  });
 }
 el('feedMenuTitle').textContent=title;
 (buttons.filter(function(b){return b.dataset.source===choices[active];})[0]||buttons[0]||el('closeFeeds')).focus();
}
el('radarPrev').onclick=function(){if(active&&screen!=='main'&&page>0)showMenu(screen,page-1);};
el('radarNext').onclick=function(){if(active&&screen!=='main'&&(page+1)*pageSize<listing().length)showMenu(screen,page+1);};
function back(){
 if(!active)return false;
 if(screen==='stations')showMenu('states',Math.floor(Object.keys(byArea).sort().indexOf(area)/pageSize));
 else if(screen==='states')showMenu('main',0);
 else return close();
 return true;
}
el('swapFeeds').onclick=function(){
 if(!active)return;
 if(choices.left!==choices.right){var temp=choices.left;choices.left=choices.right;choices.right=temp;persist();order.forEach(render);}
 close();
};
el('closeFeeds').onclick=back;
window.pixelTilesBack=back;
window.pixelTilesKey=function(key){
 if(!active)return false;
 var controls=buttons.concat((screen==='main'?[el('swapFeeds')]:[el('radarPrev'),el('radarNext')].filter(function(b){return !b.hidden;})),[el('closeFeeds')]);
 var i=Math.max(0,controls.indexOf(document.activeElement));
 if(key==='Enter'){controls[i].click();return true;}
 if(/^Arrow/.test(key)){
  var delta=key==='ArrowLeft'?-1:key==='ArrowRight'?1:key==='ArrowUp'?-2:2;
  var next=i+delta;
  if(next<0||next>=controls.length)next=delta<0?controls.length-1:0;
  controls[next].focus();
 }
 return true;
};
order.forEach(function(k){el(k+'Feed').onclick=function(){open(k);};render(k);});
document.addEventListener('visibilitychange',function(){
 order.forEach(function(k){if(document.hidden)cancel(slots[k]);else refresh(k);});
});
setInterval(function(){order.forEach(refresh);},300000);
})();
