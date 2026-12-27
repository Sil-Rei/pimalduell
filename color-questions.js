'use strict';
const themes=Object.keys(require('./themes').THEMES);
const names=['Rotkäppchen','Der Froschkönig','Der gestiefelte Kater','Robin Hood','Der Nussknacker','Frau Holle','Der kleine Muck','Der weiße Hase'];
const colors=['ca3542','367cc0','7a518e','db7528','428350','309495','d64f83','c3a535','803c44','3d509c','9c4db3','a54d24','6d9d36','1c6961','c43a65','e6ae4b','e75447','5c9ad8','9658cd','f48e42','4ba975','50bfbc','ef799e','d1863a','9a233f','35416c','67376d','b05638','36604b','266688','ae547b','a87d2e'];
const questions=names.flatMap((name,figure)=>colors.map((hex,i)=>({
 type:'color',figure,id:'wolle-'+figure+'-'+i,prompt:name,category:'Farbgefühl',themes,answer:'#'+hex
})));
// Euclidean distance in OKLab, scaled to 100 for display.
function lab(hex){
 const [r,g,b]=hex.slice(1).match(/../g).map(pair=>{
  const v=parseInt(pair,16)/255;
  return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
 });
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
 const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
 const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];
}
function difference(a,b){
 const ref=lab(b);
 return 100*Math.hypot(...lab(a).map((v,i)=>v-ref[i]));
}
module.exports={questions,difference,previewMs:4500};
