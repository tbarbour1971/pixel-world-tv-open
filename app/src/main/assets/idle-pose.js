/* Local deterministic motion only; no timers, permissions, or network in this module. */
(function(root){
function pose(w,h,ms){
 var t=Math.max(0,ms)/1000,scale=Math.min(w/1280,h/720)*0.88;
 return {scale:scale,left:(w-1280*scale)/2+Math.sin(t*2*Math.PI/361)*w*0.045,
 top:(h-720*scale)/2+Math.sin(t*2*Math.PI/487)*h*0.045,
 opacity:0.48-0.16*Math.min(1,t/300)};
}
if(typeof module==='object'&&module.exports)module.exports=pose;
root.PixelIdlePose=pose;
})(typeof window!=='undefined'?window:globalThis);
