/* Écluse · lecteur du film (accueil, français et anglais).
   Remplace les commandes du navigateur ; sur iPhone, le plein écran reste celui du système.
   Clavier : espace ou K, flèches (5 s, volume), M, C, F. Styles : « le lecteur du film » dans accueil.css. */
(()=>{'use strict';
const EN=document.documentElement.lang=='en';
const L=EN?{lire:'Play',pause:'Pause',avance:'Progress',de:'of',cc:'Subtitles',muet:'Mute',son:'Unmute',vol:'Volume',plein:'Full screen',sortir:'Exit full screen',rate:'Playback failed'}
  :{lire:'Lire',pause:'Pause',avance:'Avancement',de:'sur',cc:'Sous-titres',muet:'Couper le son',son:'Remettre le son',vol:'Volume',plein:'Plein écran',sortir:'Quitter le plein écran',rate:'Lecture impossible'};
const ico=(d,t)=>`<svg viewBox="0 0 24 24" width="${t||22}" height="${t||22}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const HP='<path d="M4 9.5v5h3.2l4.3 3.8V5.7L7.2 9.5z" fill="currentColor"/>';
const I={lire:'<path d="M7.5 5.2v13.6L18.5 12z" fill="currentColor"/>',pause:'<path d="M8.5 6v12M15.5 6v12" stroke-width="3.4"/>',
  cc:'<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M7 14.5h5.5M15.5 14.5H17M7 11h2M12 11h5"/>',
  son:HP+'<path d="M15 9.3a4 4 0 0 1 0 5.4M17.6 6.8a7.5 7.5 0 0 1 0 10.4"/>',muet:HP+'<path d="M15.8 9.8l4.4 4.4M20.2 9.8l-4.4 4.4"/>',
  plein:'<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15"/>',sortir:'<path d="M9 4.5V9H4.5M19.5 9H15V4.5M15 19.5V15h4.5M4.5 15H9v4.5"/>'};
const mmss=s=>{s=Math.max(0,Math.floor(s||0));return(s/60|0)+':'+String(s%60).padStart(2,'0')};
function demarre(){
  const film=document.querySelector('.film');if(!film)return;
  const v=film.querySelector('video'),lire=film.querySelector('.lire'),lec=document.createElement('div');lec.className='lec';
  lec.innerHTML=`<div class="lec-roue"></div><div class="lec-signe"></div><div class="lec-bas"><p class="lec-texte"><span></span></p><div class="lec-barre">
<button type="button" class="lec-lire"></button><time>0:00</time><div class="lec-fil"><input type="range" min="0" max="52" step="any" value="0" aria-label="${L.avance}"><output class="lec-bulle" aria-hidden="true"></output></div><time>0:52</time>
<button type="button" class="lec-cc" aria-label="${L.cc}" title="${L.cc}">${ico(I.cc)}</button><div class="lec-son"><button type="button" class="lec-muet"></button><div class="lec-vol"><input type="range" min="0" max="1" step="0.05" value="1" aria-label="${L.vol}"></div></div><button type="button" class="lec-plein"></button></div></div>`;
  film.append(lec);film.tabIndex=-1;
  const $=s=>lec.querySelector(s),bLire=$('.lec-lire'),bCc=$('.lec-cc'),bMuet=$('.lec-muet'),bPlein=$('.lec-plein'),barre=$('.lec-barre'),fil=$('.lec-fil input'),vol=$('.lec-vol input'),bulle=$('.lec-bulle'),texte=$('.lec-texte span'),signe=$('.lec-signe'),[tA,tB]=lec.querySelectorAll('time');
  const met=(b,i,l)=>{b.innerHTML=ico(I[i]);b.setAttribute('aria-label',l);b.title=l};
  let cache=0,tire=false,reprend=false,cc=EN,pointe='mouse',visible=false,anim=0;
  const lu=()=>film.classList.contains('lu'),duree=()=>v.duration||52,ecran=()=>document.fullscreenElement||document.webkitFullscreenElement;

  /* la barre s'efface pendant la lecture, revient au moindre geste */
  const montre=()=>{film.classList.add('actif');clearTimeout(cache);cache=setTimeout(()=>{if(!v.paused&&!tire&&!barre.matches(':hover')&&!barre.contains(document.activeElement&&document.activeElement.matches(':focus-visible')?document.activeElement:null))film.classList.remove('actif')},2200)};
  const cacheVite=()=>{if(!v.paused&&!tire)film.classList.remove('actif')};

  /* avancement */
  const place=()=>{const p=v.currentTime/duree();if(!tire)fil.value=v.currentTime;fil.style.setProperty('--p',tire?fil.value/duree():p);const s=tire?+fil.value:v.currentTime;tA.textContent=mmss(s);fil.setAttribute('aria-valuetext',mmss(s)+' '+L.de+' '+mmss(duree()));if(v.buffered.length)fil.style.setProperty('--b',v.buffered.end(v.buffered.length-1)/duree())};
  const suit=()=>{place();anim=!v.paused&&lu()?requestAnimationFrame(suit):0};
  const bulleA=s=>{bulle.textContent=mmss(s);bulle.style.left=`calc(7px + (100% - 14px)*${s/duree()})`};
  const va=s=>{v.currentTime=Math.min(duree()-.05,Math.max(0,s));place();montre()};
  fil.addEventListener('pointermove',e=>{if(tire)return;const b=fil.getBoundingClientRect();bulleA(duree()*Math.min(1,Math.max(0,(e.clientX-b.left-7)/(b.width-14))))});
  fil.addEventListener('pointerdown',()=>{tire=true;reprend=!v.paused;v.pause();film.classList.add('tire')});
  fil.addEventListener('input',()=>{v.currentTime=Math.min(duree()-.05,+fil.value);bulleA(+fil.value);place();montre()});
  const lache=()=>{if(!tire)return;tire=false;film.classList.remove('tire');if(reprend)joue();montre()};
  addEventListener('pointerup',lache);addEventListener('pointercancel',lache);

  /* lecture */
  const joue=()=>{const p=v.play();if(p)p.catch(()=>film.classList.remove('charge'))};
  const bascule=s=>{const j=v.paused;j?joue():v.pause();if(s){signe.innerHTML=ico(I[j?'lire':'pause'],38);signe.classList.remove('va');void signe.offsetWidth;signe.classList.add('va')}montre()};
  const etat=()=>{met(bLire,v.paused&&!tire?'lire':'pause',v.paused&&!tire?L.lire:L.pause);if(!v.paused&&!anim)suit();montre()};
  v.addEventListener('play',etat);v.addEventListener('pause',etat);
  v.addEventListener('waiting',()=>film.classList.add('charge'));['playing','seeked','pause'].forEach(n=>v.addEventListener(n,()=>film.classList.remove('charge')));
  v.addEventListener('loadedmetadata',()=>{fil.max=duree();tB.textContent=mmss(duree());pistes()});
  ['seeked','progress','timeupdate'].forEach(n=>v.addEventListener(n,place));
  bLire.addEventListener('click',()=>bascule());
  const ouvre=()=>{film.classList.add('lu','charge');joue();montre();bLire.focus({preventScroll:true})};
  const ferme=()=>{if(ecran())(document.exitFullscreen||document.webkitExitFullscreen).call(document);if(v.webkitDisplayingFullscreen)v.webkitExitFullscreen();const ici=film.contains(document.activeElement);film.classList.remove('lu','actif','charge','tire');texte.textContent='';if(ici)lire.focus({preventScroll:true})};
  lire.addEventListener('click',ouvre);
  v.addEventListener('ended',()=>{if(tire)return;ferme();film.classList.add('fini');v.currentTime=0;lire.firstElementChild.textContent=film.dataset.revoir});
  const sources=v.querySelectorAll('source');sources[sources.length-1].addEventListener('error',()=>{ferme();lire.firstElementChild.textContent=L.rate});

  /* sous-titres : dessinés ici, pour ne jamais passer sous la barre */
  const piste=()=>[...v.textTracks].find(t=>t.language==(EN?'en':'fr'));
  const ecrit=()=>{const c=piste()&&piste().activeCues;texte.textContent=cc&&c&&c.length?[...c].map(q=>q.text).join(' '):''};
  const pistes=natif=>{[...v.textTracks].forEach(t=>{t.mode=t==piste()?(natif&&cc?'showing':'hidden'):'disabled'});ecrit()};
  const sousTitres=()=>{cc=!cc;bCc.setAttribute('aria-pressed',cc);pistes(v.webkitDisplayingFullscreen);montre()};
  bCc.setAttribute('aria-pressed',cc);bCc.addEventListener('click',sousTitres);if(piste())piste().addEventListener('cuechange',ecrit);pistes();
  v.addEventListener('webkitbeginfullscreen',()=>pistes(true));v.addEventListener('webkitendfullscreen',()=>pistes());

  /* son */
  const son=()=>{const m=v.muted||!v.volume;met(bMuet,m?'muet':'son',m?L.son:L.muet);vol.value=m?0:v.volume;vol.style.setProperty('--p',vol.value)};
  const muet=()=>{if(v.muted||!v.volume){v.muted=false;if(!v.volume)v.volume=.6}else v.muted=true;montre()};
  bMuet.addEventListener('click',muet);v.addEventListener('volumechange',son);vol.addEventListener('input',()=>{v.volume=+vol.value;v.muted=!v.volume;montre()});son();

  /* plein écran */
  const plein=()=>{if(ecran())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{const f=film.requestFullscreen||film.webkitRequestFullscreen;if(f){const p=f.call(film);if(p)p.catch(()=>{})}else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()}montre()};
  const vuPlein=()=>{const p=ecran()==film;met(bPlein,p?'sortir':'plein',p?L.sortir:L.plein);montre()};
  bPlein.addEventListener('click',plein);['fullscreenchange','webkitfullscreenchange'].forEach(n=>document.addEventListener(n,vuPlein));met(bPlein,'plein',L.plein);

  /* souris, doigt, clavier */
  film.addEventListener('pointerdown',e=>{pointe=e.pointerType||'mouse';visible=film.classList.contains('actif')},true);
  film.addEventListener('pointermove',e=>{if(lu()&&e.pointerType=='mouse')montre()});film.addEventListener('pointerleave',e=>{if(lu()&&e.pointerType=='mouse')cacheVite()});film.addEventListener('focusin',()=>{if(lu())montre()});
  v.addEventListener('click',()=>{if(!lu())return;if(pointe=='mouse')return bascule(true);visible&&!v.paused?cacheVite():montre()});
  v.addEventListener('dblclick',()=>{if(lu()&&pointe=='mouse')plein()});
  document.addEventListener('keydown',e=>{if(!lu()||e.metaKey||e.ctrlKey||e.altKey||!(film.contains(document.activeElement)||ecran()==film))return;const k=e.key.toLowerCase(),b=e.target.closest&&e.target.closest('button'),aVol=e.target==vol;
    const f={' ':b?null:()=>bascule(true),k:()=>bascule(true),arrowleft:aVol?null:()=>va(v.currentTime-5),arrowright:aVol?null:()=>va(v.currentTime+5),home:aVol?null:()=>va(0),
      arrowup:()=>{v.muted=false;v.volume=Math.min(1,Math.round(v.volume*20+2)/20)},arrowdown:()=>{v.volume=Math.max(0,Math.round(v.volume*20-2)/20)},m:muet,c:sousTitres,f:plein}[k];
    montre();if(f&&!(e.repeat&&'kmcf '.includes(k))){e.preventDefault();f()}});
  etat();film.classList.remove('actif');clearTimeout(cache)}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',demarre);else demarre();
})();
