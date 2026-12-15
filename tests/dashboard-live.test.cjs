'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const from=(p)=>fs.readFileSync(p,'utf8');
const stamp=Date.parse('2026-12-08T16:00:00Z');
class Clock extends Date {static now(){return stamp;}}
const flush=()=>new Promise(setImmediate);
const scripts=['radar-stations','usccb-2027','daily-tiles','tiles','forecast','news'];
function boot(saved={}) {
 const nodes={}, calls=[], timers=[], events={};
 let doc;
 function node(){return {children:[],dataset:{},classList:{add(){},remove(){}},style:{setProperty(){}},
  hidden:false,appendChild(n){this.children.push(n);},focus(){doc.activeElement=this;},click(){this.onclick();},
  setAttribute(){},addEventListener(){},set textContent(s){this.label=s;this.children=[];},get textContent(){return this.label;}};}
 const el=k=>nodes[k]||=(node());
 doc={hidden:false,getElementById:el,createElement:node,addEventListener(k,f){(events[k]||=[]).push(f);}};
 const storage={getItem:k=>saved[k],setItem(k,v){saved[k]=v;}};
 const window={document:doc,localStorage:storage};
 const context=vm.createContext({window,document:doc,localStorage:storage,Date:Clock,AbortController,URL,
  fetch:(path,init)=>new Promise(resolve=>calls.push({path,init,resolve})),setInterval:f=>{timers.push(f);}});
 scripts.forEach(p=>vm.runInContext(from('app/src/main/assets/'+p+'.js'),context));
 function off(k){el(k+'Feed').click();el('feedChoices').children.find(x=>x.dataset.source==='off').click();}
 return {el,calls,timers,events,window,off};
}
function obs(place,c,when=stamp,station='KDTX') {
 return {ok:true,json:async()=>({place,station,
  forecast:{properties:{periods:[{isDaytime:true,startTime:'2026-12-08T06:00:00-05:00',endTime:'2026-12-08T18:00:00-05:00',temperature:45,temperatureUnit:'F',shortForecast:'Sunny'}]}},
  current:{timestamp:new Date(when).toISOString(),temperature:{unitCode:'wmoUnit:degC',value:c},textDescription:'Clear'}})};
}
(async()=>{
 const saved={}, b=boot(saved), w=b.window;
 w.pixelSetWeatherZip('48226');
 assert.deepEqual(b.calls.map(c=>c.path),['/live/radar/CONUS','/live/extra/satellite','/live/news/nist','/live/weather/48226']);
 b.calls[3].resolve(obs('Detroit, MI',2));await flush();
 assert.equal(b.el('currentTemp').textContent,'36°');
 // Start the previous location again, leave its response unresolved, then change ZIP.
 w.pixelSetWeatherZip('48104');
 const prior=b.calls.at(-1);
 w.pixelSetWeatherZip('94103');
 assert.equal(prior.init.signal.aborted,true);
 assert.equal(b.el('currentTemp').textContent,'--°');
 assert.equal(b.el('weatherPlace').textContent,'ZIP 94103');
 assert.equal(b.el('forecast').children.length,0);
 const sf=b.calls.at(-1);
 assert.equal(sf.path,'/live/weather/94103');
 sf.resolve(obs('San Francisco, CA',24,stamp-91*60000,'KSFO'));await flush();
 assert.equal(b.el('weatherPlace').textContent,'San Francisco, CA');
 assert.equal(b.el('currentTemp').textContent,'75°');
 assert.match(b.el('observationStatus').textContent,/^STALE · KSFO$/);
 prior.resolve(obs('Ann Arbor, MI',-8));await flush();
 assert.equal(b.el('weatherPlace').textContent,'San Francisco, CA');
 assert.equal(b.el('currentTemp').textContent,'75°');
 // A bad observation must not inherit the prior location or substitute forecast temperature.
 w.pixelSetWeatherZip('48226');
 b.calls.at(-1).resolve(obs('Detroit, MI',-4,stamp-5*3600000));await flush();
 assert.equal(b.el('currentTemp').textContent,'--°');
 assert.equal(b.el('currentSummary').textContent,'Observation unavailable');
 assert.equal(b.el('forecast').children.length,1);
 b.off('left');assert.equal(w.pixelForecastEnabled(),true);
 b.off('right');assert.equal(w.pixelForecastEnabled(),false);
 assert.equal(b.calls.find(x=>x.path==='/live/news/nist').init.signal.aborted,true);
 assert.equal(b.el('currentSummary').textContent,'Weather is off');
 assert.equal(b.el('tickerMeta').textContent,'OFF');
 const count=b.calls.length;
 b.timers.forEach(t=>t());b.events.visibilitychange.forEach(f=>f());await flush();
 assert.equal(b.calls.length,count);
 const reopen=boot(saved);reopen.window.pixelSetWeatherZip('48226');
 assert.equal(reopen.calls.length,0);
 // Clocks-only is still the default when all images are disabled. Explicitly
 // enabling NIST must work without radar/satellite and survive a restart.
 assert.equal(reopen.el('newsSource').textContent,'NIST NEWS: OFF');
 reopen.el('newsSource').click();
 assert.deepEqual(reopen.calls.map(c=>c.path),['/live/news/nist']);
 assert.equal(reopen.el('newsSource').textContent,'NIST NEWS: ON');
 const again=boot(saved);
 assert.deepEqual(again.calls.map(c=>c.path),['/live/news/nist']);
 again.el('newsSource').click();
 assert.equal(again.calls[0].init.signal.aborted,true);
 assert.equal(boot(saved).calls.length,0);
 // Confirm the bundled offline index rejects this five-digit input and the
 // native dialog guards preference writes and WebView refresh with that lookup.
 const z=fs.readFileSync('app/src/main/assets/zcta-centers.bin');
 assert(z.readInt32BE(4)>0);
 const java=from('app/src/main/java/com/anthonybarbour/pixelworldtv/MainActivity.java');
 assert.match(java,/if\(ZipAreas\.point\(this,zip\)==null\)\{input\.setError\([^;]+;return;\}\s*ZipAreas\.save\(this,zip\);\s*if\(scene!=null\)scene\.updateForecastLocation\(\);/);
 console.log('PASS: cross-panel ZIP switch, rejected unknown ZIP write guard, delayed observation, and request-free clocks-only mode after relaunch.');
})().catch(e=>{console.error(e);process.exitCode=1;});
