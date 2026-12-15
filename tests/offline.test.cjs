// No browser dependencies. Exercise the shipped clock/navigation script in a bounded DOM double.
const {runInNewContext}=require('node:vm');const fs=require('node:fs');const assert=require('node:assert/strict');
let nodes={};function element(){return {style:{},children:[],hidden:true,textContent:'',appendChild(x){this.children.push(x)},querySelector(s){return this[s]||(this[s]=element())},focus(){document.activeElement=this},click(){if(this.onclick)this.onclick()},cloneNode(){return element()}}}
const document={body:element(),activeElement:null,hidden:false,getElementById(id){if(id==="feed")return null;return nodes[id]||(nodes[id]=element())},createElement:element,addEventListener(){}};let timers=new Set(), next=0, saved={};const window={location:{href:""}};
const ctx={document,window,Intl,Date,innerWidth:1920,innerHeight:1080,localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v},addEventListener(){},setInterval(){timers.add(++next);return next},clearInterval(n){timers.delete(n)}};
runInNewContext(fs.readFileSync('app/src/main/assets/offline.js','utf8'),ctx);
assert.equal(nodes.lowerLeftClocks.children.length,6);assert.equal(nodes.lowerRightClocks.children.length,6);assert.equal(document.body.style.transform,'scale(1.5)');assert.equal(timers.size,1);
assert.match(nodes.localTime.textContent,/\d{2}:\d{2}:\d{2}/);
window.pixelKey('ArrowRight');assert.equal(document.activeElement,nodes.format);window.pixelKey('Enter');assert.equal(saved['pixel-tv-12h'],'true');assert.equal(nodes.format.textContent,'12 HOUR');
for(let k=0;k<7;k++)window.pixelKey('ArrowRight');assert.equal(document.activeElement,nodes.idleSetup);window.pixelKey('Enter');assert.equal(window.location.href,'pixel-world://idle-setup');window.pixelKey('ArrowRight');window.pixelKey('Enter');assert.equal(nodes.helpPanel.hidden,false);assert.equal(document.activeElement,nodes.forecastSetup);window.pixelKey('Enter');assert.equal(window.location.href,'pixel-world://forecast-setup');window.pixelKey('ArrowRight');assert.equal(document.activeElement,nodes.newsSource);assert.equal(window.pixelBack(),true);assert.equal(nodes.helpPanel.hidden,true);assert.equal(window.pixelBack(),false);
nodes.leftFeed.focus();
for(const id of ['rightFeed','lowerLeftFeed','lowerRightFeed','lowerExtraFeed','customize']){
 window.pixelKey('ArrowRight');assert.equal(document.activeElement,nodes[id]);
}
for(const id of ['lowerExtraFeed','lowerRightFeed','lowerLeftFeed','rightFeed','leftFeed']){
 window.pixelKey('ArrowLeft');assert.equal(document.activeElement,nodes[id]);
}
window.pixelPause();assert.equal(timers.size,0);window.pixelResume();window.pixelResume();assert.equal(timers.size,1);
// Validate known calendar-boundary and seasonal-zone behavior delegated to Intl.
function clock(iso,zone){return new Intl.DateTimeFormat('en-GB',{timeZone:zone,month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(iso))}
assert.match(clock('2026-11-20T23:30:00Z','Asia/Seoul'),/21\/11.*08:30/);
assert.match(clock('2026-07-01T12:00:00Z','Europe/London'),/13:00/);
assert.match(clock('2026-01-01T12:00:00Z','Europe/London'),/12:00/);
assert.match(clock('2026-11-20T12:00:00Z','Asia/Kolkata'),/17:30/);
console.log('PASS: 12 clocks, fit scaling, D-pad/OK, 12h preference, help/Back, pause/resume single timer, date boundary, DST, half-hour zone. Node DOM double; not Android UI proof.');
