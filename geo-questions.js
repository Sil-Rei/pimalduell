'use strict';
// Rounded geographic coordinates, usually city centres or landmarks.
// The region defines the map framing, not a hint about the exact location.
const catalogue = {
  germany: [
    ['Berlin',52.52,13.405],['Hamburg',53.55,9.99],['München',48.137,11.575],
    ['Köln',50.938,6.957],['Essen',51.456,7.011],['Dortmund',51.514,7.465],
    ['Düsseldorf',51.225,6.776],['Frankfurt am Main',50.111,8.682],
    ['Stuttgart',48.777,9.18],['Leipzig',51.34,12.375],['Dresden',51.05,13.74],
    ['Bremen',53.079,8.801],['Hannover',52.375,9.732],['Nürnberg',49.452,11.077],
    ['Aachen',50.775,6.084],['Freiburg im Breisgau',47.999,7.842],
    ['Friedrichshafen',47.654,9.48],['Kiel',54.323,10.135],['Lübeck',53.866,10.686],
    ['Rostock',54.092,12.1],['Potsdam',52.391,13.065],['Erfurt',50.979,11.03],
    ['Magdeburg',52.13,11.63],['Saarbrücken',49.235,6.996],['Mainz',49.999,8.274],
    ['Wiesbaden',50.083,8.24],['Koblenz',50.356,7.589],['Trier',49.75,6.637],
    ['Münster',51.96,7.626],['Bielefeld',52.031,8.532],['Kassel',51.313,9.497],
    ['Göttingen',51.534,9.936],['Regensburg',49.019,12.098],['Passau',48.566,13.431],
    ['Augsburg',48.371,10.899],['Ulm',48.398,9.991],['Konstanz',47.66,9.175],
    ['Jena',50.928,11.586],['Schwerin',53.629,11.414],['Flensburg',54.784,9.437],
    ['Brocken, Gipfel',51.8,10.615],['Zugspitze',47.421,10.986],['Helgoland',54.181,7.889],
    ['Schloss Neuschwanstein',47.5576,10.7498],['Nürburgring',50.335,6.947],
    ['Europa-Park Rust',48.266,7.723],['Zeche Zollverein',51.486,7.045],
    ['Loreley-Felsen',50.139,7.729],['Wacken',54.02,9.376],['Sylt, Westerland',54.907,8.31]
  ],
  europe: [
    ['Paris',48.857,2.352],['London',51.507,-.128],['Rom',41.903,12.496],['Madrid',40.416,-3.703],
    ['Lissabon',38.723,-9.139],['Barcelona',41.387,2.17],['Amsterdam',52.37,4.894],
    ['Brüssel',50.85,4.352],['Wien',48.208,16.373],['Prag',50.075,14.438],
    ['Warschau',52.23,21.012],['Kopenhagen',55.676,12.568],['Oslo',59.914,10.752],
    ['Stockholm',59.329,18.069],['Helsinki',60.17,24.938],['Reykjavík',64.146,-21.942],
    ['Dublin',53.35,-6.26],['Edinburgh',55.953,-3.188],['Manchester',53.48,-2.243],
    ['Bratislava',48.149,17.107],['Budapest',47.497,19.04],['Zagreb',45.815,15.982],
    ['Ljubljana',46.056,14.505],['Belgrad',44.817,20.46],['Sarajevo',43.857,18.413],
    ['Sofia',42.698,23.322],['Bukarest',44.427,26.103],['Athen',37.984,23.728],
    ['Tallinn',59.437,24.753],['Riga',56.95,24.106],['Vilnius',54.688,25.279],
    ['Kyjiw',50.45,30.523],['Moskau',55.756,37.617],['St. Petersburg',59.934,30.335],
    ['Zürich',47.376,8.542],['Genf',46.204,6.143],['Bern',46.948,7.447],
    ['Mailand',45.464,9.19],['Venedig',45.44,12.316],['Neapel',40.852,14.268],
    ['Nizza',43.71,7.262],['Marseille',43.296,5.37],['Porto',41.157,-8.63],
    ['Bilbao',43.263,-2.935],['Palma de Mallorca',39.57,2.65],['Dubrovnik',42.65,18.094],
    ['Bergen',60.392,5.324],['Tromsø',69.649,18.955],['Istanbul',41.008,28.978],
    ['Mont Blanc, Gipfel',45.832,6.865],['Matterhorn, Gipfel',45.976,7.659],
    ['Vesuv',40.821,14.426],['Ätna',37.751,14.993],['Stonehenge',51.179,-1.826],
    ['Schiefer Turm von Pisa',43.723,10.396],['Eiffelturm',48.8583,2.2945],
    ['Akropolis von Athen',37.972,23.726],['Loch Ness, Seemitte',57.31,-4.45],
    ['Vatikanstadt',41.903,12.453],['Monaco',43.738,7.424],['Gibraltar',36.14,-5.35]
  ],
  world: [
    ['New York',40.713,-74.006],['Los Angeles',34.052,-118.244],['San Francisco',37.775,-122.419],
    ['Las Vegas',36.17,-115.14],['Chicago',41.878,-87.63],['Miami',25.762,-80.192],
    ['Washington, D.C.',38.907,-77.037],['Seattle',47.606,-122.332],['Boston',42.36,-71.059],
    ['Toronto',43.653,-79.383],['Vancouver',49.283,-123.121],['Montreal',45.501,-73.567],
    ['Ottawa',45.421,-75.697],['Mexiko-Stadt',19.433,-99.133],['Havanna',23.113,-82.367],
    ['Panama-Stadt',8.982,-79.52],['Bogotá',4.711,-74.072],['Medellín',6.247,-75.566],
    ['Lima',-12.046,-77.043],['Quito',-.18,-78.467],['La Paz',-16.49,-68.119],
    ['Santiago de Chile',-33.449,-70.669],['Buenos Aires',-34.604,-58.382],['Montevideo',-34.901,-56.165],
    ['Rio de Janeiro',-22.906,-43.173],['São Paulo',-23.55,-46.633],['Brasília',-15.794,-47.883],
    ['Kairo',30.044,31.236],['Alexandria',31.2,29.919],['Tunis',36.807,10.182],
    ['Marrakesch',31.63,-7.981],['Casablanca',33.573,-7.59],['Algier',36.753,3.059],
    ['Dakar',14.693,-17.447],['Accra',5.604,-.187],['Lagos',6.525,3.379],
    ['Nairobi',-1.292,36.822],['Addis Abeba',9.03,38.74],['Kampala',.348,32.582],
    ['Kinshasa',-4.325,15.322],['Kapstadt',-33.925,18.424],['Johannesburg',-26.205,28.04],
    ['Dubai',25.204,55.271],['Abu Dhabi',24.454,54.377],['Doha',25.286,51.533],
    ['Riad',24.713,46.675],['Mekka',21.423,39.826],['Jerusalem',31.768,35.214],
    ['Amman',31.954,35.91],['Bagdad',33.315,44.366],['Teheran',35.69,51.389],
    ['Mumbai',19.076,72.878],['Neu-Delhi',28.614,77.209],['Kalkutta',22.573,88.364],
    ['Bengaluru',12.972,77.594],['Karatschi',24.861,67.009],['Islamabad',33.684,73.048],
    ['Kathmandu',27.717,85.324],['Dhaka',23.81,90.413],['Colombo',6.927,79.861],
    ['Bangkok',13.756,100.502],['Hanoi',21.028,105.834],['Ho-Chi-Minh-Stadt',10.824,106.63],
    ['Kuala Lumpur',3.139,101.687],['Singapur',1.352,103.82],['Jakarta',-6.208,106.846],
    ['Manila',14.6,120.984],['Hongkong',22.319,114.169],['Peking',39.904,116.407],
    ['Shanghai',31.23,121.474],['Chengdu',30.573,104.067],['Taipeh',25.033,121.565],
    ['Seoul',37.566,126.978],['Busan',35.18,129.076],['Tokio',35.676,139.65],['Osaka',34.694,135.502],
    ['Sapporo',43.062,141.354],['Ulaanbaatar',47.918,106.918],['Wladiwostok',43.116,131.882],
    ['Sydney',-33.869,151.209],['Melbourne',-37.814,144.963],['Perth',-31.952,115.861],
    ['Brisbane',-27.47,153.026],['Canberra',-35.28,149.13],['Auckland',-36.85,174.763],
    ['Wellington',-41.287,174.776],['Honolulu',21.306,-157.858],['Suva, Fidschi',-18.141,178.442],
    ['Mount Everest',27.988,86.925],['Kilimandscharo, Gipfel',-3.067,37.355],
    ['Fuji, Gipfel',35.361,138.727],['Uluru / Ayers Rock',-25.345,131.036],
    ['Pyramiden von Gizeh',29.979,31.134],['Machu Picchu',-13.163,-72.545],
    ['Taj Mahal',27.175,78.042],['Christusstatue in Rio',-22.952,-43.21],
    ['Grand Canyon, South Rim',36.057,-112.143],['Niagarafälle',43.08,-79.074],
    ['Victoriafälle',-17.925,25.857],['Iguazú-Wasserfälle',-25.695,-54.436],
    ['Freiheitsstatue',40.689,-74.045],['Golden Gate Bridge',37.819,-122.478],
    ['Opernhaus Sydney',-33.857,151.215],['Burj Khalifa',25.197,55.274],
    ['Angkor Wat',13.412,103.867],['Petra, Felsenstadt',30.329,35.444],
    ['Tschernobyl, Kraftwerk',51.389,30.099],['Osterinsel',-27.112,-109.35],
    ['Galápagos, Insel Santa Cruz',-.63,-90.35],['Bermuda, Hamilton',32.294,-64.782],
    ['Suezkanal, Mitte',30.58,32.33],['Kap der Guten Hoffnung',-34.357,18.474]
  ]
};
const labels={germany:'Deutschland',europe:'Europa',world:'Welt'};
const shapes=require('./geo-shapes.json'),extra=require('./geo-extra-questions');
const TOPICS=[['serien','Serie'],['filme','Film'],['gaming','Gaming'],['stream','Streaming'],['sport','Sport'],['pop','Pop-Kultur']];
const topicOf=themes=>TOPICS.find(([t])=>themes?.includes(t))?.[1]||'Ort';
// In der Frage steht „der Bayerische Wald“, auf dem Schild „Bayerischer Wald“.
const SIGNS={'Bayerische Wald':'Bayerischer Wald','Hohe Atlas':'Hoher Atlas','Dinarische Gebirge':'Dinarisches Gebirge','Skandinavische Gebirge':'Skandinavisches Gebirge','Kanarischen Inseln':'Kanarische Inseln','Großen Seen von Nordamerika':'Große Seen','französische Zentralmassiv':'Zentralmassiv','Gelbe Fluss':'Gelber Fluss','Inselgruppe der Kykladen':'Kykladen','Inselgruppe der Balearen':'Balearen','Inselkette von Hawaii':'Hawaii'};
const label=place=>{const bare=place.replace(/^(?:der|die|das) /,'');return SIGNS[bare]||bare;};
const places=Object.entries(catalogue).flatMap(([region,list])=>[...list,...extra[region]].map(([place,lat,lon,themes,prompt],i)=>({
  id:'geo-'+region+'-'+i,type:'map',category:'Geografie · '+labels[region],region,place:label(place),topic:topicOf(themes),
  themes:themes||(region==='germany'?['de','wissen']:['wissen']),prompt:prompt||'Wo liegt '+place+'?',answer:{lat,lon},unit:'km'
})));
/* ---------- Flächen und Linien ---------- */
const radians=n=>n*Math.PI/180;
function distance(a,b){
  const dLat=radians(b.lat-a.lat),dLon=radians(b.lon-a.lon);
  const h=Math.sin(dLat/2)**2+Math.cos(radians(a.lat))*Math.cos(radians(b.lat))*Math.sin(dLon/2)**2;
  return 6371.0088*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}
// So nah am Fluss zählt als getroffen, sonst müsste man auf den Pixel genau klicken.
const NEAR={germany:8,europe:20,world:60,america:40};
/* Macht aus einem Verweis wie {lines:'nil'} die Form selbst: Linienzüge oder Ringe aus [Länge, Breite], dazu die halbe Breite in Kilometern. */
const shapeOf=(ref,region)=>ref.lines?{closed:false,wide:NEAR[region],parts:shapes.lines[ref.lines]}:ref.ridge?{closed:false,wide:ref.wide,ridge:true,parts:[ref.ridge.map(([lat,lon])=>[lon,lat])]}:{closed:true,wide:0,parts:shapes.areas[ref.areas]||shapes.lands[ref.lands]||shapes.states[ref.states]};
function inside(p,ring){let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [x,y]=ring[i],[u,v]=ring[j];if(y>p.lat!==v>p.lat&&p.lon<(u-x)*(p.lat-y)/(v-y)+x)hit=!hit;}return hit;}
/* Kürzester Weg vom Pin zum Ziel: {km, at}. at ist der getroffene Punkt. Bei Formen zählt die nächste Stelle, mittendrin sind es null Kilometer. */
function measure(p,q){
  const s=q.shape;if(!s)return {km:distance(p,q.answer),at:q.answer};
  if(s.closed&&s.parts.some(r=>inside(p,r)))return {km:0,at:p};
  const best={km:Infinity,at:null,a:null,b:null,t:0,w:1},step=(a,b,t)=>({lon:a[0]+(b[0]-a[0])*t,lat:a[1]+(b[1]-a[1])*t});
  for(const part of s.parts)for(let i=0;i<Math.max(1,part.length-1);i++){
    const a=part[i],b=part[i+1]||a,n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.5));
    for(let k=0;k<=n;k++){const at=step(a,b,k/n),km=distance(p,at);if(km<best.km)Object.assign(best,{km,at,a,b,t:k/n,w:1/n});}
  }
  // Zwischen den Stützpunkten nachschärfen, auf beiden angrenzenden Stücken reicht hier das getroffene.
  for(let w=best.w/2;w>1e-5;w/=2)for(const t of [best.t-w,best.t+w])if(t>=0&&t<=1){const at=step(best.a,best.b,t),km=distance(p,at);if(km<best.km)Object.assign(best,{km,at,t});}
  if(!s.wide)return {km:best.km,at:best.at};
  if(best.km<=s.wide)return {km:0,at:p};
  const k=s.wide/best.km;return {km:best.km-s.wide,at:{lat:best.at.lat+(p.lat-best.at.lat)*k,lon:best.at.lon+(p.lon-best.at.lon)*k}};
}
/* Ein Punkt für die Beschriftung: bei Linien die Mitte, bei Flächen eine Stelle im größten Ring. */
function anchor(s){
  const size=r=>{const x=r.map(p=>p[0]),y=r.map(p=>p[1]);return (Math.max(...x)-Math.min(...x))*(Math.max(...y)-Math.min(...y));};
  if(!s.closed){const r=[...s.parts].sort((a,b)=>b.length-a.length)[0],[lon,lat]=r[r.length>>1];return {lat,lon};}
  const r=[...s.parts].sort((a,b)=>size(b)-size(a))[0],ys=r.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys);let best=null,wide=-1;
  // Breiteste Stelle auf einer von neun waagerechten Linien
  for(let k=1;k<10;k++){const lat=lo+(hi-lo)*k/10+1e-7,xs=[];for(let i=0,j=r.length-1;i<r.length;j=i++)if(r[i][1]>lat!==r[j][1]>lat)xs.push((r[j][0]-r[i][0])*(lat-r[i][1])/(r[j][1]-r[i][1])+r[i][0]);xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)if((xs[i+1]-xs[i])*(1-Math.abs(k-5)/9)>wide){wide=(xs[i+1]-xs[i])*(1-Math.abs(k-5)/9);best={lat,lon:(xs[i]+xs[i+1])/2};}}
  return best||{lat:r[0][1],lon:r[0][0]};
}
const shaped=q=>{if(!q.shape)return q;const shape=shapeOf(q.shape,q.region);return {...q,shape,answer:anchor(shape)};};
const atlas=require('./geo-atlas-questions').map(({key,lat,lon,...q})=>shaped({id:'atlas-'+q.region+'-'+key,type:'map',category:q.topic,themes:q.region==='germany'?['de','wissen']:['wissen'],unit:'km',...q,place:label(q.place),answer:{lat,lon}}));
const questions=[...places,...atlas,...require('./geo-finale-questions'),...require('./geo-round2-questions'),...require('./geo-theme-questions'),...require('./geo-fill-questions'),...require('./geo-knowledge-questions')];
const bounds={germany:[4,17,46,57],europe:[-33,43,32,73],world:[-180,180,-85,85],america:[-179,-50,14,75]};
const validGuess=(p,region)=>{const box=bounds[region];return Boolean(box&&p&&typeof p==='object'&&!Array.isArray(p)&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&p.lon>=box[0]&&p.lon<=box[1]&&p.lat>=box[2]&&p.lat<=box[3])};
const scale={germany:1200,europe:5000,world:20000,america:6000};
module.exports={questions,distance,measure,shaped,shapes,validGuess,bounds,scale};
