'use strict';

const themes = Object.keys(require('./themes').THEMES);
const previewMs = 5000;

const catalog = [
  ['apple', 'Apfel', 125], ['milk', 'Milchkanne', 380], ['bread', 'Brot', 415],
  ['jar', 'Marmelade', 565], ['soap', 'Seife', 280], ['carrot', 'Karottenbund', 215],
  ['cheese', 'Käse', 690], ['coffee', 'Kaffeebohnen', 840], ['egg', 'Eierkarton', 375],
  ['tea', 'Teedose', 515], ['honey', 'Honigglas', 740], ['chocolate', 'Schokolade', 330],
  ['yarn', 'Wollknäuel', 460], ['teapot', 'Teekanne', 895], ['clock', 'Wecker', 980],
  ['camera', 'Kamera', 1030], ['boot', 'Gummistiefel', 890], ['lamp', 'Lampe', 975],
  ['cactus', 'Kaktus', 470], ['duck', 'Gummiente', 320], ['gift', 'Geschenkpaket', 605],
  ['mushroom', 'Pilz', 265], ['bell', 'Glocke', 495], ['fish', 'Stofffisch', 715],
];

function shuffled(list, seed) {
  const result = [...list];
  for (let i=result.length-1;i>0;i--) {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    const j = Math.floor(seed / 4294967296 * (i+1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const checkout = [];
for(let seed=1;checkout.length<144 && seed<=2000;seed++){
  const items = shuffled(catalog,seed*7919).slice(0,6).map(([id,name,base],j)=>({
    id,name,price:base+5*((seed*7+j*11)%15-7),
  }));
  const total = items.reduce((sum,item)=>sum+item.price,0);
  const sums = Array.from({length:63},(_,i)=>{
    const mask=i+1;
    return items.reduce((sum,item,j)=>sum+(mask&(1<<j)?item.price:0),0);
  });
  // Keep the budget near twenty euros while ensuring the full basket busts
  // and at least three different totals give players a competitive choice.
  const candidates = sums.filter(sum=>sum>=1800 && sum<=2200 && sum<=total-100);
  if(!candidates.length)continue;
  const budget = candidates[(seed*13)%candidates.length]+(seed*17)%47;
  if(new Set(sums.filter(sum=>sum<=budget && sum>=budget-380)).size<3)continue;
  checkout.push({id:'kasse-'+checkout.length,type:'checkout',category:'Kassensturz',prompt:'Füll den Korb bis knapp ans Budget.',items,budget,answer:budget,themes});
}
if(checkout.length<144)throw new Error('Zu wenige gültige Warenkörbe');

const props = Array.from({length:144},(_,i)=>{
  const items = shuffled(catalog,(i+1)*39563).slice(0,6).map(([id,name])=>({id,name}));
  const answer = shuffled(items.map(item=>item.id),(i+1)*9277);
  items.sort((a,b)=>a.id.localeCompare(b.id,'de'));
  return {id:'requisiten-'+i,type:'props',category:'Requisiten-Memory',prompt:'Stell die sechs Requisiten zurück.',items,answer,themes};
});

function validSelection(guess,question,placement) {
  if(!Array.isArray(guess) || !guess.length || guess.length>question.items.length) return false;
  if(placement && guess.length!==question.items.length) return false;
  const ids = new Set(question.items.map(item=>item.id)), seen = new Set();
  for(const id of guess) {
    if(placement && id===null) continue;
    if(!ids.has(id) || seen.has(id)) return false;
    seen.add(id);
  }
  return seen.size>0;
}

function checkoutScore(guess,q) {
  if(guess===null) return {total:null,error:null,accuracy:0};
  const total=q.items.reduce((sum,item)=>sum+(guess.includes(item.id)?item.price:0),0);
  const error=total>q.budget?null:q.budget-total;
  return {total,error,accuracy:error===null?0:100*total/q.budget};
}

function propScore(guess,q) {
  if(guess===null) return {hits:null,error:null,accuracy:0};
  const hits=guess.filter((id,i)=>id===q.answer[i]).length;
  return {hits,error:q.answer.length-hits,accuracy:100*hits/q.answer.length};
}

module.exports={checkout,props,previewMs,validSelection,checkoutScore,propScore};
