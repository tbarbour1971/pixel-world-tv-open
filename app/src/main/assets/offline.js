/* Offline clock module. No connector, account, location, or news state. */
(function(){'use strict';
var zones=[['Turin','Europe/Rome'],['Seoul','Asia/Seoul'],['Bangalore','Asia/Kolkata'],['Beijing','Asia/Shanghai'],['São Caetano do Sul','America/Sao_Paulo'],['Toluca','America/Mexico_City'],['Yuma','America/Phoenix'],['Sydney','Australia/Sydney'],['London','Europe/London'],['Madrid','Europe/Madrid'],['Graz','Europe/Vienna'],['Munich','Europe/Berlin']];
function el(id){return document.getElementById(id);}var twelve=false,timer=null,cards=[],extraCards=[];
var dreaming=typeof location!=='undefined'&&location.search==='?dream=1';
var monotonic=function(){return typeof performance!=='undefined'?performance.now():Date.now();};
var idleStart=monotonic();
if(dreaming){document.body.className+=' dream';document.documentElement.style.background='#000';}
try{twelve=localStorage.getItem('pixel-tv-12h')==='true';}catch(e){}
function fit(){var s=Math.min(innerWidth/1280,innerHeight/720),left=(innerWidth-1280*s)/2,top=(innerHeight-720*s)/2;
if(dreaming){var pose=window.PixelIdlePose(innerWidth,innerHeight,monotonic()-idleStart);s=pose.scale;left=pose.left;top=pose.top;document.body.style.opacity=String(pose.opacity);}
document.body.style.transform='scale('+s+')';document.body.style.left=left+'px';document.body.style.top=top+'px';}

function fmt(date,zone,opts){if(zone)opts.timeZone=zone;return new Intl.DateTimeFormat('en-GB',opts).format(date);}
function tick(){if(dreaming)fit();var now=new Date();el('format').textContent=twelve?'12 HOUR':'24 HOUR';try{
el('localTime').textContent=fmt(now,null,{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:twelve});
el('localDate').textContent=fmt(now,null,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).toUpperCase();
el('localZone').textContent=(Intl.DateTimeFormat().resolvedOptions().timeZone||'Device time').split('/').pop().replace(/_/g,' ');
zones.forEach(function(z,i){var c=cards[i];c.querySelector('.time').textContent=fmt(now,z[1],{hour:'2-digit',minute:'2-digit',hour12:twelve});c.querySelector('.date').textContent=fmt(now,z[1],{weekday:'short',day:'2-digit',month:'short'}).toUpperCase();var h=Number(fmt(now,z[1],{hour:'2-digit',hour12:false}));c.querySelector('.sun').textContent=h>=7&&h<19?'☀':'☾';if(extraCards[i])['.time','.date','.sun'].forEach(function(sel){extraCards[i].querySelector(sel).textContent=c.querySelector(sel).textContent;});});
}catch(e){el('connection').textContent='CLOCK SUPPORT UNAVAILABLE';}}
zones.forEach(function(z,i){var c=document.createElement('article');c.className='clock';c.innerHTML='<div class="city"><span></span><span class="sun"></span></div><div class="time"></div><div class="date"></div>';c.querySelector('.city span').textContent=z[0];cards.push(c);el((i%6<3?'lowerLeft':'lowerRight')+'Clocks').appendChild(c);if(i%6<3){var e=c.cloneNode(true);el('lowerExtraClocks').appendChild(e);extraCards[i]=e;}});
el('format').onclick=function(){twelve=!twelve;try{localStorage.setItem('pixel-tv-12h',String(twelve));}catch(e){}tick();};
function closeHelp(){el('helpPanel').hidden=true;el('help').focus();}el('help').onclick=function(){el('helpPanel').hidden=false;el('forecastSetup').focus();};el('dismiss').onclick=closeHelp;el('forecastSetup').onclick=function(){window.location.href='pixel-world://forecast-setup';};
var idleSetup=el('idleSetup');if(idleSetup)idleSetup.onclick=function(){window.location.href='pixel-world://idle-setup';};
window.pixelBack=function(){if(window.pixelLayoutBack&&window.pixelLayoutBack())return true;if(!el('helpPanel').hidden){closeHelp();return true;}if(window.pixelTilesBack&&window.pixelTilesBack())return true;return false;};
window.pixelKey=function(key){if(window.pixelLayoutKey&&window.pixelLayoutKey(key))return;if(window.pixelTilesKey&&window.pixelTilesKey(key))return;var list=el('helpPanel').hidden?['format','leftFeed','rightFeed','lowerLeftFeed','lowerRightFeed','lowerExtraFeed','customize','idleSetup','help','rename'].map(el).filter(Boolean):['forecastSetup','newsSource','dismiss'].map(el).filter(Boolean);var current=document.activeElement;var index=list.indexOf(current);if(key==='Enter'){if(index<0)list[0].focus();else list[index].click();return;}var delta=(key==='ArrowLeft'||key==='ArrowUp')?-1:1;list[index<0?(delta>0?0:list.length-1):(index+delta+list.length)%list.length].focus();};
document.addEventListener('keydown',function(e){if(/^Arrow/.test(e.key)||e.key==='Enter'){e.preventDefault();window.pixelKey(e.key);}if(e.key==='Escape'){window.pixelBack();}});
window.pixelResume=function(){clearInterval(timer);tick();timer=setInterval(tick,1000);fit();};window.pixelPause=function(){clearInterval(timer);timer=null;};document.addEventListener('visibilitychange',function(){if(document.hidden)window.pixelPause();else window.pixelResume();});addEventListener('resize',fit);window.pixelResume();
})();
