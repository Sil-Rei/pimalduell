'use strict';
/* Gemeinsames Handwerkszeug der Pult-Spiele. */
const crypto=require('node:crypto');
const mixed=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
// Jede Änderung zählt step hoch, damit verspätete Klicks ins Leere laufen.
function set(d,stage,ms,now){d.stage=stage;d.since=now;d.deadline=now+ms;d.step++;}
function finish(d,winner,reason){d.done={winner,reason};d.step++;}
// Wer zuerst drei hat, gewinnt. Vorher ist nie Schluss, auch wenn lange niemand punktet.
const NEED=3,reached=wins=>Math.max(...wins)>=NEED,ahead=([a,b])=>a===b?null:a>b?0:1;
module.exports={mixed,set,finish,NEED,reached,ahead};
