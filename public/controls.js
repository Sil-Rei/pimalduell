(()=>{
 const bar=document.querySelector('.audio-controls'), sound=document.querySelector('#options'),full=document.querySelector('#full');
 const svg=path=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
 sound.innerHTML=svg("M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14");
 full.innerHTML=svg("M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5");
 function menu(open){bar.hidden=!open;sound.setAttribute('aria-expanded',open)}
 sound.onclick=()=>menu(bar.hidden);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
 document.addEventListener('click',e=>{if(!bar.contains(e.target)&&!sound.contains(e.target))menu(false)});
 if(!document.fullscreenEnabled)full.hidden=true;
 full.onclick=()=> (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Vollbild ist hier nicht verfügbar.'));
 globalThis.decorateNameFields=()=>document.querySelectorAll('.field').forEach(el=>el.insertAdjacentHTML('afterbegin',svg("M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 20a7 6 0 0 1 14 0")));
 globalThis.decorateNameFields();
})();
