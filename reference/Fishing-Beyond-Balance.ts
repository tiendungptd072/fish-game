// Node 24 • node Fishing-Beyond-Balance.ts Fishing-Beyond-V6.1.json [samplesPerSpecies=16] [outDir=out]
// Headless FIGHT harness. No inputs before the hook. No current, pumps or early net attempts.
// Ideal means zero reaction delay for this fixed policy, not a numerical optimum.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const cfg=JSON.parse(readFileSync(process.argv[2]??'Fishing-Beyond-V6.1.json','utf8'));
const N=Number(process.argv[3]??16), out=process.argv[4]??'out';
assert(Number.isInteger(N)&&N>=1); mkdirSync(out,{recursive:true});
const f=cfg.fight, c=cfg.cast, hz=f.hz, names=Object.keys(cfg.fish);
const sum=(x:number[])=>x.reduce((a,b)=>a+b,0);
function rng(seed:number){
 let x=seed>>>0;
 return ()=>{ x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296; };
}
function randomGram(id:string,q:number,r:()=>number){
 const b=cfg.fish[id].boundsG;
 return b[q]+Math.floor(r()*(b[q+1]-b[q]+Number(q===4)));
}
function hook(t:number,slack:boolean,held:number){
 const extra=slack?c.slackReelTicks:0;
 if(t<0||t>=c.biteTicks+extra||held<extra)return 0;
 return t<c.perfectHookTicks+extra?c.gripGood:c.gripLate;
}
assert.deepEqual([0,26,27,98,99].map(t=>hook(t,false,0)),[100,100,74,74,0]);
assert.deepEqual([13,14,40,41,112,113].map(t=>hook(t,true,Math.min(t,14))),[0,100,100,74,74,0]);
const bots=['ideal','hold','idle'] as const;
type Bot=typeof bots[number];
type Result={reason:string,seconds:number,peak:number,rod:number,wear:number,grip:number,dashCount:number,firstDash:number,mode:string};
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v));
function duel(id:string,q:number,grams:number,range:number,brake:number,bot:Bot,seed:number,gear=[0,0,0]):Result{
 const random=rng(seed),offset=random()*Math.PI*2, species=cfg.fish[id];
 const plan=[...species.moves];if(q>=f.extraDashMinGrade)plan.push('dash');
 const strength=Math.min(1.55,.65+.11*q+.055*Math.sqrt(grams/1000));
 const [ri,li,mi]=gear,lineStr=cfg.linePower[li],speed=cfg.reelSpeed[mi];
 assert(cfg.rangeM.includes(range));let dist=range,hp=100,grip=c.gripGood,dur=100,lift=.5,v=0,lineLoad=44,peak=44,rod=0;
 let mode='rest',age=0,rest=f.firstRestTicks,idx=0,next='',turn=0,once=false;
 let give=0,cool=0,high=0,over=0,tick=0,dashCount=0,firstDash=0;
 const finish=(reason:string)=>({reason,seconds:tick/hz,peak,rod,wear:100-dur,grip,dashCount,firstDash,mode});
 const relax=()=>{mode='rest';age=0;rest=f.restTicks[0]+Math.floor(random()*(1+f.restTicks[1]-f.restTicks[0]));};
 for(tick=1;tick<=180*hz;tick++){
  // Phase priority starts after the preceding tick's loss / landing tests.
  if(mode==='pass'){
   if(++age>=f.passTicks)relax();
   continue;
  }
  if(mode==='warn'&&age>=f.warnTicks){
   mode=next;age=0;if(mode==='dash')dashCount++;
   if(mode==='in'&&turn===1)turn=2;
  }
  if(mode==='rest'){
   if(turn===1){
    next='in';turn=2;mode='warn';age=0;
   }else if(!once&&hp>f.safeHpMax&&hp<=f.earlyHpMax&&dist<=f.earlyDistMaxM){
    mode='pass';age=1;once=true;continue;
   }else if(age>=rest){mode='warn';age=0;next=plan[idx++%plan.length];}
  }
  const dash=mode==='dash',back=mode==='in',rock=mode==='rock',jump=mode==='jump';
  const smart=bot==='ideal';
  // The smart bot presses the correct lateral direction throughout rock.
  // Horizontal position otherwise has no effect on a flat lake without current.
  const reel=bot==='hold'||(smart&&(mode==='rest'||back||(mode==='warn'&&next==='in')));
  const hand=smart&&(dash||jump||rock||(mode==='warn'&&next!=='in'))?.12:.5;
  if(smart&&dash&&age===0&&cool===0){give=f.giveTicks;cool=f.giveCooldownTicks;dist+=f.perfectGiveLossM;}
  const s=reel&&give===0?speed:0;
  let force=strength*(.425+.175*Math.sin(2.15*(tick-1)/hz+offset));
  if(mode==='warn')force+=(strength*(next==='in'?.42:.73)-force)*(age+1)/f.warnTicks;
  if(dash)force=1.39*strength;
  if(rock)force=.82*strength;
  if(jump)force=(smart?.57:1.03)*strength;
  if(back)force=.03;
  const rodStr=cfg.rodPower[ri]*(.55+.0045*dur);
  const target=clamp(hand-.42*(force-.40)/rodStr);
  v+=(60*(target-lift)-12*v)/hz;
  lift=clamp(lift+v/hz);if((lift===1&&v>0)||(lift===0&&v<0))v=0;
  const demand=give?11:back&&!s?3:(59*force+31*lift+20*s+10*Math.max(v,0))/lineStr;
  const slip=Math.max(0,demand-f.brakeThresholds[brake-1]);
  const shock=!s?0:rock?63:(dash||(jump&&!smart))?47:0;
  lineLoad+=(demand-.76*slip+shock-lineLoad)*Math.min(1,6/hz);
  const load=lineLoad*lineStr/rodStr*(.78+.62*lift);
  peak=Math.max(peak,lineLoad);rod=Math.max(rod,load);
  if(dash&&dashCount===1)firstDash=Math.max(firstDash,lineLoad);
  dur=clamp(dur-Math.max(0,load-f.wearStart)*.13/hz,0,100);
  over=lineLoad>f.breakLineLoad?over+1:0;high=load>=f.breakRodLoad?high+1:0;
  if(!dur||high>=f.breakRodTicks){dur=0;return finish('rod');}
  if(over>=f.breakLineTicks)return finish('line');
  if(lineLoad<f.slackBelow){
   grip=Math.max(0,grip-(back?55:26)/hz);hp=Math.min(100,hp+1.25/hz);
   if(grip<=0)return finish('grip');
  }else if(!rock&&lineLoad<100){
   hp=Math.max(0,hp-(s?5.35:1.7)/(1+.35*q)/hz*(lineLoad<40||lineLoad>75?.5:1));
  }
  if(!rock)dist=Math.max(0,dist-(1.4*s+1.4*Number(back)-1.35*Number(dash)-Math.min(2.65,.047*slip))/hz);
  if(dist>=f.lineLengthM)return finish('spool');
  if(rock&&age+1>=f.moveTicks.rock)return finish('rock');
  if(hp<=f.safeHpMax&&dist<=f.safeDistMaxM)return finish(smart?'landed':'netReady');
  if(q===4&&hp<f.legendaryTurnBelow&&turn===0)turn=back?2:1;
  if(give)give--;if(cool)cool--;age++;
  if((rock&&smart&&age>=f.rockHoldTicks)||age>=f.moveTicks[mode])relax();
 }
 tick--;return finish('timeout');
}
function quant(a:number[],p:number){
 if(!a.length)return '';
 const x=[...a].sort((a,b)=>a-b);
 return +x[Math.max(0,Math.ceil(p*x.length)-1)].toFixed(3);
}
const groups=new Map<string,Result[]>();
function add(k:string,r:Result){
 if(!groups.has(k))groups.set(k,[]);groups.get(k)!.push(r);
}
for(let q=0;q<5;q++)for(let i=0;i<names.length;i++)for(let j=0;j<N;j++){
 const seed=Math.imul(7919,100000*q+1000*i+j+1)>>>0;
 const id=names[i],grams=randomGram(id,q,rng(seed^0x79fd55ad));
 for(const range of cfg.rangeM)for(let b=1;b<=5;b++)for(const bot of bots){
  const r=duel(id,q,grams,range,b,bot,seed);
  assert([r.seconds,r.peak,r.rod,r.wear,r.grip].every(Number.isFinite));const g=cfg.grades[q];
  add([g,range,b,bot].join(','),r);add([g,range,'all',bot].join(','),r);
  add([g,'all',b,bot].join(','),r);add(['all','all','all',bot].join(','),r);
 }
}
const rows=['grade,range_m,brake,bot,n,landed_pct,net_ready_only_pct,line_n,rod_n,grip_n,rock_n,spool_n,timeout_n,end_s_p10,end_s_p50,end_s_p90,landed_s_p10,landed_s_p50,landed_s_p90,line_peak_p50,line_peak_p95,rod_peak_p50,rod_peak_p95,wear_mean,wear_p95'];
for(const [k,a] of groups){
 const count=(why:string)=>a.filter(x=>x.reason===why).length;
 const ts=a.map(x=>x.seconds),wins=a.filter(x=>x.reason==='landed').map(x=>x.seconds);
 const row=[k,a.length,+(100*wins.length/a.length).toFixed(3),+(100*count('netReady')/a.length).toFixed(3),
 ...['line','rod','grip','rock','spool','timeout'].map(count),
 ...[ts,wins].flatMap(arr=>[.1,.5,.9].map(p=>quant(arr,p))),
 ...['peak','rod'].flatMap(z=>[.5,.95].map(p=>quant(a.map(x=>x[z as 'peak'|'rod']),p))),
 +(sum(a.map(x=>x.wear))/a.length).toFixed(4),quant(a.map(x=>x.wear),.95)].join(',');
 rows.push(row);if(k.startsWith('all,all')||k.includes(',all,3,ideal'))console.log(row);
}
writeFileSync(join(out,'matrix.csv'),rows.join('\n')+'\n');
const tutorial=[];
for(let b=1;b<=5;b++)for(const bot of bots){
 const r=Array.from({length:128},(_,j)=>duel('tilapia',0,650,15,b,bot,Math.imul(99991,j+1)));
 tutorial.push({b,bot,firstDashBreak:r.filter(x=>x.mode==='dash'&&x.reason==='line'&&x.firstDash>100&&x.dashCount===1).length,firstDashPeak:quant(r.map(x=>x.firstDash),.5),endP50:quant(r.map(x=>x.seconds),.5),win:r.filter(x=>x.reason==='landed').length});
}
console.table(tutorial);
writeFileSync(join(out,'tutorial.json'),JSON.stringify(tutorial,null,2));
// Exact expectation per encounter, uniform over the 10 species in each location.
// Integer arithmetic implements nearest-gold rounding, ties upward.
function expected(id:string,q:number){
 const {baseGold,boundsG:b}=cfg.fish[id], span=b[q+1]-b[q],n=span+Number(q===4);
 let gold=0;
 for(let k=0;k<n;k++) gold+=Math.floor((baseGold*(cfg.priceFactors[q]*2)*(9*span+2*k)+10*span)/(20*span));
 return gold/n;
}
const catalog=Object.fromEntries(names.map(id=>[id,cfg.grades.map((_:string,q:number)=>expected(id,q))]));
const econ:{map:string,key:string,gross5:number,net100:number,net80:number,breakEven:number,matchLake80:number}[]=[];
for(const [map,key] of [['lake','free'],['stream','free'],['paid','A'],['paid','B'],['paid','C']]){
 const t=cfg.tiers[key],ids=cfg.maps[map].slots.map((s:any)=>s.fish);
 const gross5=5*sum(ids.map((id:string)=>sum(catalog[id].map((p:number,i:number)=>p*t.weights[i]/100))))/ids.length;
 econ.push({map,key,gross5,net100:gross5-t.price,net80:.8*gross5-t.price,breakEven:t.price/gross5,matchLake80:(.8*(econ[0]?.gross5??gross5)+t.price)/gross5});
}
console.table(econ);
const totalShop=sum(cfg.rodGold)+sum(cfg.reelGold)+sum(cfg.lineGold)+sum(Object.values(cfg.bait).map((x:any)=>x.gold))+sum(cfg.pond.map((x:any)=>x.upgradeGold));
const tour=cfg.tournament,random=rng(75641),qs=tour.gradesBeforeShuffle;
const ai= tour.aiBasePct.map((base:number)=>qs.map((q:number)=>(base-(tour.aiPenaltyPct[cfg.grades[q]]??0))/100));
const meanG=qs.map((q:number)=>{const b=cfg.fish[tour.fish].boundsG;return (b[q]+b[q+1]-Number(q!==4))/2;});
const expectedFinal=sum(meanG.map((m:number,i:number)=>m*ai.at(-1)[i]));
const trials=100000;let winWithoutEpic=0,sharedWithoutEpic=0;
for(let k=0;k<trials;k++){
 const w=qs.map((q:number)=>randomGram(tour.fish,q,random));
 const human=w.filter((_:number,i:number)=>qs[i]!==3);
 const score=(a:number[])=>sum(a)*1e6+Math.max(0,...a)*10+a.length;
 let leader=0;
 for(const p of ai)leader=Math.max(leader,score(w.filter((_:number,i:number)=>random()<p[i])));
 if(score(human)>=leader)winWithoutEpic++;
 if(score(human)===leader)sharedWithoutEpic++;
}
const summary={totalShop,econ,expectedFinal,ai7All:ai.at(-1).reduce((a:number,b:number)=>a*b,1),trials,winWithoutEpic,sharedWithoutEpic};
console.log(summary.totalShop,expectedFinal,summary.ai7All,winWithoutEpic,sharedWithoutEpic);
writeFileSync(join(out,'economy.json'),JSON.stringify(summary,null,2));
// Controlled comparison at a common mean species mix. First profile is an assumption.
// Fee is subtracted once per five contacts. No repair, time, release or pond credits.
const mixProfiles = [[.8,.8,.8,.8,.8],[.95,.9,.8,.5,.25],[1,1,1,1,1]];
const sensitivity=[];
for (const [map,key] of [['lake','free'],['paid','A'],['paid','B'],['paid','C']]){
 const t=cfg.tiers[key],ids:string[]=cfg.maps[map].slots.map((s:{fish:string})=>s.fish);
 for(const p of mixProfiles) {
  const gross5=5*sum(ids.map(id=>sum(catalog[id].map((gold:number,q:number)=>gold*p[q]*t.weights[q]/100))))/ids.length;
  sensitivity.push({key,p,net5:gross5-t.price});
 }
}
const slackTrace=[44,57,75].map(start=>{
 let first=0,load=start,loss=0;
 for(let k=1;k<=f.moveTicks.in;k++){
  load+=(3-load)*6/hz;
  if(load<f.slackBelow){first ||= k;loss+=55/hz;}
 }
 return {start,first,loss};
});
const defaultHold=tutorial.find(x=>x.b===3&&x.bot==='hold')!;
assert.equal(defaultHold.firstDashBreak,128);
assert.equal(totalShop,3570);assert.equal(groups.get('all,all,all,ideal')!.length,75*names.length*N);
console.log({sensitivity,slackTrace});
writeFileSync(join(out,'sensitivity.json'),JSON.stringify({sensitivity,slackTrace},null,2));
