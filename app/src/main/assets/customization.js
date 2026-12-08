(function(root, factory){
'use strict';
var Board=factory();
if(typeof module==='object'&&module.exports){module.exports=Board;return;}
var doc=root.document;
function el(id){return doc.getElementById(id);}
var host=el('tileLayout'), opener=el('customize'), grid=el('layoutSlots'), palette=el('layoutPalette'), row=el('boardRow');
if(!host||!opener||!grid||!palette||!row)return;
var store='pixel-tv-board-v1', raw;
try{raw=JSON.parse(root.localStorage.getItem(store));}catch(e){}
var board=Board.normalize(raw), selected=board.order[0], moving=false, open=false;
var live=el('layoutStatus'), move=el('layoutMove'), reset=el('layoutReset'), done=el('layoutDone');
var cards={};
Board.ids.forEach(function(id){cards[id]=row.querySelector('[data-board-tile="'+id+'"]');});
function persist(){
 try{root.localStorage.setItem(store,JSON.stringify(board));return true;}catch(e){return false;}
}
function announce(message){live.textContent=message;}
function saved(message){announce(persist()?message:message+' Couldn’t save on this TV.');}
function paint(){
 board.order.forEach(function(id,i){
  var card=cards[id];card.style.gridColumn=String(i+1);
  card.dataset.boardColor=board.colors[id];
  card.dataset.boardPosition=String(i+1);
  if(card!==row.children[i])row.insertBefore(card,row.children[i]||null);
 });
}
function makeButton(label,cls,fn){
 var b=doc.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',fn);return b;
}
function highlight(){
 Array.prototype.forEach.call(grid.children,function(b){b.setAttribute('aria-pressed',String(b.dataset.tile===selected));});
 Array.prototype.forEach.call(palette.children,function(b){b.setAttribute('aria-pressed',String(b.dataset.theme===board.colors[selected]));});
 move.textContent=moving?'CANCEL MOVE':'MOVE TILE';
 move.setAttribute('aria-pressed',String(moving));
 host.classList.toggle('is-moving',moving);
}
function draw(){
 grid.textContent='';
 board.order.forEach(function(id,i){
  var b=makeButton('', 'layout-slot',function(){
   if(moving){
    if(selected===id){ moving=false;announce('Move canceled.');highlight();return; }
    var focusSlot=i;board=Board.swap(board,selected,id);moving=false;paint();draw();
    saved(Board.names[selected]+' moved to position '+(focusSlot+1)+'.');
    grid.children[focusSlot].focus();
   }else{selected=id;highlight();announce(Board.names[id]+' selected. Choose a color or Move tile.');}
  });
  var index=doc.createElement('span');index.textContent='0'+(i+1);index.setAttribute('aria-hidden','true');
  b.appendChild(index);b.appendChild(doc.createTextNode(Board.names[id]));
  b.dataset.tile=id;b.dataset.boardColor=board.colors[id];
  b.setAttribute('aria-label', 'Position '+(i+1)+': '+Board.names[id]);grid.appendChild(b);
 });
 highlight();
}
Object.keys(Board.palettes).forEach(function(id){
 var b=makeButton(Board.palettes[id], 'layout-color',function(){
  if(moving){announce('Choose a position or cancel the move first.');return;}
  board=Board.recolor(board,selected,id);paint();
  Array.prototype.forEach.call(grid.children,function(b){b.dataset.boardColor=board.colors[b.dataset.tile];});
  highlight();saved(Board.names[selected]+' is now '+Board.palettes[id]+'.');
 });
 b.dataset.theme=id;b.dataset.boardColor=id;palette.appendChild(b);
});
function start(){
 if(open)return;
 open=true;moving=false;host.hidden=false;opener.setAttribute('aria-expanded','true');
 draw();announce('Choose a tile, then pick its color or move it.');
 grid.children[board.order.indexOf(selected)].focus();
}
function close(){
 if(!open)return false;
 if(moving){moving=false;highlight();announce('Move canceled.');return true;}
 open=false;host.hidden=true;opener.setAttribute('aria-expanded','false');opener.focus();return true;
}
move.addEventListener('click',function(){
 moving=!moving;highlight();
 announce(moving?'Choose a position to swap with '+Board.names[selected]+'.':'Move canceled.');
 if(moving)grid.children[board.order.indexOf(selected)].focus();
});
reset.addEventListener('click',function(){
 if(moving){announce('Choose a position or cancel the move first.');return;}
 board=Board.normalize();selected=board.order[0];paint();draw();saved('Default layout and colors restored.');reset.focus();
});
done.addEventListener('click',function(){moving=false;close();});
opener.addEventListener('click',start);
root.pixelLayoutBack=close;
root.pixelLayoutKey=function(key){
 if(!open)return false;
 var buttons=[Array.prototype.slice.call(grid.children),Array.prototype.slice.call(palette.children),[move,reset,done]];
 var r=0,c=0;
 buttons.some(function(list,i){var j=list.indexOf(doc.activeElement);if(j<0)return false;r=i;c=j;return true;});
 if(key==='Enter'){buttons[r][c].click();return true;}
 if(key==='ArrowUp'||key==='ArrowDown'){
  var next=(r+(key==='ArrowUp'?2:1))%3;
  c=Math.round(c*(buttons[next].length-1)/(buttons[r].length-1));r=next;
 }else if(key==='ArrowLeft'||key==='ArrowRight'){
  c=(c+(key==='ArrowLeft'?-1:1)+buttons[r].length)%buttons[r].length;
 }else{return false;}
 buttons[r][c].focus();return true;
};
doc.addEventListener('keydown',function(e){
 if(!open||e.key!=='Tab')return;
 var b=Array.prototype.slice.call(host.querySelectorAll('button')),i=b.indexOf(doc.activeElement);
 b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus();e.preventDefault();
});
paint();
})(typeof window==='undefined'?this:window,function(){
'use strict';
var ids=['weather','clock','feed-a','feed-b'];
var names={weather:'Current weather',clock:'Home clock','feed-a':'Feed A','feed-b':'Feed B'};
var palettes={mint:'Mint',sky:'Sky',plum:'Plum',amber:'Amber',slate:'Slate'};
var defaults={weather:'sky',clock:'mint','feed-a':'plum','feed-b':'amber'};
function validPalette(key){return typeof key==='string'&&Object.prototype.hasOwnProperty.call(palettes,key);}
function normalize(input){
 var order=input&&input.order,colors=input&&input.colors,out={order:ids.slice(),colors:{}};
 if(Array.isArray(order)&&order.length===ids.length&&ids.every(function(id){return order.indexOf(id)!==-1;}))out.order=order.slice();
 ids.forEach(function(id){out.colors[id]=colors&&validPalette(colors[id])?colors[id]:defaults[id];});
 return out;
}
function swap(board,a,b){
 var result=normalize(board),i=result.order.indexOf(a),j=result.order.indexOf(b);
 if(i!==-1&&j!==-1){result.order[i]=b;result.order[j]=a;}
 return result;
}
function recolor(board,id,color){
 var result=normalize(board);
 if(ids.indexOf(id)!==-1&&validPalette(color))result.colors[id]=color;
 return result;
}
return {ids:ids,names:names,palettes:palettes,normalize:normalize,swap:swap,recolor:recolor};
});
