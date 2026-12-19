/* Original AdilYamigo cake bakery game. Engine: no DOM dependencies. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Bakery=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const MAX=300;
const recipes=[
 {name:'Vanilla Berry',base:'Vanilla',frost:'Vanilla cream',top:'Strawberries',unlock:1,price:24,color:'#e4c399'},
 {name:'Chocolate Dream',base:'Chocolate',frost:'Chocolate ganache',top:'Chocolate curls',unlock:2,price:28,color:'#784a38'},
 {name:'Lemon Sunshine',base:'Lemon',frost:'Lemon buttercream',top:'Lemon slices',unlock:5,price:26,color:'#f6c955'},
 {name:'Red Velvet',base:'Red velvet',frost:'Cream cheese',top:'Red velvet crumbs',unlock:9,price:30,color:'#be3b50'},
 {name:'Strawberry Cloud',base:'Vanilla',frost:'Strawberry cream',top:'Strawberries',unlock:15,price:30,color:'#e38ea6'},
 {name:'Pistachio Garden',base:'Vanilla',frost:'Pistachio cream',top:'Pistachios',unlock:23,price:34,color:'#a8ba78'},
 {name:'Mocha Magic',base:'Chocolate',frost:'Mocha cream',top:'Coffee beans',unlock:36,price:35,color:'#b3886d'},
 {name:'Blueberry Bliss',base:'Vanilla',frost:'Blueberry cream',top:'Blueberries',unlock:51,price:36,color:'#8da3d7'},
 {name:'Birthday Confetti',base:'Vanilla',frost:'Vanilla cream',top:'Rainbow sprinkles',unlock:71,price:39,color:'#f1adbd'}
];
const chapters=['First Batch','Sunday Market','Berry Season','Café Corner','Birthday Party','Garden Bakery','Wedding Bells','Chocolate Festival','Summer Treats','Artisan Avenue','Celebration Studio','Sweet Boutique','Royal Patisserie','Grand Dessert Hall','Bakery Master'];
const upgradeDefs=[
 {key:'oven',name:'Extra oven rack',detail:'Bake another cake at the same time',max:2,price:130,icon:'♨'},
 {key:'speed',name:'Professional oven',detail:'Each upgrade reduces baking time',max:5,price:90,icon:'⚡'},
 {key:'patience',name:'Cosy café',detail:'Customers wait 5 seconds longer per upgrade',max:5,price:100,icon:'♥'},
 {key:'tips',name:'Luxury packaging',detail:'Earn 4 extra coins per completed order',max:5,price:120,icon:'✦'}
];
const stages=['base','baking','remove','frost','top','serve'];
const names=['Maya','Sofia','Noah','Amir','Leila','Theo','Ava','Zara','Leo','Mila','Adam','Ruby','Ivy','Luca','Sara','Omar'];
const initial=()=>({coins:80,unlocked:1,stars:{},upgrades:{oven:0,speed:0,patience:0,tips:0},sound:true});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function normalise(raw){const d=initial();if(!raw||typeof raw!=='object')return d;d.coins=clamp(Math.floor(Number(raw.coins)||0),0,1e9);d.unlocked=clamp(Math.floor(Number(raw.unlocked)||1),1,MAX);d.sound=raw.sound!==false;for(const u of upgradeDefs)d.upgrades[u.key]=clamp(Math.floor(Number(raw.upgrades?.[u.key])||0),0,u.max);for(let i=1;i<=MAX;i++){const n=Number(raw.stars?.[i]);if(n>=1&&n<=5)d.stars[i]=Math.floor(n)}return d}
function seeded(seed){let x=seed>>>0;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}}
function chapter(l){return chapters[Math.floor((l-1)/20)]}
function config(level,up){const rush=level%5===0,party=level%10===0;return{total:Math.min(25,5+Math.floor((level-1)/15)+(party?2:0)),interval:Math.max(4.1,10-level*.019-(rush?1:0)),patience:Math.max(30,59-level*.075)+up.patience*5,bake:Math.max(2.2,5.4/(1+up.speed*.21)),ovenSlots:1+up.oven,limit:level>=21?4:3,goal:0.6,mode:party?'Celebration rush':rush?'Weekend rush':'Daily service'}}
function price(u,n){return u.price*(n+1)}
function buy(profile,key){const u=upgradeDefs.find(x=>x.key===key);if(!u)return false;const n=profile.upgrades[key];if(n>=u.max||profile.coins<price(u,n))return false;profile.coins-=price(u,n);profile.upgrades[key]++;return true}
class Shift{
 constructor(level,profile){this.level=level;this.profile=profile;this.cfg=config(level,profile.upgrades);this.random=seeded(level*97+31);this.orders=[];this.arrived=0;this.served=0;this.missed=0;this.earned=0;this.quality=0;this.elapsed=0;this.next=0;this.events=[];this.finished=false;this.menu=recipes.map((r,i)=>r.unlock<=level?i:-1).filter(i=>i!==-1);this.spawn();this.next=this.cfg.interval}
 spawn(){if(this.arrived>=this.cfg.total||this.orders.length>=this.cfg.limit)return false;let idx=this.menu[Math.floor(this.random()*this.menu.length)];if(this.arrived===0&&recipes.some(r=>r.unlock===this.level))idx=recipes.findIndex(r=>r.unlock===this.level);const id=++this.arrived, vip=this.level>=11&&id%5===0;const max=this.cfg.patience*(vip?.88:1);this.orders.push({id,recipe:idx,name:names[Math.floor(this.random()*names.length)],stage:'base',remaining:max,max,bake:0,bakeTotal:this.cfg.bake+(idx===8?1:0),readyLeft:0,vip,errors:0});this.events.push({type:'arrive',id});return true}
 find(id){return this.orders.find(o=>o.id===id)}
 get ovenUsed(){return this.orders.filter(o=>o.stage==='baking'||o.stage==='remove').length}
 get stars(){return Math.max(0,Math.min(5,Math.round(this.quality/Math.max(1,this.served+this.missed))))}
 get passed(){return this.served>=Math.ceil(this.cfg.total*this.cfg.goal)}
 act(id,action,value){if(this.finished)return{ok:false,msg:'Shift is finished.'};const o=this.find(id);if(!o)return{ok:false,msg:'Select an order.'};const r=recipes[o.recipe];
 if(action!==o.stage)return{ok:false,msg:'Complete the current baking step first.'};
 if(action==='base'){if(value!==r.base)return this.wrong(o,'Choose '+r.base+' batter.');if(this.ovenUsed>=this.cfg.ovenSlots)return{ok:false,msg:'Oven is full. Take a baked cake out first.'};o.stage='baking';o.bake=o.bakeTotal;this.events.push({type:'bake',id});return{ok:true,msg:'Cake is baking!'}}
 if(action==='remove'){o.stage='frost';return{ok:true,msg:'Perfect sponge! Choose frosting.'}}
 if(action==='frost'){if(value!==r.frost)return this.wrong(o,'Try '+r.frost+'.');o.stage='top';return{ok:true,msg:'Frosted! Add the topping.'}}
 if(action==='top'){if(value!==r.top)return this.wrong(o,'Try '+r.top+'.');o.stage='serve';return{ok:true,msg:'Beautiful cake! Serve it.'}}
 if(action==='serve'){const q=clamp(Math.ceil(o.remaining/o.max*5+.6)-o.errors,1,5);const coins=r.price+q*2+(o.vip?10:0)+this.profile.upgrades.tips*4;this.quality+=q;this.earned+=coins;this.served++;this.orders=this.orders.filter(x=>x.id!==id);this.events.push({type:'serve',id,coins,q});this.check();return{ok:true,msg:'+'+coins+' coins · '+q+' stars!'}}
 return{ok:false,msg:'Wait for the oven timer.'}}
 wrong(o,msg){o.errors++;o.remaining=Math.max(.1,o.remaining-3);this.events.push({type:'wrong',id:o.id});return{ok:false,msg:'Wrong ingredient! '+msg}}
 update(dt){if(this.finished)return;this.elapsed+=dt;if(this.elapsed>=this.next&&this.arrived<this.cfg.total&&this.spawn())this.next=this.elapsed+this.cfg.interval;
 for(const o of this.orders){o.remaining-=dt;if(o.stage==='baking'){o.bake-=dt;if(o.bake<=0){o.stage='remove';o.readyLeft=13;this.events.push({type:'ready',id:o.id})}}else if(o.stage==='remove'){o.readyLeft-=dt;if(o.readyLeft<=0){o.stage='base';o.errors++;this.events.push({type:'burn',id:o.id})}}}
 const gone=this.orders.filter(o=>o.remaining<=0);if(gone.length){this.missed+=gone.length;this.orders=this.orders.filter(o=>o.remaining>0);gone.forEach(o=>this.events.push({type:'miss',id:o.id}))}this.check()}
 check(){if(!this.finished&&this.arrived===this.cfg.total&&!this.orders.length){this.finished=true;this.events.push({type:'finish'})}}
 bank(){if(!this.finished||this.banked)return false;this.banked=true;this.profile.coins+=this.earned;if(this.passed){this.profile.stars[this.level]=Math.max(this.profile.stars[this.level]||0,Math.max(1,this.stars));this.profile.unlocked=Math.min(MAX,Math.max(this.profile.unlocked,this.level+1))}return true}
 drain(){return this.events.splice(0)}
}
return{MAX,recipes,chapters,upgradeDefs,stages,initial,normalise,seeded,chapter,config,price,buy,Shift}
});
