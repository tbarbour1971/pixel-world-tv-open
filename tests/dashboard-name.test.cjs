'use strict';
const {readFileSync}=require('fs'),{runInNewContext}=require('vm'),assert=require('node:assert/strict');
const title={textContent:'Pixel World',setAttribute(key,value){this[key]=value;}};
const button={};
const document={getElementById:id=>id==='dashboardName'?title:button};
const window={location:{}};
runInNewContext(readFileSync('app/src/main/assets/dashboard-name.js','utf8'),{document,window});
for(const [input,expect] of [
 ['Anthony','Anthony’s Pixel World'],['Chris’s','Chris’s Pixel World'],
 ['Sam\'s',"Sam's Pixel World"],['','Pixel World'],['<svg onload=1>','<svg onload=1>’s Pixel World'],
 ['W'.repeat(28),'W'.repeat(28)+'’s Pixel World']
]){
 window.pixelSetDashboardName(input);
 assert.equal(title.textContent,expect); assert.equal(document.title,expect);
 assert.equal(title['data-long'],String(expect.length>30));
}
button.onclick();assert.equal(window.location.href,'pixel-world://rename');
console.log('PASS: personalized title, existing possessive, blank reset, literal markup, long-name variant, native rename request.');
