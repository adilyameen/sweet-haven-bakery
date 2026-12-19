const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes=new Map(),memory=new Map();
function el(id){if(!nodes.has(id))nodes.set(id,{textContent:'',innerHTML:'',style:{},disabled:false,firstElementChild:{style:{}},classList:{add(){},remove(){},toggle(){}},querySelector(){return null},querySelectorAll(){return []},setAttribute(){}});return nodes.get(id)}
const context=vm.createContext({console,window:{},performance:{now:()=>0},document:{getElementById:el,querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)},requestAnimationFrame(){},setTimeout(){},clearTimeout(){}});
vm.runInContext(fs.readFileSync(__dirname+'/../engine.js','utf8'),context);
vm.runInContext(fs.readFileSync(__dirname+'/../game.js','utf8'),context);
const run=s=>vm.runInContext(s,context);
assert(el('dialog').innerHTML.includes('Sweet Haven Bakery'));
run('start(1);profile.sound=false');
assert(el('tickets').innerHTML.includes('Vanilla Berry'));assert(el('controls').innerHTML.includes('data-action="base"'));
run('action("base",Bakery.recipes[getOrder().recipe].base)');assert(el('bench').innerHTML.includes('Baking'));
run('shift.update(6);processEvents();render()');assert(el('controls').innerHTML.includes('Take cake out'));
run('action("remove");action("frost",Bakery.recipes[getOrder().recipe].frost);action("top",Bakery.recipes[getOrder().recipe].top)');assert(el('controls').innerHTML.includes('Serve'));
run('action("serve")');assert.equal(run('shift.served'),1);
run('map(14)');assert(el('dialog').innerHTML.includes('data-level="300"'));run('shop()');assert(el('dialog').innerHTML.includes('Extra oven rack'));run('book()');assert(el('dialog').innerHTML.includes('Birthday Confetti'));run('help()');assert(el('dialog').innerHTML.includes('How to play'));
console.log('PASS: UI rendering, recipe choices, baking and serving actions, 300-level map, upgrades, help and recipe book (DOM mocks).');
