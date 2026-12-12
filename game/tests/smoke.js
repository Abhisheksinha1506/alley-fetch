'use strict';
global.DATA = require('../js/data.js');
const D = global.DATA;
const SIM = require('../js/sim.js');
let pass=0,fail=0;
const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL:',m)}};
const s=SIM.create();
ok(s.phase==='title','title');
SIM.start(s,'alley');ok(s.phase==='play','alley starts');
// walk to ball pickup
SIM.click(s,560,120);
for(let i=0;i<600&&s.s.player.moving;i++)SIM.step(s,{},1/60);
ok(s.s.inventory.includes('ball'),'picked up tennis ball');
// pick up bone
SIM.click(s,120,120);
for(let i=0;i<600&&s.s.player.moving;i++)SIM.step(s,{},1/60);
ok(s.s.inventory.includes('bone'),'picked up bone');
// lift mat -> reveal key
SIM.click(s,540,400);
for(let i=0;i<600&&s.s.player.moving;i++)SIM.step(s,{},1/60);
const key=s.s.objects.find(o=>o.id==='key');
ok(key.revealed,'mat lifted reveals key');
SIM.click(s,540,400);
for(let i=0;i<600&&s.s.player.moving;i++)SIM.step(s,{},1/60);
ok(s.s.inventory.includes('key'),'got gate key');
// gate locked without cat distracted
SIM.click(s,615,240);
for(let i=0;i<600&&s.s.player.moving;i++)SIM.step(s,{},1/60);
ok(s.phase==='play','gate blocked while cat alert');
// distract cat with ball (click cat)
SIM.click(s,330,200);
for(let i=0;i<600&&s.s.player.moving;i++)SIM.step(s,{},1/60);
ok(s.s.cat.chasing||s.s.cat.distracted>0,'cat distracted by ball');
// wait for cat distracted window, then gate
for(let i=0;i<60;i++)SIM.step(s,{},1/60);
SIM.click(s,615,240);
for(let i=0;i<600&&s.s.player.moving;i++)SIM.step(s,{},1/60);
ok(s.phase==='win','escaped alley -> win');
// HIDE mode
const h=SIM.create();SIM.start(h,'hide');
ok(h.s.seeker,'seeker exists');
h.s.player.hidden=true;h.s.player.hiddenSpot='bush';
for(let i=0;i<60*25;i++)SIM.step(h,{},1/60);
ok(h.phase==='win'||h.s.hidden>=19,'hide mode progress/win');
// ARCADE mode
const a=SIM.create();SIM.start(a,'arcade');
SIM.click(a,320,420);
for(let i=0;i<10;i++)SIM.step(a,{},1/60);
ok(a.s.ball,'ball thrown');
for(let i=0;i<600&&a.s.ball;i++){a.s.ball.x=a.s.player.x;a.s.ball.y=a.s.player.y;SIM.step(a,{},1/60);}
ok(a.s.score>=100,'catch scores');
const a2=SIM.create();SIM.start(a2,'arcade');
for(let i=0;i<60*65;i++)SIM.step(a2,{},1/60);
ok(a2.phase==='lose','fetch timeout -> lose');
console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail?1:0);
