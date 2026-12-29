'use strict';

const themes = Object.keys(require('./themes').THEMES);
const previewMs = 5000;

const catalog = [
  ['apple', 'Apfel'], ['milk', 'Milchkanne'], ['bread', 'Brot'],
  ['jar', 'Marmelade'], ['soap', 'Seife'], ['carrot', 'Karottenbund'],
  ['cheese', 'Käse'], ['coffee', 'Kaffeebohnen'], ['egg', 'Eierkarton'],
  ['tea', 'Teedose'], ['honey', 'Honigglas'], ['chocolate', 'Schokolade'],
  ['yarn', 'Wollknäuel'], ['teapot', 'Teekanne'], ['clock', 'Wecker'],
  ['camera', 'Kamera'], ['boot', 'Gummistiefel'], ['lamp', 'Lampe'],
  ['cactus', 'Kaktus'], ['duck', 'Gummiente'], ['gift', 'Geschenkpaket'],
  ['mushroom', 'Pilz'], ['bell', 'Glocke'], ['fish', 'Stofffisch'],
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

function validSelection(guess,question) {
  if(!Array.isArray(guess) || guess.length!==question.items.length) return false;
  const ids = new Set(question.items.map(item=>item.id)), seen = new Set();
  for(const id of guess) {
    if(id===null) continue;
    if(!ids.has(id) || seen.has(id)) return false;
    seen.add(id);
  }
  return seen.size>0;
}

function propScore(guess,q) {
  if(guess===null) return {hits:null,error:null,accuracy:0};
  const hits=guess.filter((id,i)=>id===q.answer[i]).length;
  return {hits,error:q.answer.length-hits,accuracy:100*hits/q.answer.length};
}

module.exports={props,previewMs,validSelection,propScore};
