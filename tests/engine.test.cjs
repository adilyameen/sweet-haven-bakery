const assert=require('node:assert/strict'),B=require('../engine.js');
const p=B.initial();let count=0,recipeSeen=new Set();
for(let level=1;level<=300;level++){
 const s=new B.Shift(level,p);let steps=0;
 while(!s.finished&&steps++<25000){
  const urgent=s.orders.find(o=>o.stage==='remove')||s.orders.find(o=>['frost','top','serve'].includes(o.stage))||s.orders.find(o=>o.stage==='base'&&s.ovenUsed<s.cfg.ovenSlots);
  if(urgent){const r=B.recipes[urgent.recipe];recipeSeen.add(urgent.recipe);assert.equal(s.act(urgent.id,urgent.stage,r[urgent.stage]).ok,true)}
  s.update(.35);s.drain();
 }
 assert(s.finished,'level '+level+' not complete');assert(s.passed,'level '+level+' did not pass');assert.equal(s.served,s.cfg.total);assert.equal(s.stars,5);assert(s.bank());assert(!s.bank());assert.equal(p.unlocked,Math.min(300,level+1));count++;
 for(const u of B.upgradeDefs){if(B.buy(p,u.key))assert(p.coins>=0)}
}
assert.equal(Object.keys(p.stars).length,300);assert.equal(recipeSeen.size,9);assert.deepEqual(B.normalise(JSON.parse(JSON.stringify(p))),p);
const x=new B.Shift(1,B.initial()),o=x.orders[0];assert(!x.act(o.id,'base','invalid').ok);assert.equal(o.errors,1);assert(x.act(o.id,'base',B.recipes[o.recipe].base).ok);x.update(6);assert.equal(o.stage,'remove');x.update(14);assert.equal(o.stage,'base');assert(x.drain().some(e=>e.type==='burn'));
for(let i=0;i<1000&&!x.finished;i++)x.update(1);
assert(x.finished&&!x.passed);assert.equal(x.served,0);assert(x.missed>0);assert(x.bank());assert.equal(x.profile.unlocked,1);
console.log('PASS: '+count+' completed levels, all 9 recipes, all upgrade types, coins, five-star ratings, save sanitisation, wrong ingredients, oven burn and failed-shift handling.');
