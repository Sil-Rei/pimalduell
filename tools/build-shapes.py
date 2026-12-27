#!/usr/bin/env python3
"""Baut geo-shapes.json: Flussläufe, Gebirge, Wüsten, Länder und Bundesstaaten für die Kartenspiele.
   python3 tools/build-shapes.py <Ordner mit Natural-Earth-GeoJSON> geo-shapes.json     (braucht shapely)
Dateien von github.com/nvkelso/natural-earth-vector: ne_10m_rivers_lake_centerlines, ne_10m_rivers_europe, ne_10m_geography_regions_polys,
ne_50m_admin_0_countries, ne_10m_admin_0_countries, ne_50m_admin_1_states_provinces (als ne_50m_admin_1.geojson)."""
import sys,json
from shapely.geometry import shape,box,mapping
from shapely.ops import unary_union,linemerge
src,out=sys.argv[1:3];load=lambda n:json.load(open(f'{src}/{n}.geojson'))['features']
rivers=[(f['properties'].get('name') or '',f['properties'].get('scalerank',9),shape(f['geometry'])) for n in ('ne_10m_rivers_lake_centerlines','ne_10m_rivers_europe') for f in load(n) if f['geometry']]
D=(4,46,17,57);E=(-12,34,60,72)
R={ # Schlüssel: Namen in den Daten, Ausschnitt (West, Süd, Ost, Nord), Genauigkeit in Grad
 'de-rhein':('Rhein Rhine Rhin Waal'.split(),(4,46.5,10,52.2),.01),'de-elbe':(['Elbe'],D,.01),'de-donau':(['Donau','Danube'],(7,47,17,50),.01),'de-main':(['Main'],D,.006),'de-mosel':(['Mosel','Moselle'],D,.006),'de-weser':(['Weser'],D,.006),'de-ems':(['Ems'],D,.006),'de-oder':(['Oder','Odra'],(13,49,19,54.5),.01),'de-neckar':(['Neckar'],D,.006),'de-isar':(['Isar'],D,.006),'de-spree':(['Spree'],(13.15,50.9,15,52.65),.006),'de-saale':(['Saale'],D,.006),'de-ruhr':(['Ruhr'],D,.006),'de-inn':(['Inn'],(9,46,14,49),.006),'de-lippe':(['Lippe'],D,.006),'de-unstrut':(['Unstrut'],D,.006),
 'rhein':('Rhein Rhine Rhin Waal'.split(),(4,46.5,10,52.2),.02),'donau':(['Donau','Danube','Borcea','Bratul Chillia','Bratul Sulina'],(8,43,30,50),.03),'elbe':(['Elbe'],E,.02),'rhone':(['Rhône','Rhne','Rh\ufffdne'],(3,43,9,47.5),.02),'loire':(['Loire'],E,.02),'seine':(['Seine'],E,.02),'themse':(['Thames'],(-3,51,2,52.5),.01),'po':(['Po'],(6,44,13,46),.015),'tiber':(['Tevere'],E,.01),'ebro':(['Ebro'],E,.02),'tajo':(['Tajo','Tejo'],E,.02),'duero':(['Duero','Douro'],E,.02),'guadalquivir':(['Guadalquivir'],E,.02),'garonne':(['Garonne'],E,.02),'weichsel':(['Vistula','Wisła'],E,.02),'dnepr':(['Dnepre','Dnipro','Dnepr'],E,.03),'dnister':(['Dniester'],E,.03),'don':(['Don'],(36,46,45,55),.03),'wolga':(['Volga'],E,.03),'save':(['Sava'],(13,44,21,47),.02),'moldau':(['Vltava'],E,.01),'etsch':(['Adige'],E,.01),'shannon':(['Shannon'],E,.01),'duena':(['Daugava'],E,.02),'newa':(['Neva'],E,.01),
 'nil':(['Nile','El Bahr el Abyad','Bahr el Jebel','Albert Nile','Victoria Nile','Damietta Branch','Rosetta Branch'],(28,-1,34,32),.05),'amazonas':(['Amazonas'],(-76,-6,-48,2),.05),'kongo':(['Congo','Lualaba'],(11,-13,32,4),.05),'mississippi':(['Mississippi'],(-98,28,-88,48),.05),'missouri':(['Missouri'],(-114,36,-88,49),.05),'jangtse':(['Chang Jiang','Yangtze','Jinsha','Tongtian'],(88,24,123,37),.05),'gelber':(['Huang'],(95,32,120,42),.05),'ganges':(['Ganges'],(76,21,92,32),.04),'indus':(['Indus'],(66,23,83,37),.05),'mekong':(['Mekong','Lancang'],(92,8,108,36),.05),'brahmaputra':(['Brahmaputra','Yarlung','Dihang'],(80,22,98,32),.05),'euphrat':(['Euphrates','Firat','Al Furat'],(37,30,49,41),.04),'tigris':(['Tigris','Dicle'],(38,30,49,39),.04),'jordan':(['Jordan'],(34,31,37,34),.01),'lena':(['Lena'],(103,52,130,74),.06),'ob':(['Ob'],(64,50,88,70),.06),'jenissei':(['Yenisey','Verkhniy Yenisey','Bol’shoy Yenisey'],(80,50,100,73),.06),'amur':(['Amur','Heilong Jiang'],(118,46,143,54),.06),'colorado':(['Colorado'],(-116,31,-104,41),.04),'riogrande':(['Rio Grande'],(-108,25,-96,39),.04),'yukon':(['Yukon'],(-166,59,-130,68),.05),'niger':(['Niger'],(-12,3,10,18),.05),'sambesi':(['Zambezi'],(20,-20,37,-10),.04),'orinoco':(['Orinoco'],(-69,1,-59,10),.04),'parana':(['Paraná'],(-62,-35,-44,-17),.05),'oranje':(['Orange'],(15,-32,30,-27),.04),'murray':(['Murray'],(138,-37,149,-33),.03),'hudson':(['Hudson'],(-76,40,-73,45),.01),'mackenzie':(['Mackenzie'],(-137,60,-114,70),.05),'limpopo':(['Limpopo'],(25,-26,35,-21),.03),'suez':(['Suez Canal'],(31,29,34,32),.005),'panamakanal':(['Panama Canal'],(-81,8,-79,10),.003),'darling':(['Darling'],(141,-35,150,-28),.03)}
# Lücken in den Daten, von Hand geschlossen
MORE={'amazonas':[[-52.7,-1.6],[-51.6,-1.3],[-50.6,-.4],[-50,.4]],'mekong':[[102.1,18.2],[101.7,19.0],[102.1,19.9],[101.1,20.0],[100.4,20.3],[100.1,20.8],[101.0,21.7]]}
P=2
rnd=lambda c:[round(c[0],P),round(c[1],P)]
def lines(g):
    g=linemerge(g) if g.geom_type=='MultiLineString' else g;return [l for l in (getattr(g,'geoms',[g])) if l.geom_type=='LineString']
result={'lines':{},'areas':{},'lands':{},'states':{}}
for k,(names,b,tol) in R.items():
    P=3 if tol<.02 else 2
    g=[x.intersection(box(*b)) for n,s,x in rivers if n in names and x.intersects(box(*b))]
    if not g: print('FEHLT',k);continue
    if k=='parana': g=[x.difference(box(-60.5,-27.2,-57,-15)) for x in g]   # ohne den Paraguay
    if k=='etsch': g=[x.difference(box(11.36,46.49,12.4,47.2)) for x in g]   # ohne Eisack und Rienz
    u=unary_union([l for x in g for l in (getattr(x,'geoms',[x])) if l.geom_type=='LineString']).simplify(tol)
    ls=[[rnd(c) for c in l.coords] for l in lines(u) if l.length>tol*3];ls+=[MORE[k]] if k in MORE else [];result['lines'][k]=ls;bb=u.bounds;print(k,len(ls),sum(map(len,ls)),[round(x,1) for x in bb],round(u.length,1))
P=2
def rings(g,tol,least=0):
    g=g.simplify(tol);ps=[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon'];m=max((p.area for p in ps),default=0);return [[rnd(c) for c in p.exterior.coords] for p in ps if p.area>=m*least and len(p.exterior.coords)>3]
A={'Alpen':0,'Pyrenäen':0,'Karpaten':0,'Apennin':0,'Uralgebirge':0,'Ural':0,'Großer Kaukasus':0,'Kaukasus':0,'Balkangebirge':0,'Dinarisches Gebirge':0,'Skandinavisches Gebirge':0,'Sudeten':0,'Tatra':0,'Vogesen':0,'Jura':0,'Ardennen':0,'Pindos':0,'Zentralmassiv':0,'Himalaya':0,'Anden':0,'Rocky Mountains':0,'Hoher Atlas':0,'Karakorum':0,'Hindukusch':0,'Altai':0,'Tian Shan':0,'Tianshan':0,'Drakensberge':0,'Great Dividing Range':0,'Appalachen':0,'Kunlun':0,'Kunlun Shan':0,'Zagrosgebirge':0,'Taurusgebirge':0,'Ahaggar':0,'Kaskadenkette':0,'Sahara':0,'Gobi':0,'Namib':0,'Kalahari':0,'Atacamawüste':0,'Rub al-Chali':0,'Große Victoria-Wüste':0,'Taklamakan':0,'Sonora-Wüste':0,'Thar':0,'Negev':0,'Karakum':0,'Serengeti':0,'Pampa':0,'Patagonien':0,'Sibirien':0,'Krim':0,'Kamtschatka':0,'Yucatán':0,'Lappland':0,'Amazonasbecken':0,'Grand Canyon':0,'Hochland von Tibet':0,'Mesopotamien':0,'Feuerland':0,'Peloponnes':0,'Bretagne':0,'Normandie':0,'Niederkalifornien':0,'Horn von Afrika':0,'Nildelta':0,'Transsilvanische Alpen':0,'Lofoten':0,'Kykladen':0,'Hawaii-Inseln':0,'Galapagosinseln':0,'Philippinen':0,'Aleuten':0,'Falklandinseln':0,'Seychellen':0,'Malediven':0,'Kanarische Inseln':0,'Balearische Inseln':0,'Große Seen':0,'Jütland':0,'Kola':0}
polys={}
for f in load('ne_10m_geography_regions_polys'):
    p=f['properties'];n=p.get('NAME_DE') or p.get('NAME');polys.setdefault(n,[]).append(shape(f['geometry']).buffer(0))
for n in A:
    if n not in polys: continue
    u=unary_union(polys[n]);size=max(u.bounds[2]-u.bounds[0],u.bounds[3]-u.bounds[1]);result['areas'][n]=rings(u,max(.01,size/300));print(n,len(result['areas'][n]),[round(x) for x in u.bounds],u.geom_type)
print('nicht da:',[n for n in A if n not in polys]);print([n for n in polys if any(k in str(n) for k in ('Alp','Ural','Kauk','Rocky','Cord','And','Himal','Tian','Altai','Skand','Appal','Apen','Karp','Carp','Divid','Casc','Kask','Zagr','Kunlun','Pyr'))])
for f in load('ne_10m_admin_0_countries'):
    p=f['properties'];i=p.get('ISO_A2_EH') or p.get('ISO_A2');i=p['ISO_A2'] if i in(None,'-99') else i
    if not i or i=='-99' or len(i)!=2: continue
    g=shape(f['geometry']).buffer(0);size=max(g.bounds[2]-g.bounds[0],g.bounds[3]-g.bounds[1]);small=size<3;P=3 if small else 2
    result['lands'].setdefault(i,[]).extend(rings(g,.004 if small else min(.08,size/250),.0 if small else .0004))
P=2
for f in load('ne_50m_admin_1'):
    p=f['properties']
    if p['iso_a2'] in('US','CA','AU'): result['states'][p['iso_3166_2']]=rings(shape(f['geometry']).buffer(0),.05,.002)
json.dump(result,open(out,'w'),separators=(',',':'));import os;print({k:len(v) for k,v in result.items()},os.path.getsize(out)//1024,'KB')
