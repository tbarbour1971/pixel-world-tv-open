const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const script=fs.readFileSync('app/src/main/assets/tiles.js','utf8');
const flush=()=>new Promise(setImmediate);
function boot(saved={}){
 const nodes={},requests=[],callbacks={},revoked=[];let doc, count=0;
 function node(){return {hidden:false,children:[],attrs:{},dataset:{},text:'',appendChild(n){this.children.push(n)},focus(){doc.activeElement=this},click(){this.onclick()},setAttribute(k,v){this.attrs[k]=v},set textContent(v){this.text=v;this.children=[]},get textContent(){return this.text}}}
 const el=k=>nodes[k]||=(node());
 doc={hidden:false,getElementById:el,createElement:node,addEventListener:(k,f)=>{callbacks[k]=f}};
 const window={};vm.runInNewContext(fs.readFileSync('app/src/main/assets/radar-stations.js','utf8'),{window});el('feedMenu').hidden=true;
 vm.runInNewContext(script,{window,document:doc,AbortController,localStorage:{getItem:k=>saved[k],setItem:(k,v)=>{saved[k]=v}},
 URL:{createObjectURL:()=>`blob:${++count}`,revokeObjectURL:x=>revoked.push(x)},
 fetch:(path,init)=>new Promise(resolve=>requests.push({path,init,resolve})),setInterval:f=>{callbacks.tick=f}});
 const btn=id=>el('feedChoices').children.find(b=>b.dataset.source===id);
 function choose(side,id){el(side+'Feed').click();btn(id).click()}
 function radar(side,area,id){el(side+'Feed').click();btn('local-radar').click();while(!btn(area)){assert(!el('radarNext').hidden);el('radarNext').click()}btn(area).click();btn(id).click()}
 return {el,requests,callbacks,revoked,doc,window,btn,choose,radar};
}
(async()=>{
 const saved={'pixel-live-station':'KCLE','pixel-live-extra':'satellite'}, b=boot(saved);
 const {el,requests:r,window:w,callbacks:c,doc}=b;
 assert.deepEqual(r.map(x=>x.path),['/live/radar/KCLE','/live/extra/satellite']);
 assert.equal(el('leftTitle').textContent,'Cleveland radar');
 assert.equal(el('rightTitle').textContent,'Great Lakes satellite');
 const image=()=>({ok:true,headers:{get:()=>String(Date.now()-9*3600000)},blob:()=>Promise.resolve({})});
 const created=[];const create=doc.createElement;doc.createElement=t=>{const n=create();if(t==='img')created.push(n);return n};
 r[0].resolve(image());r[1].resolve(image());await flush();
 created[0].onload();created[1].onload();
 assert.match(el('leftStatus').textContent,/NWS · KCLE · Stale/);
 assert.match(el('rightStatus').textContent,/NOAA GOES-East · Stale/);
 el('leftFeed').click();assert.equal(doc.activeElement,b.btn('local-radar'));
 w.pixelTilesKey('Enter');assert.match(el('feedMenuTitle').textContent,/choose state/);w.pixelTilesBack();w.pixelTilesBack();
 b.radar('left','MI','KAPX');
 assert.equal(el('leftTitle').textContent,'Northern Michigan radar');assert.equal(el('rightTitle').textContent,'Great Lakes satellite');
 assert.equal(doc.activeElement,el('leftFeed'));
 el('rightFeed').click();assert.equal(w.pixelTilesBack(),true);assert.equal(doc.activeElement,el('rightFeed'));
 el('rightFeed').click();el('swapFeeds').click();
 assert.equal(r[2].init.signal.aborted,true);r[2].resolve(image());
 assert.deepEqual(JSON.parse(saved['pixel-live-tiles']),{left:'satellite',right:'KAPX'});
 r[3].resolve(image());r[4].resolve({ok:false,headers:{get:()=>'timeout'}});await flush();
 assert.equal(created.length,3);created[2].onload();
 assert.equal(el('rightBody').children.length,0);assert.match(el('rightStatus').textContent,/KAPX · Provider timeout/);
 assert.equal(el('leftBody').children[0].alt,'Great Lakes satellite');
 c.tick();r[5].resolve({ok:false});r[6].resolve({ok:false});await flush();
 assert.equal(el('leftBody').children.length,1);assert.match(el('leftStatus').textContent,/Refresh failed/);
 b.choose('right','aurora');assert.equal(r[7].path,'/live/extra/aurora');
 b.choose('left','off');assert.equal(el('leftTitle').textContent,'Feed off');
 const count=r.length;doc.hidden=true;c.visibilitychange();c.tick();assert.equal(r.length,count);
 const reopen=boot(saved);assert.equal(reopen.el('leftTitle').textContent,'Feed off');assert.equal(reopen.el('rightTitle').textContent,'Northern lights forecast');
 const california=boot();california.radar('left','CA','KMUX');
 assert.equal(california.requests.at(-1).path,'/live/radar/KMUX');
 california.el('rightFeed').click();assert.equal(california.btn('camera-list'),undefined);
 const mosaic=boot();
 assert.equal(mosaic.requests[0].path,'/live/radar/CONUS');
 assert.equal(mosaic.requests[1].path,'/live/extra/satellite');
 mosaic.requests[0].resolve({ok:false,headers:{get:()=> 'http-503'}});
 await flush();
 assert.match(mosaic.el('leftStatus').textContent,/U.S. mosaic · Provider HTTP 503/);
 assert.equal(mosaic.el('rightTitle').textContent,'Great Lakes satellite');
 console.log('PASS: public source picker, independent failure states, California and Michigan station routes, focus, swap, migration and Off.');
})().catch(e=>{console.error(e);process.exitCode=1});
