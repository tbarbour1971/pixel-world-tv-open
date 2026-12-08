'use strict';
const a=require('node:assert/strict'),fs=require('node:fs');
const b=fs.readFileSync('app/src/main/assets/zcta-centers.bin'),count=b.readInt32BE(0);
a.equal(count,33791);a.equal(b.length,4+count*12);
const sample=new Map();let prev=-1;
for(let i=4;i<b.length;i+=12){
 const zip=b.readInt32BE(i),lat=b.readInt32BE(i+4),lon=b.readInt32BE(i+8);
 a(zip>prev&&zip<=99999&&Math.abs(lat)<=900000&&Math.abs(lon)<=1800000);
 if([601,48226,94103].includes(zip))sample.set(zip,[lat,lon]);prev=zip;
}
a.deepEqual(sample.get(48226),[423318,-830504]);
a.deepEqual(sample.get(94103),[377730,-1224113]);
a.equal(sample.get(601)[0],181806);
console.log('PASS: 33,791 sorted public Census ZIP areas, including leading-zero codes and verified Detroit/San Francisco centers.');
