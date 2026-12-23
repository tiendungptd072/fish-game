import {readFileSync,existsSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const read=p=>readFileSync(p,'utf8'), json=p=>JSON.parse(read(p));
const d=json('Fishing-Beyond-V6.1.json'), cases=json('qa/m1-cases.json'), t=cases.fixture;
assert.equal(d.version,6.1);assert.equal(d.schemaVersion,1);assert.equal(d.fight.hz,60);
assert.equal(d.devOnly.enabled,false);
for(const [k,n] of Object.entries({maps:3,fish:15,bait:9,badges:9,grades:5,pond:3}))assert.equal(Object.keys(d[k]).length,n,k);
for(const [k,v] of Object.entries(d.fish)){
 const b=v.boundsG;
 assert.equal(b.length,6,k);assert(b.every((x,i)=>Number.isInteger(x)&&x>0&&(!i||x>b[i-1])),k);
 assert(v.moves.length===2&&v.moves.every(m=>d.fight.moveTicks[m]>0));
}
const fish=new Set();
for(const {slots} of Object.values(d.maps)){
 assert.equal(slots.length,10);assert.equal(new Set(slots.map(x=>x.fish)).size,10);
 for(const a of slots){assert(d.fish[a.fish]&&d.bait[a.bait]&&d.rangeM[a.range]);fish.add(a.fish);}
}
assert.equal(fish.size,15);
for(const {weights} of Object.values(d.tiers))assert(weights.length===5&&weights.every(x=>x>=0)&&weights.reduce((a,b)=>a+b)===100);
for(const k of ['map','fish','caughtG','bait','range'])assert.equal(t[k],d.tutorial[k],k);
assert.equal(t.nibbleTicks.length,d.fish[t.fish].nibbles);
assert(t.nibbleTicks.every(n=>n>=0&&n<t.inspectTicks));
assert.equal(t.biteStart,d.cast.flightTicks+t.waitTicks+t.inspectTicks);
assert.equal(t.brake,d.fight.brakeStart);
for(const x of cases.strike){
 const k=x.at-t.biteStart, expected=k<0?'early':k<d.cast.perfectHookTicks?'perfect':k<d.cast.biteTicks?'hooked':'late';
 assert.equal(expected,x.result);
 assert.equal(x.grip,expected==='perfect'?d.cast.gripGood:expected==='hooked'?d.cast.gripLate:null);
}
for(const x of cases.safeNet)assert.equal(x.landed,x.pressed&&x.hp<=d.fight.safeHpMax&&x.distanceM<=d.fight.safeDistMaxM);
const a=read('reference/out61/matrix.csv').trim().split(/\r?\n/).slice(1).map(r=>r.split(',')).filter(r=>!r.slice(0,4).includes('all'));
assert.equal(a.length,225);assert.equal(a.reduce((s,r)=>s+Number(r[4]),0),54000);
for(const [,path] of read('README.md').matchAll(/\]\(([^)]+)\)/g))assert(existsSync(path),path);
console.log('OK • V6.1 • 15 loài • 30 vị trí • 7 ca giật • 4 ca vợt • 225 nhóm mô phỏng');
console.log('Đã kiểm tra dữ liệu, chưa chạy ứng dụng game.');
