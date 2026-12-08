(function(root){
'use strict';
function normalize(payload,now){
 var p=payload&&payload.properties;
 if(!p||!Array.isArray(p.periods)||p.periods.length>40)return null;
 var days=[],seen=Object.create(null);
 var dates=new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:'UTC'});
 p.periods.forEach(function(period){
  if(!period||period.isDaytime!==true||period.temperatureUnit!=='F'||
     !Number.isInteger(period.temperature)||period.temperature<-100||period.temperature>145||
     typeof period.shortForecast!=='string'||typeof period.startTime!=='string')return;
  var start=Date.parse(period.startTime),end=Date.parse(period.endTime);
  if(!Number.isFinite(start)||!(end>now)||start>now+8*86400000)return;
  var key=period.startTime.slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(key)||seen[key])return;seen[key]=true;
  days.push({name:dates.format(new Date(key+'T12:00:00Z')),degrees:period.temperature,detail:period.shortForecast.trim().slice(0,80)});
 });
 if(!days.length)return null;
 var timestamp=Date.parse(p.updateTime||p.generatedAt||'');
 return {days:days.slice(0,7),updated:Number.isFinite(timestamp)&&timestamp<=now+300000?timestamp:null};
}
function unit(o,want,min,max){return o&&o.unitCode===want&&Number.isFinite(o.value)&&o.value>=min&&o.value<=max?o.value:null;}
function current(p,now){
 if(!p)return null;
 var when=Date.parse(p.timestamp);
 if(!Number.isFinite(when)||when>now+300000||now-when>4*3600000)return null;
 var c=unit(p.temperature,'wmoUnit:degC',-75,65), h=unit(p.relativeHumidity,'wmoUnit:percent',0,100);
 var k=unit(p.windSpeed,'wmoUnit:km_h-1',0,400);
 var detail=typeof p.textDescription==='string'?p.textDescription.trim().slice(0,48):'';
 if(c===null&&!detail)return null;
 return {degrees:c===null?null:Math.round(c*9/5+32),humidity:h===null?null:Math.round(h),wind:k===null?null:Math.round(k/1.609344),detail:detail,when:when};
}
if(typeof module==='object'&&module.exports){module.exports=normalize;module.exports.current=current;return;}
var doc=root.document, panel=doc.getElementById('forecast'), status=doc.getElementById('forecastStatus');
if(!panel||!status)return;
var zip=null, latest=null, next=0, request=null, generation=0;
function set(id,words){var e=doc.getElementById(id);if(e)e.textContent=words;}
function temperature(o){return o===null?'--°':o+'°';}
function renderCurrent(data){
 var o=current(data&&data.current,Date.now());
 set('currentTemp',temperature(o?o.degrees:null));
 set('currentHumidity',o&&o.humidity!==null?o.humidity+'%':'--');
 set('currentWind',o&&o.wind!==null?o.wind+' mph':'--');
 set('currentSummary',o&&o.detail?o.detail:'Observation unavailable');
 var ico=o&&/snow|flurr/i.test(o.detail)?'❄':o&&/rain|shower|drizzle/i.test(o.detail)?'☂':o&&/clear|sun/i.test(o.detail)?'☀':o&&/cloud|fog|mist/i.test(o.detail)?'☁':'▦';
 set('currentIcon',ico);
 var code=data&&/^[A-Z0-9]{3,8}$/.test(data.station)?' · '+data.station:'';
 set('observationStatus',o?(Date.now()-o.when>5400000?'STALE':'NWS')+code:'NWS');
}
function show(){
 if(!latest)return;
 set('weatherPlace',typeof latest.place==='string'?latest.place.slice(0,55):'Local conditions');
 renderCurrent(latest);
 var predicted=normalize(latest.forecast,Date.now());
 panel.textContent='';
 if(!predicted){status.textContent='NWS · Forecast unavailable';return;}
 predicted.days.forEach(function(d){
  var card=doc.createElement('div'),day=doc.createElement('span'),degrees=doc.createElement('b'),detail=doc.createElement('small');
  card.className='forecast-card'; day.textContent=d.name; degrees.textContent=d.degrees+'°F'; detail.textContent=d.detail;
  card.appendChild(day);card.appendChild(degrees);card.appendChild(detail);panel.appendChild(card);
 });
 var age=predicted.updated===null?null:Date.now()-predicted.updated;
 status.textContent=age===null?'NWS · Update time unknown':age>6*60*60*1000?'NWS · Stale forecast':'NWS · '+new Date(predicted.updated).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+' device time';
}
function stop(){generation++;if(request){request.abort();request=null;}}
function refresh(){
 if(doc.hidden||!zip||!root.pixelForecastEnabled||!root.pixelForecastEnabled()){
  stop();
  if(!doc.hidden&&zip){latest=null;next=0;panel.textContent='';status.textContent='NWS · Off with both feeds';renderCurrent(null);set('currentSummary','Weather is off');}
  return;
 }
 if(request||Date.now()<next)return;
 var g=++generation; request=new AbortController();
 if(!latest){status.textContent='NWS · Loading';set('currentSummary','Loading observation…');}
 fetch('/live/weather/'+zip,{cache:'no-store',signal:request.signal}).then(function(r){
  if(!r.ok)throw Error('Weather unavailable');return r.json();
 }).then(function(body){
  if(g!==generation)return;
  latest=body;next=Date.now()+10*60*1000;show();
 }).catch(function(){
  if(g!==generation)return;
  next=Date.now()+5*60*1000;
  if(latest){show();status.textContent='NWS · Refresh failed · Prior forecast';}
  else {panel.textContent='';status.textContent='NWS · Weather unavailable';renderCurrent(null);}
 }).finally(function(){if(g===generation)request=null;});
}
root.pixelSetWeatherZip=function(z){
 if(typeof z!=='string'||!/^\d{5}$/.test(z)||zip===z)return;
 stop();zip=z;latest=null;next=0;panel.textContent='';renderCurrent(null);set('weatherPlace','ZIP '+z);refresh();
};
root.pixelRefreshForecast=refresh;
doc.addEventListener('visibilitychange',refresh);
setInterval(refresh,60000);
})(typeof window==='undefined'?this:window);
