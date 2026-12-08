'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'), {runInNewContext}=require('node:vm');
const board=require('../app/src/main/assets/customization.js');
const defaults=board.normalize();
assert.deepEqual(defaults.order,['weather','clock','feed-a','feed-b']);
assert.deepEqual(board.normalize({order:['clock','clock','weather','feed-a'],colors:{clock:'__proto__',weather:'amber'}}),{order:defaults.order,colors:{...defaults.colors,weather:'amber'}});
assert.deepEqual(board.swap(defaults,'clock','feed-a').order,['weather','feed-a','clock','feed-b']);
assert.deepEqual(board.swap(defaults,'bad','clock'),defaults);
assert.equal(board.recolor(defaults,'clock','plum').colors.clock,'plum');
assert.equal(defaults.colors.clock,'mint');
function contrast(a,b){
 function l(s){return s.match(/../g).map(hex=>parseInt(hex,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((o,n,i)=>o+n*[.2126,.7152,.0722][i],0)}
 const x=l(a),y=l(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
const css=fs.readFileSync('app/src/main/assets/customization.css','utf8');
const matches=[...css.matchAll(/--tile-accent:#([a-f0-9]{6});--tile-top:#([a-f0-9]{6});--tile-base:#([a-f0-9]{6})/g)];
assert.equal(matches.length,5);
for(const [,accent,top,base] of matches){
 for(const background of [top,base])for(const foreground of [accent,'e1eef1','f2f8ff'])assert(contrast(foreground,background)>=4.5,{foreground,background});
}
// Exercise actual layout controller and focus logic without a TV dependency.
let doc={activeElement:null,listeners:{}}, nodes={}, saved={'pixel-tv-board-v1':'{bad','pixel-live-tiles':'keep'};
class El{
 constructor(){this.children=[];this.hidden=false;this.style={};this.dataset={};this.attr={};this.listeners={};this.classList={toggle(){}};this._text='';}
 set textContent(v){this.children=[];this._text=v;}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join('');}
 appendChild(e){this.children.push(e);return e;}
 insertBefore(node,before){this.children=this.children.filter(e=>e!==node);const j=this.children.indexOf(before);this.children.splice(j<0?this.children.length:j,0,node);}
 addEventListener(k,f){this.listeners[k]=f;}
 setAttribute(k,v){this.attr[k]=v;}
 focus(){doc.activeElement=this;}
 click(){this.listeners.click?.();}
 querySelector(s){return this.children.find(x=>s.includes('"'+x.dataset.boardTile+'"'));}
 querySelectorAll(){return [...nodes.layoutSlots.children,...nodes.layoutPalette.children,nodes.layoutMove,nodes.layoutReset,nodes.layoutDone];}
}
['tileLayout','customize','layoutSlots','layoutPalette','boardRow','layoutStatus','layoutMove','layoutReset','layoutDone'].forEach(k=>nodes[k]=new El());
nodes.tileLayout.hidden=true;
board.ids.forEach(id=>{const t=new El();t.dataset.boardTile=id;nodes.boardRow.appendChild(t);});
doc.getElementById=k=>nodes[k];
doc.createElement=()=>new El();doc.createTextNode=s=>({textContent:s});
doc.addEventListener=(k,f)=>doc.listeners[k]=f;
const win={document:doc,localStorage:{getItem:k=>saved[k],setItem:(k,v)=>{saved[k]=v;}}};
const boot=()=>runInNewContext(fs.readFileSync('app/src/main/assets/customization.js','utf8'),{window:win});
boot();
nodes.customize.click();
assert.equal(nodes.tileLayout.hidden,false);
assert.equal(nodes.customize.attr['aria-expanded'],'true');
assert.equal(doc.activeElement.attr['aria-label'],'Position 1: Current weather');
win.pixelLayoutKey('ArrowRight');
win.pixelLayoutKey('Enter'); // clock
assert.equal(nodes.layoutSlots.children[1].attr['aria-pressed'],'true');
win.pixelLayoutKey('ArrowDown');win.pixelLayoutKey('ArrowRight');win.pixelLayoutKey('Enter'); // Plum
assert.equal(nodes.boardRow.children[1].dataset.boardColor,'plum');
assert.equal(JSON.parse(saved['pixel-tv-board-v1']).colors.clock,'plum');
nodes.layoutMove.click();
win.pixelLayoutKey('ArrowRight');win.pixelLayoutKey('ArrowRight');win.pixelLayoutKey('Enter');
assert.deepEqual(nodes.boardRow.children.map(t=>t.dataset.boardTile),['weather','feed-b','feed-a','clock']);
assert.deepEqual(nodes.boardRow.children.map(t=>t.style.gridColumn),['1','2','3','4']);
assert.equal(doc.activeElement.attr['aria-label'],'Position 4: Home clock');
nodes.layoutMove.click();assert.equal(win.pixelLayoutBack(),true);assert.equal(nodes.tileLayout.hidden,false);
assert.equal(win.pixelLayoutBack(),true);assert.equal(nodes.tileLayout.hidden,true);
assert.equal(doc.activeElement,nodes.customize);
boot(); // Simulated application relaunch loads setting and keeps unrelated feed state.
assert.equal(nodes.boardRow.children[3].dataset.boardColor,'plum');
assert.equal(nodes.boardRow.children[3].dataset.boardTile,'clock');
nodes.customize.click();nodes.layoutReset.click();
assert.deepEqual(JSON.parse(saved['pixel-tv-board-v1']),defaults);
assert.equal(saved['pixel-live-tiles'],'keep');
nodes.layoutDone.click();assert.equal(doc.activeElement,nodes.customize);
console.log('PASS: 4 tile positions, 5 contrast-checked colors, invalid-state fallback, D-pad color+swap, Back cancellation and focus restore, saved reload, and reset scope.');
