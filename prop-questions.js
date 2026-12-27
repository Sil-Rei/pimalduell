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

// Coordinates are percentages of the stage floor and keep the same slots at every render size.
const stageLayouts = [
  {id:'arc',name:'Halbkreis',spots:[
    [13,76,'Bogen links','plank'],[24,46,'Links außen','plank'],[39,17,'Krone links','plank'],
    [64,17,'Krone rechts','plank'],[78,46,'Rechts außen','plank'],[87,76,'Bogen rechts','plank'],
  ]},
  {id:'stairs',name:'Treppenpodeste',spots:[
    [13,79,'Stufe 1 links','step'],[37,79,'Stufe 1 rechts','step'],[38,48,'Stufe 2 links','step'],
    [62,48,'Stufe 2 rechts','step'],[63,17,'Stufe 3 links','step'],[87,17,'Stufe 3 rechts','step'],
  ]},
  {id:'ring',name:'Manege',spots:[
    [27,18,'Hinten links','mat'],[73,18,'Hinten rechts','mat'],[12,50,'Rand links','mat'],
    [88,50,'Rand rechts','mat'],[29,82,'Vorne links','mat'],[71,82,'Vorne rechts','mat'],
  ]},
  {id:'tables',name:'Zwei Werkbänke',spots:[
    [13,22,'Bank links 1','workbench'],[37,22,'Bank links 2','workbench'],[25,56,'Bank links 3','workbench'],
    [63,45,'Bank rechts 1','workbench'],[87,45,'Bank rechts 2','workbench'],[75,79,'Bank rechts 3','workbench'],
  ]},
  {id:'star',name:'Mittelstern',spots:[
    [36,17,'Oben links','mat'],[64,17,'Oben rechts','mat'],[13,49,'Seitlich links','step'],
    [50,50,'Mitte','mat'],[87,49,'Seitlich rechts','step'],[50,82,'Vorne','step'],
  ]},
  {id:'zigzag',name:'Zickzackpfad',spots:[
    [13,19,'Start','plank'],[37,31,'Knick 1','plank'],[65,16,'Knick 2','plank'],
    [87,48,'Knick 3','plank'],[58,55,'Knick 4','plank'],[32,82,'Ziel','plank'],
  ]},
  {id:'cabinet',name:'Schaufenster',spots:[
    [13,26,'Regal 1','workbench'],[37,26,'Regal 2','workbench'],[63,26,'Regal 3','workbench'],
    [87,26,'Regal 4','workbench'],[28,76,'Sockel links','step'],[72,76,'Sockel rechts','step'],
  ]},
  {id:'wings',name:'Kulissenflügel',spots:[
    [27,16,'Links hinten','mat'],[13,48,'Links außen','plank'],[22,81,'Links vorne','step'],
    [75,17,'Rechts hinten','workbench'],[87,49,'Rechts außen','mat'],[69,81,'Rechts vorne','step'],
  ]},
].map(layout=>({
  ...layout,
  spots:layout.spots.map(([x,y,label,surface])=>({x,y,label,surface})),
}));

const props = Array.from({length:144},(_,i)=>{
  const items = shuffled(catalog,(i+1)*39563).slice(0,6).map(([id,name])=>({id,name}));
  const answer = shuffled(items.map(item=>item.id),(i+1)*9277);
  const layout = stageLayouts[i%stageLayouts.length];
  items.sort((a,b)=>a.id.localeCompare(b.id,'de'));
  return {id:'requisiten-'+i,type:'props',category:'Requisiten-Memory',prompt:'Stell die sechs Requisiten zurück.',items,answer,layout,themes};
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
