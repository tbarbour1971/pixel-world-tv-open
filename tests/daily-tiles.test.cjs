'use strict';
const assert=require('node:assert/strict');
require('../app/src/main/assets/usccb-2027.js');
require('../app/src/main/assets/daily-tiles.js');
const feed=globalThis.pixelDailyTiles;
const date=(year,month,day)=>new Date(year,month-1,day,12);
assert.equal(feed.get('saint',date(2026,12,8)).body,'Solemnity');
assert.equal(feed.get('saint',date(2026,12,9)).body,'Optional memorial');
assert.equal(feed.get('saint',date(2026,12,12)).body,'Feast');
assert.match(feed.get('saint',date(2026,12,13)).title,/Third Sunday/);
assert.match(feed.get('saint',date(2027,12,13)).title,/Lucy/);
assert.match(feed.get('saint',date(2027,1,1)).title,/Mother of God/);
assert.match(feed.get('saint',date(2028,1,1)).title,/not bundled/);
let count=0;
for(let d=date(2027,1,1);d.getFullYear()===2027;d.setDate(d.getDate()+1)){
 const card=feed.get('saint',d);
 assert.match(card.meta,/USCCB/);
 assert(card.title.length>0 && card.title.length<70,feed.dateKey(d));
 assert(!/\b(?:green|white|violet|rose)\s*$/.test(card.title),feed.dateKey(d));
 count++;
}
assert.equal(count,365);
assert.match(feed.get('saint',date(2027,4,5)).title,/Annunciation/);
assert.equal(feed.get('saint',date(2027,5,6)).title,'Easter weekday');
assert.match(feed.get('saint',date(2027,5,9)).title,/Ascension/);
assert.match(feed.get('history',date(2027,12,17)).title,/Wright/);
assert.match(feed.get('history',date(2027,1,8)).title,/No story/);
let historyCount=0;
for(let d=date(2026,12,9);d<=date(2027,1,7);d.setDate(d.getDate()+1)){
 assert.match(feed.get('history',d).title,/^\d{4} · /,feed.dateKey(d));
 historyCount++;
}
assert.equal(historyCount,30);
for(const id of ['joke','word','spark']){
 const a=feed.get(id,new Date(2026,10,1,0,0));
 const b=feed.get(id,new Date(2026,10,1,23,59));
 const c=feed.get(id,new Date(2026,10,2,0,0));
 assert.deepEqual(a,b);assert.notDeepEqual(a,c);
}
assert.equal(feed.dateKey(date(2027,1,2)),'2027-01-02');
assert.equal(feed.get('__proto__',date(2026,12,8)),null);
assert.equal(feed.isDaily('constructor'),false);
console.log('PASS: daily calendar date, observance rank, rotating cards, date gaps and inherited-name rejection.');
