'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
  const {TRACKS,MOODS,WORLD_OF,lengthOf}=await import('./public/js/tracks.mjs'),dir='./public/audio/';
  // Die Musik folgt genau den Studiowelten, die auf der Bühne stehen.
  const set=fs.readFileSync('./public/studio/set.mjs','utf8').match(/export const SET_OF = \{([^}]+)\}/)[1];
  assert.deepEqual(WORLD_OF,Object.fromEntries([...set.matchAll(/(\w+): '(\w+)'/g)].map(m=>[m[1],m[2]])));
  const {GAMES}=await import('./public/js/ui.mjs');for(const type of Object.keys(GAMES))assert.ok(TRACKS[WORLD_OF[type]],type+' hat keine Musik');
  for(const name of [...Object.values(MOODS).flat(),'think'])assert.ok(TRACKS[name],name);
  for(const [name,t] of Object.entries(TRACKS)){
    const raw=fs.readFileSync(dir+'music-'+name+'.mp3'),b=raw.toString('latin1',0,3)==='ID3'?raw.subarray(10+(raw[6]<<21|raw[7]<<14|raw[8]<<7|raw[9])):raw;assert.equal(b[0],0xff,name+': kein MP3');
    const kbps=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320][b[2]>>4],seconds=b.length*8/kbps/1000;
    assert.ok(t.at>=.09&&t.at+lengthOf(t)<=seconds+.06,`${name}: Schleife ragt über das Ende (${seconds.toFixed(1)} s)`);
    assert.ok(t.beats%4===0&&t.gain>0&&t.gain<=.5,name);
  }
  const files=fs.readdirSync(dir).filter(f=>f.startsWith('music-')).map(f=>f.slice(6,-4));
  for(const f of files)assert.ok(TRACKS[f],f+' liegt nur herum');
  console.log('Musik: '+Object.keys(TRACKS).length+' Stücke für '+new Set(Object.values(WORLD_OF)).size+' Studiowelten in Ordnung.');
})().catch(e=>{console.error(e);process.exit(1)});
