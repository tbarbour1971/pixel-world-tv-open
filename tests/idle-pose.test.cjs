const assert=require('node:assert/strict');
const pose=require('../app/src/main/assets/idle-pose.js');
for(const [w,h] of [[1280,720],[1920,1080],[960,540],[3840,2160],[1024,768]]){
 for(let t=0;t<3600000;t+=1000){
  const p=pose(w,h,t);assert(p.left>=0&&p.top>=0);assert(p.left+1280*p.scale<=w);assert(p.top+720*p.scale<=h);
  assert(p.opacity>=.32-1e-12&&p.opacity<=.48+1e-12);
  const next=pose(w,h,t+1000);assert(Math.abs(next.left-p.left)<w*.001);assert(Math.abs(next.top-p.top)<h*.001);
 }
 assert.notEqual(pose(w,h,0).left,pose(w,h,60000).left);
 assert.notEqual(pose(w,h,0).top,pose(w,h,60000).top);
 assert(Math.abs(pose(w,h,300000).opacity-.32)<1e-12);
}
console.log('PASS: all content stays within bounds at 5 resolutions over 1 hour; slow changing position; opacity .48 to .32 over 5 minutes. No burn-in guarantee.');
