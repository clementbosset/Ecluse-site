/* Écluse · scènes du site, dessinées en direct dans des <canvas>.
   Les objets et les écrans sont ceux des vidéos (mêmes cotes que l'app) ; les noms de scènes sont dans PLANS, tout en bas.
   Une scène joue une fois quand elle arrive à l'écran, puis se repose sur sa dernière image jusqu'au rechargement de la page.
   Page anglaise : les textes des scènes passent par le dictionnaire EN. */
(()=>{'use strict';
const ANGLAIS=document.documentElement.lang=='en',CALME=matchMedia('(prefers-reduced-motion: reduce)');
let x,SE=1,RT=0,LM=1400;const W=1920,H=1920;
/* ---------- textes ---------- */
const EN={
"Un projet":"A project","DISQUES":"DRIVES","APPAREILS":"DEVICES","DOSSIERS":"FOLDERS","Principal":"Main","Backup":"Backup","Backup LaCie":"LaCie Backup","Complet":"Complete",
"Tri des rushs par jour ?":"Sort footage by day?","Oui":"Yes","Non":"No","Où créer le projet":"Where should the project go?","Créer ici":"Create here","Annuler":"Cancel",
"MARIAGE LEA ET TOM":"LEA AND TOM WEDDING","202701_MARIAGE…":"202701_LEA AN…","202701_MARIAGE":"202701_WEDDING","202611_MARIAGE":"202611_WEDDING","202701_MONTAGNE":"202701_MOUNTAIN",
"Mar. 5 janv.  18:42":"Tue Jan 5  6:42 PM","Mar. 5 janv.  11:42":"Tue Jan 5  11:42 AM",
"Favoris":"Favorites","Bureau":"Desktop","Documents":"Documents","Vidéos":"Movies","Téléchargements":"Downloads","Emplacements":"Locations","Nom":"Name","Modifié":"Modified","Déjà copié":"Already copied","Nouveau":"New","SD_Card":"SD_Card",
"Copié":"Copied","Original":"Original","Copie":"Copy","Formatable · Éjectée":"Safe to format · Ejected","Interrompue · Éjectée":"Stopped · Ejected","Analyse…":"Scanning…","En attente":"Waiting",
"Importer":"Import","Montage":"Edit","Exporter":"Export","Projet : 202701_MARIAGE LEA ET TOM":"Project: 202701_LEA AND TOM WEDDING","Proxy":"Proxy","Lié":"Linked",
"Musiques libres":"Free music","Rechercher une musique, une ambiance…":"Search for music, a mood…","Musiques":"Music","Mariage":"Wedding","Doux":"Soft","Cinéma":"Cinema","Voyage":"Travel","Navigateur":"Browser","Fichier":"File","Édition":"Edit","Présentation":"View","Historique":"History","Fenêtre":"Window","Aide":"Help",
"Doux · 84 BPM":"Soft · 84 BPM","Chaleureux · 92 BPM":"Warm · 92 BPM","Électro · 118 BPM":"Electro · 118 BPM","Cinéma · 70 BPM":"Cinema · 70 BPM","Acoustique · 104 BPM":"Acoustic · 104 BPM","Ambiant · 60 BPM":"Ambient · 60 BPM","Terminé":"Done",
"Déplacer":"Move","Déplacement…":"Moving…","Lien copié":"Link copied","Léa et Tom":"Léa and Tom","On a trop hâte de voir le film !":"We can't wait to see it!","Votre film :":"Your film:",
"Choisis un dossier du projet":"Choose a project folder","à sauvegarder et surveiller.":"to back up and watch.","Suivre":"Watch","REPERAGES":"LOCATIONS","Sauvegardé":"Backed up",
"Drone":"Drone","Créer":"Create","Ignorer":"Ignore","Carte 1":"Card 1","Carte 2":"Card 2",
"Le jour change à":"Day starts at","Un rush tourné avant compte pour la veille":"Earlier clips count as the day before","05 h":"5 AM",
"Hier à 23:41":"Yesterday, 11:41 PM","Hier à 23:58":"Yesterday, 11:58 PM","Aujourd'hui à 00:47":"Today, 12:47 AM","Aujourd'hui à 00:58":"Today, 12:58 AM","Aujourd'hui à 01:00":"Today, 1:00 AM",
"Date et heure":"Date and time","JOUR":"DAY","MOIS":"MONTH","ANNÉE":"YEAR","JANV.":"JAN","Dates douteuses":"Odd dates","6 rushs datés du":"6 clips dated","14/02/2027, dans le futur. Les":"2027-02-14, in the future.","ranger au jour du tournage ?":"File them on the shoot day?","Au 14/01":"Jan 14","Au 14/02":"Feb 14",
"- Principal (14/01)":"- Main (Jan 14)","- Backup (14/01)":"- Backup (Jan 14)","142 vidéos · 418,6 Go":"142 videos · 418.6 GB","Vu le 14/01 à 23:52":"Seen Jan 14, 11:52 PM",
"Connecté":"Connected","Éjection…":"Ejecting…","Branché, non monté":"Plugged in, not mounted","Déconnecté":"Disconnected","Tout éjecter":"Eject all",
"Nouveau !":"New!","Ajouter":"Add"};
const REGLES=[[/^0 rush$/,'0 clips'],[/ \?$/,''],[/· 12\/01$/,'· Jan 12'],[/SSD Samsung/,'Samsung SSD'],[/Disque Studio/,'Studio Drive'],[/ · déconnecté$/,' · disconnected'],[/(\d+),(\d)/g,'$1.$2'],[/(\d) Go\b/g,'$1 GB'],[/(\d) Mo\b/g,'$1 MB'],[/(\d) To\b/g,'$1 TB'],[/ libres\b/,' free'],[/ restants\b/,' left'],[/ éléments\b/,' items'],[/\brushs\b/,'clips'],[/\brush\b/,'clip'],[/^Analyse (\d)/,'Scanning $1'],[/Aujourd'hui/,'Today'],[/\bhier\b/,'yesterday'],[/↓ Principal/,'↓ Main'],[/· Principal$/,'· Main'],[/Backup LaCie/,'LaCie Backup'],[/(\d) %/,'$1%']];
const tr=s=>{if(!ANGLAIS)return s;const d=EN[s];return d!=null?d:REGLES.reduce((a,[r,b])=>a.replace(r,b),s)},mes=s=>x.measureText(tr(s));
/* lueur d'une tuile : une ombre dont l'objet reste hors champ (Safari ne connaît pas ctx.filter) */
function lueur(X,Y,w,h,r,c,k,s){const m=x.getTransform();x.save();x.globalAlpha*=k;x.shadowColor=c;x.shadowBlur=22*s;x.shadowOffsetX=6000;x.setTransform(m.a,m.b,m.c,m.d,m.e-6000,m.f);rr(X,Y,w,h,r);x.fillStyle=c;x.fill();x.restore()}
/* ce qui dépasse d'une fenêtre s'efface de y0 (rien) à y1 (tout) */
const garde=()=>{};
function fonduX(x0,x1,k){if(k<=0)return;x.save();x.globalCompositeOperation='destination-out';x.globalAlpha=k;const g=x.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(x0,-900,900,3600);x.restore()}
function fondu(y0,y1,k){if(k<=0)return;x.save();x.globalCompositeOperation='destination-out';x.globalAlpha=k;const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(0,0,0,.6)');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(-900,y0<y1?y0:y1-1500,3000,Math.abs(y1-y0)+1500);x.restore()}
/* ---------- objets et tuiles ---------- */
const BLUE='#3d97ff',BLUE2='#62b8f0',GREEN='#3ee07a',RED='#ff5f5a',TXT='#eff3fa',MUT='#919db2',LINE='#303c52',TRACK='#26324a';
const UI='system-ui, -apple-system, "SF Pro Text"',TI='Inter';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,P=(t,a,b)=>clamp((t-a)/(b-a));
const out=k=>1-Math.pow(1-k,4),inn=k=>k*k*k,io=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const spr=(s,f=1.6,d=8)=>s<=0?0:1-Math.exp(-d*s)*Math.cos(2*Math.PI*f*s);
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mix=(a,b,k)=>{a=hex(a);b=hex(b);return'rgb('+a.map((v,i)=>Math.round(lerp(v,b[i],k)))+')'};
const rr=(X,Y,w,h,r)=>{x.beginPath();x.roundRect(X,Y,w,h,Math.max(0,Math.min(r,w/2,h/2)))};
const G=(x0,y0,x1,y1,...s)=>{const g=x.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>g.addColorStop(i/(s.length-1),c));return g};
const at=(a,f)=>{if(a<=.002)return;x.save();x.globalAlpha*=clamp(a);f();x.restore()};
function T(s,X,Y,size,color,o={}){x.font=`${o.w||600} ${size}px ${o.f||UI}`;x.letterSpacing=(o.ls||0)*size+'px';x.textAlign=o.a||'left';x.textBaseline='alphabetic';x.fillStyle=color;x.fillText(tr(s),X,Y);x.letterSpacing='0px'}
const LW=77.42,LB='#0a84ff',LD='#12559a';
function logoCard(X,Y,w,rise=0,ph=0){const u=w/LW,r=6*u,c=16*u,h=58*u,pt=[[X+c,Y],[X+w,Y],[X+w,Y+h],[X,Y+h],[X,Y+c]];
  x.beginPath();x.moveTo((X+X+c)/2,Y+c/2);pt.forEach((q,i)=>{const n=pt[(i+1)%5];x.arcTo(q[0],q[1],n[0],n[1],r)});x.closePath();x.fillStyle='#e5e5ea';x.fill();
  x.save();x.clip();x.beginPath();const y=q=>Y+(q-17)*u+rise*u,B=y(53.5);let px=X+(LW/2+66-15+ph)*u,up=1;x.moveTo(px,B);
  while(px>X-20*u){const cy=y(up?48.5:58.5);x.bezierCurveTo(px-6*u,cy,px-12*u,cy,px-18*u,B);px-=18*u;up=!up}
  x.lineTo(px,Y+h+40*u);x.lineTo(X+(LW/2+66-15+ph)*u,Y+h+40*u);x.closePath();x.fillStyle=LB;x.fill();x.restore();
  x.fillStyle='#3c3c43';for(const q of[48,34,20]){rr(X+w-q*u,Y+6*u,8*u,14*u,2*u);x.fill()}}
function logoDisk(X,Y,w,c){const u=w/LW;rr(X,Y,w,16*u,6*u);x.fillStyle=c;x.fill()}
function mini(X,Y,w){const u=w/LW;logoCard(X,Y,w);logoDisk(X,Y+62*u,w,LB);logoDisk(X,Y+82*u,w,LD)}
function cardShape(X,Y,w,h){const n=w*.2,r=w*.075;x.beginPath();x.moveTo(X+n+r*.4,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y+n,X+n,Y,r);x.arcTo(X+n,Y,X+w,Y,r);x.closePath()}
function wave(X,w,y,amp,ph,bottom){x.beginPath();x.moveTo(X,bottom);for(let i=0;i<=48;i++){const u=i/48;x.lineTo(X+w*u,y+Math.sin(u*Math.PI*4+ph)*amp)}x.lineTo(X+w,bottom);x.closePath()}
function card(t,cx,Y,w,h,o={}){
  const X=cx-w/2,og=o.orange||0,gk=og?1:o.green||0,[c0,c1,c2]=o.orange?['#ffa940','#ffbf69','#f48a1a']:[GREEN,'#63eb97','#27c763'];x.save();
  if(o.rot){x.translate(cx,Y+h/2);x.rotate(o.rot);x.translate(-cx,-Y-h/2)}
  x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=60;x.shadowOffsetY=34;cardShape(X,Y,w,h);x.fillStyle='#8d92a0';x.fill();x.restore();
  cardShape(X,Y+9,w,h);x.fillStyle='#8a90a0';x.fill();
  cardShape(X,Y,w,h);x.fillStyle=G(X,Y,X+w,Y+h,'#ffffff','#e8e9f0','#d3d6e0');x.fill();
  x.save();x.clip();
  const lv=o.level==null?.44:o.level,wy=Y+h*(1-lv);
  x.globalAlpha=.35;wave(X,w,wy-10,h*.042,-RT*2.6+1.8,Y+h+20);x.fillStyle=mix(BLUE,c0,gk);x.fill();
  x.globalAlpha=1;wave(X,w,wy,h*.045,RT*3.4,Y+h+20);x.fillStyle=G(0,wy,0,Y+h,mix('#55a6ff',c1,gk),mix('#1f7ff0',c2,gk));x.fill();
  if(og&&og<1){const y=Y+h*(1-lv*(1-og));wave(X,w,y,h*.045,RT*3.4,Y+h+20);x.fillStyle=G(0,wy,0,Y+h,'#55a6ff','#1f7ff0');x.fill()}x.restore();
  const cwid=w*.1;for(let i=0;i<3;i++){rr(X+w*(.385+i*.18),Y+w*.0775,cwid,Math.min(h*.2,w*.18),w*.026);x.fillStyle='#3b3f4c';x.fill()}
  cardShape(X+1.5,Y+1.5,w-3,h-3);x.lineWidth=3;x.strokeStyle=G(X,Y,X+w*.6,Y+h*.6,'rgba(255,255,255,1)','rgba(255,255,255,0)');x.stroke();
  x.restore();
}
function driveIcon(X,Y,w,c){const u=w/200;x.fillStyle=c;x.beginPath();x.moveTo(X+40*u,Y);x.arcTo(X+160*u,Y,X+184*u,Y+72*u,16*u);x.lineTo(X+184*u,Y+70*u);x.lineTo(X+16*u,Y+70*u);x.arcTo(X+40*u,Y,X+100*u,Y,16*u);x.closePath();x.fill();
  x.beginPath();x.roundRect(X,Y+79*u,200*u,66*u,28*u);x.moveTo(X+176*u,Y+110*u);x.arc(X+163*u,Y+110*u,13*u,0,7);x.fill('evenodd')}
function slab(t,cx,Y,w,h,lv,label,state,sk,dark){
  const X=cx-w/2,r=h*.36;x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=40;x.shadowOffsetY=20;rr(X,Y,w,h,r);x.fillStyle='#1a2332';x.fill();x.restore();
  x.save();rr(X,Y,w,h,r);x.clip();
  if(lv>0){wave(X,w,Y+h*(1.08-1.2*lv),7*(1-P(lv,.9,1)),RT*5,Y+h+9);x.fillStyle=dark?G(X,0,X+w,0,'#1c62b3','#2673c4'):G(X,0,X+w,0,BLUE,BLUE2);x.fill()}x.restore();
  rr(X+1,Y+1,w-2,h-2,r);x.lineWidth=2;x.strokeStyle=G(X,Y,X+w*.5,Y+h,'rgba(190,215,255,.55)','rgba(70,90,125,.6)');x.stroke();
  if(label){driveIcon(X+38,Y+h/2-20,56,'rgba(255,255,255,.92)');T(label,X+116,Y+h/2+16,46,'#fff',{w:600})}
  if(sk>0)at(sk,()=>{T(state,X+w-42,Y+h/2+16,44,'#fff',{w:600,a:'right'});const mw=mes(state).width;tick(X+w-42-mw-40,Y+h/2,17,'#fff',sk)});
}
function tick(cx,cy,r,c,k=1){x.save();x.strokeStyle=c;x.lineWidth=r*.36;x.lineCap=x.lineJoin='round';x.setLineDash([r*3*k,99]);x.beginPath();x.moveTo(cx-r*.75,cy+r*.05);x.lineTo(cx-r*.15,cy+r*.65);x.lineTo(cx+r*.85,cy-r*.6);x.stroke();x.restore()}
function tile(X,Y,w,h,edge,glow=1){
  x.save();x.shadowColor=edge;x.shadowBlur=70*glow;x.globalAlpha*=.55;rr(X+8,Y+14,w-16,h-16,34);x.fillStyle=edge;if(glow)x.fill();x.restore();
  rr(X,Y,w,h,34);x.fillStyle=G(0,Y,0,Y+h,'#18202d','#131924');x.fill();
  rr(X+2,Y+2,w-4,h-4,32);x.lineWidth=4;x.strokeStyle=edge;x.stroke();
  x.strokeStyle=G(X,Y,X+w*.5,Y+h,'rgba(255,255,255,.55)','rgba(255,255,255,0)');x.stroke();
}
const TW=190.5,TH=96;
function appTile(X,Y,s,o,f){x.save();x.translate(X,Y);x.scale(s,s);const c=o.c,TH=o.h||96;
  /* halo et ombre : seulement autour. Dessous, ils se verraient au travers d'une tuile estompée */
  x.save();x.beginPath();x.rect(-60,-60,TW+120,TH+120);x.roundRect(0,0,TW,TH,10);x.clip('evenodd');if(c){const k=o.breath||0,g=o.glow==null?.6*k:o.glow;if(g>0){lueur(10,18,TW-20,TH-20,10,c,g,s)}}
  x.shadowColor=`rgba(0,0,0,${o.off?.15:.3})`;x.shadowBlur=12*s;x.shadowOffsetY=4*s;rr(0,0,TW,TH,10);x.fillStyle=o.off?'#121721':'#161d28';x.fill();x.restore();
  if(c){at(.15+.1*(o.breath||0),()=>{x.beginPath();x.roundRect(-3,-3,TW+6,TH+6,13);x.roundRect(0,0,TW,TH,10);x.fillStyle=c;x.fill('evenodd')})}
  rr(0,0,TW,TH,10);x.fillStyle=o.off?'#121721':o.active?G(0,0,0,TH,'#152034','#121b2c'):G(0,0,0,TH,'#161d28','#131924');x.fill();
  if(c&&!o.active){at(.02,()=>{x.fillStyle=c;x.fill()})}
  rr(.5,.5,TW-1,TH-1,9.5);x.lineWidth=o.off&&!c?.5:1;x.strokeStyle=c||(o.off?'#2b3444':'#303c52');x.stroke();x.strokeStyle=G(TW*.2,-TH*.13,TW*.8,TH*1.13,`rgba(255,255,255,${c?.13:.08})`,'rgba(255,255,255,0)','rgba(255,255,255,0)');x.stroke();
  f();x.restore()}
function sdIcon(X,Y,c,bg){const w=9.5,h=11.5;x.beginPath();x.moveTo(X+3.6,Y);x.arcTo(X+w,Y,X+w,Y+h,1.6);x.arcTo(X+w,Y+h,X,Y+h,1.6);x.arcTo(X,Y+h,X,Y,1.6);x.arcTo(X,Y+3.2,X+3.4,Y,1);x.arcTo(X+3.2,Y,X+w,Y,1);x.closePath();x.fillStyle=c;x.fill();x.fillStyle=bg;for(let i=0;i<4;i++)x.fillRect(X+3.55+i*1.25,Y+1.9,.62,2.3)}
function pt(s,X,Y,z,c,w=400){T(s,X,Y,z,c,{w})}
function dirIcon(X,Y,c){x.fillStyle=c;x.beginPath();x.roundRect(X,Y,5.2,3,1.1);x.fill();x.beginPath();x.roundRect(X,Y+1.1,12.4,8.9,1.5);x.fill();x.fillStyle='rgba(18,24,36,.75)';x.fillRect(X+.9,Y+2.9,10.6,.6)}
function bar(X,Y,w,h,k,c0=BLUE,c1=BLUE2){rr(X,Y,w,h,h/2);x.fillStyle=TRACK;x.fill();if(k>0){x.save();rr(X,Y,Math.max(h,w*k),h,h/2);x.fillStyle=G(X,0,X+w,0,c0,c1);x.fill();x.restore()}}
function folder(X,Y,s,c){x.fillStyle=c;rr(X,Y,s*.5,s*.3,s*.09);x.fill();rr(X,Y+s*.12,s,s*.68,s*.1);x.fill()}
const PAL=[['#26365e','#e58a63','#ffd9a0','#1a2542'],['#0f2c4c','#3f86b8','#d7f0ff','#0b1d33'],['#3a2a55','#c96f86','#ffc9b0','#231a38'],['#14383f','#58a08c','#e9f5c9','#0c2429'],['#1d2b50','#6e8fd6','#eef3ff','#121b35'],['#4a2c3a','#dd8c4e','#ffe0a3','#2a1822']];
function shot(X,Y,w,h,r,seed,t,sel){
  const p=PAL[seed%PAL.length];x.save();rr(X,Y,w,h,r);x.clip();x.fillStyle=G(0,Y,0,Y+h,p[0],p[1]);x.fillRect(X,Y,w,h);
  const s=h,sx=X+w*(.28+.09*((seed*5)%6)),sy=Y+h*(.5-.03*(seed%4));
  if(seed%3!=1){const g=x.createRadialGradient(sx,sy,0,sx,sy,s*.6);g.addColorStop(0,p[2]);g.addColorStop(.16,p[2]);g.addColorStop(.19,p[2]+'66');g.addColorStop(1,p[2]+'00');x.fillStyle=g;x.fillRect(X,Y,w,h)}
  for(let L=0;L<3;L++){x.beginPath();x.moveTo(X,Y+h+2);for(let i=0;i<=40;i++){const u=i/40*w/s+seed*1.7+t*(.05+.09*L);x.lineTo(X+w*i/40,Y+h*(.6+.13*L)-s*(.075*Math.sin(u*2.3+L*2)+.04*Math.sin(u*5.1+L)))}x.lineTo(X+w,Y+h+2);x.closePath();x.fillStyle=mix(p[1],p[3],.45+.27*L);x.fill()}
  x.restore();rr(X+1,Y+1,w-2,h-2,r);x.lineWidth=2;x.strokeStyle='rgba(255,255,255,.16)';x.stroke();
}
const CAM='Sony A7S III',HP={x:50,y:676,w:980,h:776},SB=250,LY=HP.y+154,RH=80;let SEL=CAM,CARTE=CAM,CARTE2=null,TELE=0;
function row(Y,label,o={}){const X=HP.x+SB+14,w=HP.w-SB-28,h=RH-8,c=Y+RH/2,I=X+(o.ind||0);
  if(o.hl||o.alt){rr(X,Y+4,w,h,14);x.fillStyle=o.hl?'rgba(255,169,64,.24)':'rgba(255,255,255,.035)';x.fill();if(o.hl){x.lineWidth=3;x.strokeStyle='#ffa940';x.stroke()}}
  if(o.xml){const a=I+32,b=c-21;x.beginPath();x.moveTo(a+4,b);x.lineTo(a+22,b);x.lineTo(a+34,b+12);x.lineTo(a+34,b+42);x.lineTo(a,b+42);x.lineTo(a,b);x.closePath();x.fillStyle='#dcdce2';x.fill();x.beginPath();x.moveTo(a+22,b);x.lineTo(a+22,b+12);x.lineTo(a+34,b+12);x.closePath();x.fillStyle='#a5a5ae';x.fill();if(o.xml!=2)T('XML',a+17,b+33,13,'#5a5a64',{w:700,a:'center'})}
  else if(o.file){rr(I+20,c-20,58,40,7);x.fillStyle='#0f1013';x.fill();x.lineWidth=2;x.strokeStyle='#6d6d76';x.stroke();x.fillStyle='#d5d5dc';x.beginPath();x.moveTo(I+42,c-10);x.lineTo(I+58,c);x.lineTo(I+42,c+10);x.fill()}
  else{x.strokeStyle='#8e8e97';x.lineWidth=4;x.lineCap=x.lineJoin='round';x.beginPath();if(o.ouv){x.moveTo(I+14,c-4);x.lineTo(I+22,c+4);x.lineTo(I+30,c-4)}else{x.moveTo(I+18,c-8);x.lineTo(I+26,c);x.lineTo(I+18,c+8)}x.stroke();mdir(I+44,c-23,58)}
  T(label,I+(o.file?96:120),c+15,42,o.xml?'#b4b4bd':'#f2f2f5',{w:500});if(o.right)T(o.right,X+w-22,c+(o.hl?15:13),o.rs||(o.hl?42:34),o.hl?'#ffb454':o.rc||'#9a9aa3',{w:o.hl?700:o.rc?600:400,a:'right'})}
function mdir(X,Y,s){x.fillStyle='#3f9fe0';rr(X,Y,s*.46,s*.3,s*.08);x.fill();rr(X,Y+s*.1,s,s*.66,s*.09);x.fill();x.fillStyle=G(0,Y+s*.2,0,Y+s*.78,'#7cc8f7','#55b0ee');rr(X,Y+s*.2,s,s*.58,s*.09);x.fill()}
function chev(cx,cy,s,c,d=1){x.strokeStyle=c;x.lineWidth=4.5;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(cx-s*.5*d,cy-s);x.lineTo(cx+s*.5*d,cy);x.lineTo(cx-s*.5*d,cy+s);x.stroke()}
function panel(X=HP.x,Y=HP.y,w=HP.w,h=HP.h){
  x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=70;x.shadowOffsetY=28;rr(X,Y,w,h,38);x.fillStyle='#1d1d20';x.fill();x.restore();rr(X+1,Y+1,w-2,h-2,37);x.lineWidth=2;x.strokeStyle='#4a4a52';x.stroke();
  rr(X+12,Y+12,SB-12,h-24,28);x.fillStyle='#2a2a2f';x.fill();x.lineWidth=1.5;x.strokeStyle='#3d3d44';x.stroke();
  ['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{x.beginPath();x.arc(X+46+i*34,Y+48,11,0,7);x.fillStyle=c;x.fill()});
  const sec=(s,y)=>T(s,X+34,Y+y,24,'#85858f',{w:600}),B='#4aa3ff',it=(s,y,ic,on=s==SEL)=>{if(on){rr(X+22,Y+y-36,SB-32,54,13);x.fillStyle='rgba(255,255,255,.13)';x.fill()}ic(X+36,Y+y-9);T(s,X+76,Y+y,s.length>13?19.5:s.length>10?26:28,'#e4e4ea',{w:on?600:400})};
  const st=()=>{x.strokeStyle=B;x.lineWidth=3;x.lineJoin=x.lineCap='round'};
  sec('Favoris',122);
  it('Bureau',172,(a,b)=>{st();rr(a,b-11,28,20,4);x.stroke();x.beginPath();x.moveTo(a+9,b+15);x.lineTo(a+19,b+15);x.stroke()});
  it('Documents',226,(a,b)=>{st();rr(a+3,b-14,22,28,4);x.stroke();x.beginPath();x.moveTo(a+9,b-3);x.lineTo(a+19,b-3);x.moveTo(a+9,b+4);x.lineTo(a+19,b+4);x.stroke()});
  if(TELE)it('Téléchargements',280,(a,b)=>{st();x.beginPath();x.arc(a+14,b,13,0,7);x.moveTo(a+14,b-7);x.lineTo(a+14,b+6);x.moveTo(a+9,b+1);x.lineTo(a+14,b+6);x.lineTo(a+19,b+1);x.stroke()});
  else it('Vidéos',280,(a,b)=>{st();rr(a,b-11,28,22,4);x.stroke();x.beginPath();x.moveTo(a+11,b-5);x.lineTo(a+18,b);x.lineTo(a+11,b+5);x.closePath();x.stroke()});
  sec('Emplacements',350);
  const sd=(a,b)=>{st();x.beginPath();x.moveTo(a+10,b-14);x.lineTo(a+25,b-14);x.lineTo(a+25,b+14);x.lineTo(a+3,b+14);x.lineTo(a+3,b-6);x.closePath();x.stroke()},dc=CARTE2?54:0;it(CARTE,402,sd);if(CARTE2)it(CARTE2,456,sd);
  for(const[n,y]of[['T7 Shield',456+dc],['Backup LaCie',510+dc]])it(n,y,(a,b)=>{st();rr(a,b-9,28,18,5);x.stroke();x.beginPath();x.moveTo(a+19,b);x.lineTo(a+21,b);x.stroke()});
}
function head(name,path){const L=HP.x+SB,R=HP.x+HP.w,cy=HP.y+54;
  rr(L+18,cy-28,112,56,28);x.fillStyle='#303036';x.fill();chev(L+52,cy,11,'#f2f2f5',-1);chev(L+98,cy,11,'#6e6e78');T(name,L+152,cy+14,40,'#f7f7fa',{w:700});
  rr(R-166,cy-28,146,56,28);x.fillStyle='#303036';x.fill();x.strokeStyle='#d8d8de';x.lineWidth=3.5;x.lineCap='round';x.beginPath();for(const d of[-9,0,9]){x.moveTo(R-138,cy+d);x.lineTo(R-110,cy+d)}x.stroke();x.beginPath();x.arc(R-62,cy-3,11,0,7);x.moveTo(R-54,cy+5);x.lineTo(R-45,cy+14);x.stroke();
  T('Nom',L+34,HP.y+136,26,'#9a9aa3',{w:600});T('Modifié',R-36,HP.y+136,26,'#9a9aa3',{w:500,a:'right'});x.fillStyle='#38383f';x.fillRect(L+14,HP.y+149,HP.w-SB-28,2);
  const by=HP.y+HP.h-58;x.fillRect(L+14,by,HP.w-SB-28,2);let px=L+30;path.forEach((p,i)=>{if(i){chev(px+4,by+30,6,'#6e6e78');px+=22}mdir(px,by+16,28);px+=36;T(p,px,by+39,24,i==path.length-1?'#e4e4ea':'#9a9aa3',{w:500});x.font=`500 24px ${UI}`;px+=mes(p).width+16})}
const EDGE=640;
const SLOT={y:737,w:460,h:42};
/* doux : creux moins noir (USB-C, HDMI, aération), pour ne pas faire un trou sur le fond bleu nuit */
const DOUX=['#0a0f18','#151d2b'],BORD=['#212b3d','#60708e'];
function port(cx,cy,w,h,r,doux){const[b0,b1]=doux?BORD:['#1b2433','#5f6f8c'],[c0,c1]=doux?DOUX:['#020408','#090e16'];rr(cx-w/2-3,cy-h/2-3,w+6,h+6,r+3);x.fillStyle=G(0,cy-h/2-3,0,cy+h/2+3,b0,b1);x.fill();rr(cx-w/2,cy-h/2,w,h,r);x.fillStyle=G(0,cy-h/2,0,cy+h/2,c0,c1);x.fill()}
const CW=420,CH=CW*98/LW,CY0=1086-CH;
/* le flanc droit d'un MacBook Pro ouvert, aux cotes mesurées sur la photo d'Apple (k : 1 = fente de 460) : aération, SD, USB-C, HDMI, pied,
   puis l'écran relevé à l'arrière. Y : haut du châssis ; fin : bord arrière ; prise : dessiner l'HDMI et le pied ; fondu : [x effacé, x plein] à gauche */
function hdmi(cx,cy,w,h,k){const f=m=>{const a=cx-w/2-m,b=cx+w/2+m,t=cy-h/2-m,e=cy+h/2+m,g=e-t,r=8*k,i=34*k;x.beginPath();x.moveTo(a+r,t);x.lineTo(b-r,t);x.quadraticCurveTo(b,t,b,t+r);x.lineTo(b,t+g*.56);x.quadraticCurveTo(b,t+g*.66,b-i*.4,t+g*.78);x.quadraticCurveTo(b-i*.9,e,b-i-r*1.6,e);x.lineTo(a+i+r*1.6,e);x.quadraticCurveTo(a+i*.9,e,a+i*.4,t+g*.78);x.quadraticCurveTo(a,t+g*.66,a,t+g*.56);x.lineTo(a,t+r);x.quadraticCurveTo(a,t,a+r,t);x.closePath()};
  f(3);x.fillStyle=G(0,cy-h/2-3,0,cy+h/2+3,...BORD);x.fill();f(0);x.fillStyle=G(0,cy-h/2,0,cy+h/2,...DOUX);x.fill();
  rr(cx-w*.35,cy-h*.16,w*.7,h*.26,3*k);x.fillStyle=G(0,cy-h*.16,0,cy+h*.1,'#3b4860','#243041');x.fill();x.fillStyle='rgba(190,206,235,.24)';for(let i=0;i<10;i++)x.fillRect(cx-w*.31+i*w*.0655,cy-h*.02,w*.03,h*.07)}
const FLANC={h:208,s:60,usb:421,hdmi:740,fin:1361};
function flanc(Y,k,{fin=4000,prise=1,fondu=null}={}){const h=FLANC.h*k,e=Y+h,S=Y+FLANC.s*k,A=-500,sw=460*k,forme=()=>{x.beginPath();x.roundRect(A,Y,fin-A,h,[0,20*k,100*k,0])};
  if(fin<4000){x.save();x.save();x.translate(fin+2*k,Y+96*k);x.rotate(.21);const w=62*k;rr(-w/2,-1400,w,1400,24*k);x.fillStyle=G(-w/2,0,w/2,0,'#6a7b99','#56657f','#3a4760','#232d3f');x.fill();x.fillStyle='#04070c';x.fillRect(-w/2,-1400,15*k,1400-30*k);x.fillStyle='rgba(150,195,255,.55)';x.fillRect(-w/2+15*k,-1400,2,1400-26*k);x.restore();
    x.beginPath();x.rect(fin-260*k,Y-900,900,900);x.clip();x.globalCompositeOperation='destination-out';const g=x.createLinearGradient(0,Y-40,0,Y-330);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.55,'rgba(0,0,0,.6)');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(fin-260*k,Y-900,900,900);x.restore()}
  if(prise){const a=540+712*k,w=340*k,b=32*k;x.beginPath();x.moveTo(a,e-4);x.lineTo(a+w,e-4);x.lineTo(a+w-8*k,e+b*.4);x.quadraticCurveTo(a+w-16*k,e+b,a+w-38*k,e+b);x.lineTo(a+38*k,e+b);x.quadraticCurveTo(a+16*k,e+b,a+8*k,e+b*.4);x.closePath();x.fillStyle=G(0,e-2,0,e+b,'#3b475d','#161d29','#05070b');x.fill()}
  x.save();x.shadowColor='rgba(0,0,0,.75)';x.shadowBlur=40;x.shadowOffsetY=18;forme();x.fillStyle='#1a2231';x.fill();x.restore();
  /* la lumière de la photo : plate en haut, sombre dans la courbe du bas, puis un reflet juste avant le bord */
  forme();const g=x.createLinearGradient(0,Y,0,e);[[0,'#55647f'],[.06,'#4d5b76'],[.4,'#485670'],[.5,'#3e4a62'],[.6,'#313c51'],[.7,'#232c3d'],[.77,'#242e40'],[.85,'#323e54'],[.915,'#44526b'],[.95,'#36435a'],[.975,'#1c2535'],[1,'#0c1119']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fill();
  x.save();forme();x.clip();x.fillStyle='rgba(224,237,255,.62)';x.fillRect(A,Y,fin-A,2.5);
  /* l'arrondi du coin arrière */
  if(fin<4000){const g=x.createLinearGradient(fin-480*k,0,fin,0);[[0,'rgba(8,12,20,0)'],[.66,'rgba(8,12,20,.34)'],[.8,'rgba(8,12,20,.2)'],[.88,'rgba(150,178,220,.16)'],[.95,'rgba(150,178,220,.1)'],[1,'rgba(8,12,20,.45)']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fillRect(fin-480*k,Y,480*k,h)}
  x.restore();
  /* la grille d'aération, sous la courbe */
  {const d=540-sw/2-104*k,a=Y+h*.82,b=Y+h*.95;x.beginPath();x.moveTo(A,a);x.lineTo(d-10*k,a);x.quadraticCurveTo(d,a,d,a+(b-a)*.4);x.quadraticCurveTo(d-4*k,b,d-22*k,b);x.lineTo(A,b);x.closePath();x.fillStyle=G(0,a,0,b,DOUX[0],'#0d131e','#192231','#2a354a');x.fill()}
  port(540,S,sw,44*k,15*k);for(let i=0;i<19;i++){rr(540-sw/2+22*k+i*(sw-55*k)/18,S+4*k,11*k,9*k,2*k);x.fillStyle='#283245';x.fill()}
  const U=540+FLANC.usb*k;port(U,S+2*k,148*k,47*k,23*k,1);rr(U-46*k,S-4*k,92*k,12*k,6*k);x.fillStyle=G(0,S-4*k,0,S+8*k,'#465470','#232d3e');x.fill();
  if(prise)hdmi(540+FLANC.hdmi*k,S+12*k,258*k,82*k,k);
  if(fondu){x.save();x.globalCompositeOperation='destination-out';const g=x.createLinearGradient(fondu[0],0,fondu[1],0);[[0,1],[.25,.84],[.5,.5],[.75,.16],[1,0]].forEach(([p,a])=>g.addColorStop(p,`rgba(0,0,0,${a})`));x.fillStyle=g;x.fillRect(A-200,Y-200,fondu[1]-A+200,h+500);x.restore()}}
function macCard(t,Y,o={},dy=0){const cy=SLOT.y+dy-6;x.save();if(!o.libre){x.beginPath();x.rect(0,cy,W,H);x.clip()}card(t,540+(o.dx||0),Y,CW,CH,o);x.restore();
  const y=SLOT.y+dy,k=o.libre?0:1-P(Y,y-14,y+6);if(k>0){x.save();x.beginPath();x.rect(540-SLOT.w/2,y-SLOT.h/2,SLOT.w,70);x.clip();at(k,()=>{x.fillStyle=G(0,y-SLOT.h/2,0,y+50,'rgba(2,5,10,1)','rgba(2,5,10,.62)','rgba(2,5,10,.16)','rgba(2,5,10,0)');x.fillRect(540-CW/2,y-SLOT.h/2,CW,64)});x.restore()}}
const GRIS='#989a9e',CLAIR='rgba(255,255,255,.88)',ORANGE='#ffa940';
function tuileFormatable(X,Y,z,nom,sub,k=0,co=1,ext){appTile(X,Y,z,{c:GREEN,off:1,breath:k,h:ext&&202},()=>{if(ext)etendue(ext);sdIcon(13.5,14.5,'#545a5f','#131b22');pt(nom,30.4,25,13,'rgba(255,255,255,.33)',700);pt(sub,12.3,40,11,'rgba(255,255,255,.26)');
  x.beginPath();x.arc(18.6,76.5,5,0,7);x.lineWidth=.95;x.strokeStyle=GREEN;x.stroke();tick(18.6,76.4,2.5,GREEN,co);pt('Formatable · Éjectée',29.6,80.75,12,GREEN)})}
function chevronTuile(e,k=1){at(.5*k,()=>{x.save();x.translate(177,14.6);x.scale(1,1-2*e);x.strokeStyle='#fff';x.lineWidth=1.3;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(-3.8,-1.8);x.lineTo(0,1.8);x.lineTo(3.8,-1.8);x.stroke();x.restore()})}
function etendue(L,e=1,hl=0){chevronTuile(e);if(e<=0)return;x.save();rr(0,0,TW,96+106*e,10);x.clip();x.globalAlpha*=P(e,.25,1);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(12,92,TW-24,1);
  L.forEach(([s,c,k],i)=>{const y=111.4+i*17;if(!i&&hl>0){at(hl,()=>{rr(7,y-11.2,TW-14,15.6,4.5);x.fillStyle='rgba(61,151,255,.26)';x.fill()})}
    if(k){x.beginPath();x.arc(17.4,y-3.9,4.5,0,7);x.lineWidth=.9;x.strokeStyle=c;x.stroke();tick(17.4,y-4,2.2,c)}pt(s,k?26.4:12.3,y,11,c||(i?GRIS:mix(GRIS,'#ffffff',hl)))});x.restore()}
function tuileDebranchee(X,Y,z,nom,sub,ext,e=1,hl=0){appTile(X,Y,z,{off:1,h:ext?96+106*e:96},()=>{sdIcon(13.5,14.5,'#545a5f','#121721');pt(nom,30.4,25,13,'rgba(255,255,255,.33)',700);pt(sub,12.3,40,11,'rgba(255,255,255,.26)');if(ext)etendue(ext,e,hl)})}
function tuileAnalyse(X,Y,z,nom,sub,plein,pc){appTile(X,Y,z,{c:BLUE,active:1,glow:.67},()=>{sdIcon(13.5,14.5,GRIS,'#141e31');pt(nom,30.4,25,13,CLAIR,700);pt(sub,12.3,40,11,'#919db2');
  bar(12,49.5,TW-24,4,plein);x.fillStyle='rgba(255,255,255,.32)';x.fillRect(12+(TW-24)*.855,49.5,1.5,4);pt('Analyse '+Math.round(pc)+' %',12.3,80.75,12,GRIS)})}
function sursaut(X,Y,z,s,f){const k=s>0?1+.045*Math.exp(-7*s)*Math.sin(s*26):1,cx=X+TW*z/2,cy=Y+48*z;x.save();x.translate(cx,cy);x.scale(k,k);x.translate(-cx,-cy);f();x.restore()}
function pointeur(cx,cy,z=1){x.save();x.translate(cx,cy);x.scale(2.6*z,2.6*z);x.beginPath();x.moveTo(0,0);x.lineTo(0,17);x.lineTo(4,13.4);x.lineTo(6.7,19.6);x.lineTo(9.4,18.4);x.lineTo(6.8,12.4);x.lineTo(12,12);x.closePath();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=14;x.shadowOffsetY=5;x.fillStyle='#000';x.fill();x.shadowColor='transparent';x.lineWidth=1.3;x.lineJoin='round';x.strokeStyle='#fff';x.stroke();x.restore()}
const FIN=3.3,sinus=k=>.5-.5*Math.cos(Math.PI*k),lisse=k=>k*k*(3-2*k);
function carteEntiere(X,Y,w,niv,ph,d1,d2){const u=w/LW,h=98*u,r=6*u,c=16*u,q=[[X+c,Y],[X+w,Y],[X+w,Y+h],[X,Y+h],[X,Y+c]];
  const fente=(yc,k)=>{if(k<=0)return;const y=Y+yc*u,L=w*.34,F=k*(w/2+L),R=r*Math.min(1,k*2.2),ep=X_=>{const d=Math.min(X_-X,X+w-X_);return 2*u*lisse(clamp((F-d)/L))+(d<R?R-Math.sqrt(R*R-(R-d)*(R-d)):0)},n=160;
    const trace=(a,b)=>{x.moveTo(a,y);for(let i=0;i<=n;i++){const p=lerp(a,b,i/n);x.lineTo(p,y-ep(p))}for(let i=n;i>=0;i--){const p=lerp(a,b,i/n);x.lineTo(p,y+ep(p))}x.closePath()};
    if(F>=w/2)trace(X,X+w);else{trace(X,X+F);trace(X+w-F,X+w)}
    x.rect(X-9,y-2*u*lisse(clamp(F/L))-R,9.01,2*(2*u*lisse(clamp(F/L))+R));x.rect(X+w-.01,y-2*u*lisse(clamp(F/L))-R,9,2*(2*u*lisse(clamp(F/L))+R))};
  x.save();x.beginPath();x.rect(X-60,Y-60,w+120,h+120);fente(60,d1);fente(80,d2);x.clip('evenodd');
  x.beginPath();x.moveTo(X+c/2,Y+c/2);q.forEach((a,i)=>{const b=q[(i+1)%5];x.arcTo(a[0],a[1],b[0],b[1],r)});x.closePath();x.fillStyle='#e5e5ea';x.fill();x.save();x.clip();
  const y=v=>Y+(v-17+niv)*u,B=y(53.5),px0=X+(LW/2+66-15+ph)*u;let px=px0,up=1;x.beginPath();x.moveTo(px,B);while(px>X-20*u){const cy=y(up?48.5:58.5);x.bezierCurveTo(px-6*u,cy,px-12*u,cy,px-18*u,B);px-=18*u;up=!up}
  x.lineTo(px,Y+140*u);x.lineTo(px0,Y+140*u);x.closePath();x.fillStyle=LB;x.fill();if(d2>0)at(lisse(d2),()=>{x.fillStyle=LD;x.fillRect(X-5,Y+80*u,w+10,30*u)});x.restore();
  x.fillStyle='#3c3c43';for(const v of[48,34,20]){rr(X+w-v*u,Y+6*u,8*u,14*u,2*u);x.fill()}x.restore()}
const DETACHE=[.72,1];
function tuileInterrompue(X,Y,z,nom,sub){appTile(X,Y,z,{off:1},()=>{sdIcon(13.5,14.5,'#545a5f','#121721');pt(nom,30.4,25,13,'rgba(255,255,255,.33)',700);pt(sub,12.3,40,11,'rgba(255,255,255,.26)');
  x.beginPath();x.arc(18.6,76.5,5,0,7);x.lineWidth=.95;x.strokeStyle=ORANGE;x.stroke();x.lineCap='round';x.lineWidth=1.1;x.beginPath();x.moveTo(17,74.6);x.lineTo(17,78.4);x.moveTo(20.2,74.6);x.lineTo(20.2,78.4);x.stroke();pt('Interrompue · Éjectée',29.6,80.75,12,ORANGE)})}
let BAL=null;
function balayage(sens,h=TH){if(!BAL||!sens)return;const u=(BAL.r-BAL.t0)/BAL.c+1e-6,p=u-Math.floor(u),k=h*Math.min(p/.78,1);x.save();rr(1,1,TW-2,h-2,9);x.clip();x.fillStyle=`rgba(61,151,255,${.2*(1-p)})`;x.fillRect(0,sens=='r'?h-k:0,TW,k);x.restore()}
/* la copie, comme dans l'app : les vidéos, puis les proxies, puis les photos ; un compteur à zéro s'efface et les suivants glissent à gauche.
   n : nombre de chaque sorte ; d : durée d'un fichier de chaque sorte ; s : secondes écoulées, les vraies. Rend [reste, effacé 0 → 1] par sorte */
const duree=(n,d)=>n.reduce((t,k,i)=>t+k*d[i],0);
const fichiers=(n,d,s)=>{let t=0;return n.map((k,i)=>{const a=t;t+=k*d[i];return k?[clamp(k-Math.floor((s-a)/d[i]+1e-6),1,k),P(s,t,t+.2)]:[0,1]})};
/* carte retirée en route : seul le fichier coupé est refait */
const reprise=(n,d,s)=>{let t=0;for(let i=0;i<n.length;i++){const f=k=>t+k*d[i];if(s<f(n[i]))return f(Math.max(0,Math.floor((s-t)/d[i]+1e-6)));t=f(n[i])}return t};
const reste=s=>s<59.5?Math.max(1,Math.ceil(s-1e-6))+' s':Math.round(s/60)+' min';
function tuileCopie(X,Y,z,nom,sub,reste,plein,vert,n){appTile(X,Y,z,{c:BLUE,active:1,glow:.67},()=>{balayage('r');sdIcon(13.5,14.5,GRIS,'#141e31');pt(nom,30.4,25,13,CLAIR,700);x.save();T(reste,TW-12,24.5,11,GRIS,{w:300,a:'right'});x.restore();pt(sub,12.3,40,11,'#919db2');
  bar(12,49.5,TW-24,4,plein);if(vert>0){x.save();rr(12,49.5,(TW-24)*plein,4,2);x.clip();rr(12,49.5,Math.max(4,(TW-24)*vert),4,2);x.fillStyle=G(12,0,TW-12,0,GREEN,'#74e8b0');x.fill();x.restore()}
  x.fillStyle='rgba(255,255,255,.32)';x.fillRect(12+(TW-24)*.855,49.5,1.5,4);
  let X0=0;if(n)n.forEach(([v,k],i)=>{const g=out(k);at(1-g,()=>{x.translate(X0-44*i,0);if(g>0){const a=26+44*i,e=1-.3*g;x.translate(a,76.5);x.scale(e,e);x.translate(-a,-76.5)}compteur(i,v)});X0+=44*(1-g)})})}
function compteur(i,n,c=GRIS,fond='#141e31'){const y=76.5;x.strokeStyle=c;x.lineWidth=.95;x.lineJoin='round';
  if(i==0){rr(13.6,y-3.9,8.6,7.8,1.6);x.stroke();x.beginPath();x.moveTo(22.2,y-1.4);x.lineTo(25.6,y-3.4);x.lineTo(25.6,y+3.4);x.lineTo(22.2,y+1.4);x.stroke()}
  if(i==1){rr(60.4,y-2.4,9.6,6.6,1.6);x.stroke();x.beginPath();x.moveTo(58,y+1.6);x.lineTo(58,y-3.2);x.arcTo(58,y-4.8,59.6,y-4.8,1.6);x.lineTo(67,y-4.8);x.stroke()}
  if(i==2){rr(101.6,y-4.3,12.4,8.6,1.6);x.fillStyle=c;x.fill();x.fillStyle=fond;x.beginPath();x.arc(105.2,y-1.7,1.1,0,7);x.moveTo(102.8,y+3.1);x.lineTo(106,y+.4);x.lineTo(107.6,y+1.6);x.lineTo(110,y-1);x.lineTo(112.8,y+3.1);x.fill()}
  if(n!=null)pt(''+n,[30.6,75.4,119.4][i],81,12,CLAIR,600)}
/* ---------- fenêtres d'Écluse ---------- */
const PW=420,BLEUT='#76839c',TX=[14,215.5];
function trait(c,l,pts){x.strokeStyle=c;x.lineWidth=l;x.lineCap=x.lineJoin='round';x.beginPath();pts.forEach(p=>p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b)));x.stroke()}
const plusIc=(X,Y,c,s=4.6,l=1.5)=>trait(c,l,[[[X-s,Y],[X+s,Y]],[[X,Y-s],[X,Y+s]]]);
function ejectIc(X,Y,c,s=1,vide){x.lineJoin='round';x.strokeStyle=x.fillStyle=c;x.lineWidth=(vide?1.3:1)*s;x.beginPath();x.moveTo(X,Y-5.2*s);x.lineTo(X+5.2*s,Y+.6*s);x.lineTo(X-5.2*s,Y+.6*s);x.closePath();vide?x.stroke():(x.fill(),x.stroke());rr(X-5.6*s,Y+2.8*s,11.2*s,2.6*s,.8*s);vide?x.stroke():x.fill()}
const monterIc=(X,Y,c,s=1)=>trait(c,1.5*s,[[[X,Y-5.5*s],[X,Y+2.6*s]],[[X-3.6*s,Y-.9*s],[X,Y+2.8*s],[X+3.6*s,Y-.9*s]],[[X-4.8*s,Y+5.4*s],[X+4.8*s,Y+5.4*s]]]);
function eclairIc(X,Y,c,s=1){x.fillStyle=c;x.beginPath();[[1.6,-6],[-4,1],[-.4,1],[-1.6,6],[4,-1],[.4,-1]].forEach(([a,b],i)=>i?x.lineTo(X+a*s,Y+b*s):x.moveTo(X+a*s,Y+b*s));x.closePath();x.fill();trait('#111722',3*s,[[[X-5*s,Y-5*s],[X+5*s,Y+5*s]]]);trait(c,1.2*s,[[[X-5*s,Y-5*s],[X+5*s,Y+5*s]]])}
function engrenage(X,Y,c){x.strokeStyle=c;x.lineWidth=1.3;x.lineJoin='round';x.beginPath();for(let i=0;i<=64;i++){const a=i/64*2*Math.PI,r=5.7+.95*Math.tanh(3*Math.cos(a*8));x[i?'lineTo':'moveTo'](X+Math.cos(a)*r,Y+Math.sin(a)*r)}x.closePath();x.stroke();x.beginPath();x.arc(X,Y,2.2,0,7);x.stroke()}
function lienIc(X,Y,c,s=1){x.save();x.translate(X,Y);x.rotate(-Math.PI/4);x.scale(s,s);x.strokeStyle=c;x.lineWidth=1.25;x.lineCap='round';for(const d of[-1,1]){x.beginPath();x.roundRect(d<0?-6:-1,-2.3,7,4.6,2.3);x.stroke()}x.restore()}
function pictoBarre(X,Y,z,etat,c='#fff'){x.save();x.translate(X,Y);x.scale(z,z);x.fillStyle=c;x.beginPath();x.moveTo(3.8,0);x.arcTo(13,0,13,10,1.6);x.arcTo(13,9.4,0,9.4,1);x.arcTo(0,9.4,0,3.8,1);x.lineTo(0,4.2);x.arcTo(.2,3.4,3.4,.2,1.2);x.arcTo(3.6,0,8,0,1);x.closePath();x.fill();rr(0,10.6,13,1.9,.95);x.fill();rr(0,13.7,13,1.9,.95);x.fill();
  if(etat=='copie')trait(c,1.35,[[[18.2,4.2],[18.2,11.6]],[[15.6,9.2],[18.2,11.8],[20.8,9.2]]]);if(etat=='ok')trait(c,1.5,[[[15.6,8.4],[17.6,10.8],[21.4,5]]]);x.restore()}
function fenApp(X,Y,z,h,nom,act,f,ombre=1){x.save();if(ombre){x.shadowColor='rgba(0,0,0,.65)';x.shadowBlur=70;x.shadowOffsetY=30}rr(X,Y,PW*z,h*z,13*z);x.fillStyle='#0e131d';x.fill();x.restore();
  x.save();rr(X,Y,PW*z,h*z,13*z);x.clip();x.fillStyle=G(X,Y,X+PW*z*.7,Y+h*z,'#14213a','#0f1522','#0d121b','#0e1a2b');x.fillRect(X,Y,PW*z,h*z);
  x.save();x.translate(X,Y);x.scale(z,z);const c='#a3a8b2';plusIc(18,22,c);x.save();x.translate(37,17);x.scale(.97,.97);trait(c,1.35,[[[0,8.6],[0,1.6],[1.2,.2],[4.8,.2],[6.2,1.8],[12.4,1.8],[13.6,3],[13.6,9.2],[12.4,10.4],[1.2,10.4],[0,9.2],[0,8.6]],[[0,4.4],[13.6,4.4]]]);x.restore();trait(c,1.6,[[[65.4,19.8],[70,24.4],[74.6,19.8]]]);
  T(nom,210,27.2,14,'#eef3fb',{w:700,a:'center'});x.fillStyle=c;rr(346.3,17,2.9,10.2,.7);x.fill();rr(351.4,17,2.9,10.2,.7);x.fill();if(act){rr(act=='e'?364:390,10,24,24,6);x.fillStyle='rgba(255,255,255,.12)';x.fill()}
  ejectIc(376,21.4,act=='e'?'#fff':c,1,1);engrenage(402,22,act=='r'?'#fff':c);if(f)f();x.restore();x.restore();
  rr(X+.5*z,Y+.5*z,(PW-1)*z,(h-1)*z,12.5*z);x.lineWidth=z*.7;x.strokeStyle='rgba(150,170,205,.35)';x.stroke()}
const sectionT=(s,y,plus,k=0)=>{T(s,14,y+3.8,10.5,BLEUT,{w:600,ls:.12});if(plus){if(k>0){rr(386,y-12,24,24,6);x.fillStyle=`rgba(255,255,255,${.14*k})`;x.fill()}plusIc(398,y,k>0?'#fff':'#a3a8b2',4.4,1.5)}};
const filet=y=>{x.fillStyle='#22304a';x.fillRect(14,y,PW-28,1)};
function famille(X,Y,z,nom,n,k=1,off){at(k,()=>{x.save();x.translate(X,Y);x.scale(z,z);x.font=`700 13px ${UI}`;const a=30.4+mes(nom).width,c=off?'rgba(255,255,255,.3)':GRIS;pt('·',a+4,25,13,c,700);lienIc(a+17,20.6,c);pt(''+n,a+27,25,13,c,700);x.restore()})}
function tuileDisque(X,Y,z,nom,sub,o={}){const v=o.off?'rgba(255,255,255,.33)':CLAIR;appTile(X,Y,z,{c:o.c,breath:o.c?.5+.5*Math.sin(RT*3):0,off:o.off},()=>{
  balayage(o.flux);
  driveIcon(12.6,15.2,13.6,o.off?'#545a5f':GRIS);pt(nom,33.5,25,13,v,700);if(o.reste)T(o.reste,TW-12,24.5,11,GRIS,{w:400,a:'right'});pt(sub,12.3,40,11,o.off?'rgba(255,255,255,.26)':'#919db2');
  if(!o.off){bar(12,49.5,TW-24,4,o.plein||.5);x.fillStyle='rgba(255,255,255,.32)';x.fillRect(12+(TW-24)*.855,49.5,1.5,4)}
  if(o.fini){x.beginPath();x.arc(18,76.5,5,0,7);x.lineWidth=.95;x.strokeStyle=GRIS;x.stroke();tick(18,76.4,2.5,GRIS,o.fini);pt('Complet',29,80.75,12,GRIS)}else if(o.bas)pt(o.bas,12.3,80.75,12,o.c||GRIS);
  if(o.roue!=null&&!o.fini){x.lineWidth=1.6;x.lineCap='round';x.beginPath();x.arc(TW-19,76.5,6.6,0,7);x.strokeStyle='rgba(255,255,255,.12)';x.stroke();x.beginPath();x.arc(TW-19,76.5,6.6,-Math.PI/2,-Math.PI/2+o.roue*2*Math.PI);x.strokeStyle=GREEN;x.stroke()}})}
function tuileFantome(X,Y,z,nom='Backup'){appTile(X,Y,z,{off:1},()=>{driveIcon(12.6,15.2,13.6,'#454b55');pt(nom,33.5,25,13,'rgba(255,255,255,.3)',700);x.fillStyle='#252c39';rr(12,34,84,5.4,2.7);x.fill();rr(12,49.5,TW-24,4,2);x.fill()})}
function tuileCarte(X,Y,z,nom,sub,bas,o={}){appTile(X,Y,z,{c:o.c,breath:.4},()=>{sdIcon(13.5,14.5,GRIS,'#161d28');pt(nom,30.4,25,13,CLAIR,700);pt(sub,12.3,40,11,'#919db2');bar(12,49.5,TW-24,4,o.plein||.57);x.fillStyle='rgba(255,255,255,.32)';x.fillRect(12+(TW-24)*.855,49.5,1.5,4);
  if(o.ok!=null){x.beginPath();x.arc(18.6,76.5,5,0,7);x.lineWidth=.95;x.strokeStyle=GREEN;x.stroke();tick(18.6,76.4,2.5,GREEN,o.ok);pt(bas,29.6,80.75,12,GREEN)}else pt(bas,12.3,80.75,12,o.cb||GRIS);if(o.ej)ejectIc(TW-20,76.5,'rgba(255,255,255,.7)',.8)})}
function ligneEj(y,disque,titre,modele,statut,k,act,hl=0){at(lerp(.45,1,k),()=>{if(disque)driveIcon(13,y+13.4,14.4,'#a9afb9');else sdIcon(15.4,y+13,'#a9afb9','#111722');pt(titre,41.5,y+16.4,13,'#f0f2f6',600);x.font=`600 13px ${UI}`;if(modele){const w=mes(titre).width;pt(' · '+modele,41.5+w,y+16.4,13,'#a3a8b2')}pt(statut,41.5,y+31.6,11,'#a3a8b2');
    if(act=='e')ejectIc(399,y+20,'#d0d4db',.95);if(act=='r')for(let i=0;i<8;i++){const a=i*Math.PI/4,f=((i/8-RT*1.4)%1+1)%1;trait(`rgba(255,255,255,${.15+.75*f})`,1.6,[[[399+Math.cos(a)*3.2,y+20+Math.sin(a)*3.2],[399+Math.cos(a)*6.4,y+20+Math.sin(a)*6.4]]])}});
  if(act=='m'){if(hl>0){rr(386,y+7,26,26,6);x.fillStyle=`rgba(61,151,255,${.4*hl})`;x.fill()}monterIc(399,y+20,mix('#8b919b','#ffffff',hl),.95)}}
function bascule(X,Y,k,s=1){rr(X,Y,35*s,16*s,8*s);x.fillStyle=mix('#262b35','#454b57',k);x.fill();rr(X+lerp(1.5,12.5,k)*s,Y+1.5*s,21*s,13*s,6.5*s);x.fillStyle='#fff';x.fill()}
function reglage(y,t,s,k,ic){const a=ic?42:14;if(ic)ic(21,y+(s?12:7));pt(t,a,y+(s?10:12),13,'#eceff4',500);if(s)pt(s,a,y+25.4,11,'#8e95a1');if(k!=null)bascule(371,y+(s?6:0),k)}
function choix(X,Y,w,h,a,b,k,z=13){rr(X,Y,w,h,h*.32);x.fillStyle='#0a0d13';x.fill();x.lineWidth=.6;x.strokeStyle='rgba(255,255,255,.16)';x.stroke();const m=w/2;rr(X+2+k*(m-2),Y+2,m-2,h-4,h*.26);x.fillStyle='#343a44';x.fill();T(a,X+m/2,Y+h/2+z*.36,z,mix('#ffffff','#7d8592',k),{w:600,a:'center'});T(b,X+m*1.5,Y+h/2+z*.36,z,mix('#7d8592','#ffffff',k),{w:600,a:'center'})}
function menuVal(X,Y,w,s){rr(X,Y,w,20,5);x.fillStyle='#262c37';x.fill();pt(s,X+8,Y+14.4,13,'#f0f2f6',500);trait('#c9ced8',1.2,[[[X+w-13.6,Y+8],[X+w-10.6,Y+5],[X+w-7.6,Y+8]],[[X+w-13.6,Y+12],[X+w-10.6,Y+15],[X+w-7.6,Y+12]]])}
const appui=(r,t)=>P(r,t-.07,t)*(1-P(r,t+.05,t+.2));
const scene=(r,a,b,f)=>{if(r<a||r>b+.25)return;const k=out(P(r,a,a+.45)),e=P(r,b,b+.22);at(P(r,a,a+.15)*(1-e),()=>{x.translate(0,(1-k)*70);f()})};
function vers(r,a,c,A,B,z=1,fin=.35){const k=io(P(r,a,c-.1));at(P(r,a,a+.12)*(1-P(r,c+fin,c+fin+.18)),()=>pointeur(lerp(A[0],B[0],k),lerp(A[1],B[1],k),z*(1-.12*appui(r,c))))}
function choixT(y,a,b,sel=0,ap=0){x.font=`600 13px ${UI}`;const wa=mes(a).width+24,wb=mes(b).width+24,w=wa+wb+6,X=(TW-w)/2,k=1-.03*ap;x.save();x.translate(TW/2,y+10.7);x.scale(k,k);x.translate(-TW/2,-y-10.7);rr(X,y,w,21.4,7);x.fillStyle='rgba(0,0,0,.45)';x.fill();x.lineWidth=.5;x.strokeStyle='rgba(255,255,255,.14)';x.stroke();
  rr(lerp(X+2,X+4+wa,sel),y+2,lerp(wa,wb,sel),17.4,5);x.fillStyle=mix('#343941','#4a515c',ap);x.fill();T(a,X+2+wa/2,y+15.3,13,mix('#ffffff','#7d8086',sel),{w:600,a:'center'});T(b,X+4+wa+wb/2,y+15.3,13,mix('#7d8086','#ffffff',sel),{w:600,a:'center'});x.restore();return[X+2+wa/2,X+4+wa+wb/2]}
function tuileProposee(X,Y,z,nom,sub,sel=0,ap=0){appTile(X,Y,z,{c:ORANGE,breath:.5+.5*Math.sin(RT*3)},()=>{dirIcon(13,14.6,GRIS);x.font=`700 13px ${UI}`;const w=mes(nom).width;rr(29.5,12.4,w+9,16.4,3.5);x.fillStyle='#0b0e14';x.fill();x.lineWidth=.5;x.strokeStyle='rgba(255,255,255,.13)';x.stroke();pt(nom,34,25.2,13,'#fff',700);pt(sub,12.2,41,11,GRIS);choixT(61.8,'Créer','Ignorer',sel,ap)})}
function tuileDossier(X,Y,z,nom,sub,n,ecrit){appTile(X,Y,z,{},()=>{balayage(ecrit?'w':0);dirIcon(13,14.6,GRIS);pt(nom,33.5,25,13,CLAIR,700);pt(sub,12.2,40,11,GRIS);x.strokeStyle=GRIS;x.lineWidth=.95;x.lineJoin='round';rr(15.6,70.4,6.6,8.4,1.4);x.stroke();x.beginPath();x.moveTo(13.4,73);x.lineTo(13.4,81);x.lineTo(19.6,81);x.stroke();pt(n,28.5,80.75,12,CLAIR)})}
function horlogeIc(X,Y,c=ORANGE){x.strokeStyle=c;x.lineWidth=1;x.lineCap=x.lineJoin='round';x.beginPath();x.arc(X,Y,5.2,.75,6.05);x.stroke();x.beginPath();x.moveTo(X,Y-3);x.lineTo(X,Y);x.lineTo(X-2.6,Y);x.stroke();x.beginPath();x.arc(X+4.4,Y+2.8,2.8,0,7);x.fillStyle=c;x.fill();T('!',X+4.4,Y+4.8,5.2,'#161d28',{w:800,a:'center'})}
function tuileHorloge(X,Y,z,nom,sub,L,a,b,e=1,sel=0,ap=0){const h=96+106*e;appTile(X,Y,z,{c:ORANGE,h,breath:.5+.5*Math.sin(RT*3)},()=>{sdIcon(13.5,14.5,GRIS,'#161d28');pt(nom,30.4,25,13,CLAIR,700);pt(sub,12.3,40,11,'#919db2');bar(12,49.5,TW-24,4,.62);x.fillStyle='rgba(255,255,255,.32)';x.fillRect(12+(TW-24)*.855,49.5,1.5,4);pt('Dates douteuses',12.3,80.75,12,ORANGE);chevronTuile(e);
  if(e>0){x.save();rr(0,0,TW,h,10);x.clip();x.globalAlpha*=P(e,.25,1);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(12,92,TW-24,1);horlogeIc(17.6,107.6);L.forEach((s,i)=>pt(s,i?12.2:28,111.4+i*14.4,11,'#dfe1e6'));choixT(154,a,b,sel,ap);x.restore()}})}
function tuileAttente(X,Y,z,nom,sub,n,ext,e=1){appTile(X,Y,z,{h:ext?96+106*e:96},()=>{sdIcon(13.5,14.5,GRIS,'#161d28');pt(nom,30.4,25,13,CLAIR,700);pt(sub,12.3,40,11,'#919db2');bar(12,49.5,TW-24,4,.71);x.fillStyle='rgba(255,255,255,.32)';x.fillRect(12+(TW-24)*.855,49.5,1.5,4);if(ext)etendue(ext,e);
  n.forEach((v,i)=>{if(!v)return;compteur(i,null,ORANGE,'#141b26');pt(''+v,[30.6,75.4,119.4][i],81,12,ORANGE,600)})})}
function tuileDisqueOff(X,Y,z,nom,modele,att){appTile(X,Y,z,{off:1,c:att?ORANGE:0,breath:att?.5+.5*Math.sin(RT*3):0},()=>{driveIcon(12.6,15.2,13.6,'#545a5f');pt(nom,33.5,25,13,'rgba(255,255,255,.33)',700);pt(modele+' · déconnecté',12.3,40,11,'rgba(255,255,255,.26)');if(att)pt(att,12.3,80.75,12,ORANGE)})}
function choixDossier(X,Y,w,m,L,sel,b,ap=0,neuf){const lh=88,h=210+L.length*lh+92;x.save();x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=70;x.shadowOffsetY=30;rr(X,Y,w,h,34);x.fillStyle='#232327';x.fill();x.restore();rr(X,Y,w,h,34);x.lineWidth=2;x.strokeStyle='#55555e';x.stroke();
  m.forEach((s,i)=>T(s,X+w/2,Y+62+i*44,34,'#f0f0f4',{w:600,a:'center'}));x.fillStyle='#1a1a1d';rr(X+30,Y+140,w-60,L.length*lh+20,18);x.fill();L.forEach((n,i)=>{const y=Y+150+i*lh,on=sel==i;if(on){rr(X+42,y+3,w-84,lh-6,14);x.fillStyle='#2f6fd6';x.fill()}mdir(X+72,y+16,58);T(n,X+160,y+58,40,on?'#fff':'#e4e4ea',{w:600})});
  const y=Y+h-104;rr(X+w-250,y,220,76,38);x.fillStyle=mix('#2f6fd6','#5b95ef',ap);x.fill();T(b,X+w-140,y+50,36,'#fff',{w:600,a:'center'});T('Annuler',X+w-370,y+50,36,'#d0d0d8',{w:500,a:'center'});return h}
function tuileNonSuivie(X,Y,z,nom,sub,ap=0){appTile(X,Y,z,{c:ORANGE,breath:.5+.5*Math.sin(RT*3)},()=>{dirIcon(13,14.6,GRIS);pt(nom,33.5,25,13,CLAIR,700);pt(sub,12.2,40,11,GRIS);const X0=40.5,y=62,k=1-.03*ap;x.save();x.translate(TW/2,y+11);x.scale(k,k);x.translate(-TW/2,-y-11);rr(X0,y,109.5,22,7);x.fillStyle='rgba(0,0,0,.45)';x.fill();x.lineWidth=.5;x.strokeStyle='rgba(255,255,255,.14)';x.stroke();rr(X0+2,y+2,62,18,5);x.fillStyle=`rgba(255,255,255,${.16+.2*ap})`;x.fill();T('Suivre',X0+33,y+15.4,12.5,'#fff',{w:600,a:'center'});
  const c='rgba(255,255,255,.42)',a=X0+79,b=y+6;x.strokeStyle=c;x.lineWidth=1.2;x.lineCap='round';x.beginPath();x.moveTo(a,b+5);x.quadraticCurveTo(a+7,b-3,a+14,b+5);x.quadraticCurveTo(a+7,b+13,a,b+5);x.stroke();x.beginPath();x.arc(a+7,b+5,2,0,7);x.fillStyle=c;x.fill();trait(c,1.2,[[[a+2,b-1],[a+12,b+11]]]);x.restore()})}
/* ---------- scènes du film ---------- */
const K={ici:2.6,clic:3.4,s2:5.5,plus:6.05,oui:6.8,nom:7.25,ent:8.5,t7:8.95,cre:9.6,s3:10.85,pr:12.2,tu:12.85,fi:14.65,s4:16.5,ver:19.25,s5:22.05,s6:25.9,s7:28.85,vide:30.65,s8:31.9,s9:35.2,sd:40.35,dp:41,dc:41.5,ds:41.95,db:42.5,s10:44.2,s11:46.9,fp:48.85,fin:48.95},DUR=K.fin+3.8;
const NOM=ANGLAIS?"LEA AND TOM WEDDING":"MARIAGE LEA ET TOM";
const M06K={dl:1.15,ok:1.8,not:2.05,z2:2.2,s2:99,son:2.95,s3:3.1,clic:3.5,proj:3.85,pose:4.25,s4:99,c:[99,99,99],s5:99,fp:99,fin:99};
const M12K={a1:.6,b1:1.5,s2:99,a2:99,b2:100,s3:99,lit:.45,ok:1.9,s4:99,s5:99,fp:99,fin:99};
const M15K={pr:0,cop:0,s2:0,ej:0,sp:0,imp:.7,att:2.1,s3:0,son:0,clic:0,pose:0,s4:0,exp:.1,lien:1.25,s5:1.75,col:2.15,fp:99,fin:99};
const M06=(()=>{
const K={dl:1.15,ok:1.8,not:2.05,z2:2.2,s2:99,son:2.95,s3:3.1,clic:3.5,proj:3.85,pose:4.25,s4:99,c:[99,99,99],s5:99,fp:99,fin:99},DUR=99;
const BL='rgba(61,151,255,.24)',MUS='Golden_Hour_Final.wav';
function fenetre(sel,nom,chemin,f){SEL=sel;panel();head(nom,chemin);x.save();x.beginPath();x.rect(HP.x+SB+4,LY-2,HP.w-SB-6,HP.h-212);x.clip();f();x.restore()}
const fond=(y,c,k=1)=>at(k,()=>{rr(HP.x+SB+14,y+4,HP.w-SB-28,RH-8,14);x.fillStyle=c;x.fill()});
function vig(k,X,Y,z=1,s=0){x.save();x.translate(X,Y);x.scale(z,z);if(k=='v'||k=='p'){shot(0,0,58,40,6,s,1);x.restore();return}rr(0,0,58,40,7);x.fillStyle=k=='a'?G(0,0,0,40,'#1d4f8c','#143a69'):k=='i'?'#eef1f7':G(0,0,58,40,'#ff9a5a','#c05bb0','#3f7ff0');x.fill();x.lineWidth=1.6;x.strokeStyle='rgba(255,255,255,.3)';x.stroke();
  if(k=='a'){x.strokeStyle='#a9d3ff';x.lineWidth=3;x.lineCap='round';x.beginPath();[5,11,7,14,9,12,5].forEach((h,i)=>{x.moveTo(11+i*6,20-h);x.lineTo(11+i*6,20+h)});x.stroke()}
  if(k=='i'){x.fillStyle='#1b2433';x.beginPath();x.arc(22,20,9,0,7);x.fill();x.fillStyle='#e58a3a';rr(27,11,16,18,3);x.fill()}
  if(k=='l'){x.strokeStyle='#fff';x.lineWidth=2.4;x.beginPath();x.moveTo(8,33);x.bezierCurveTo(26,32,30,9,50,7);x.stroke()}x.restore()}
const EW=1512,EH=945,VX=50,VY=676,VW=980,BB=30,PX=EW-16-215,PY=BB+12,LG=100,L0=300,NAV={x:330,y:62,w:900,h:540},BT=[NAV.x+NAV.w-52,L0+1.5*LG];
const NX=81,NY=44,NZ=1.5,BM=[NX+(BT[0]-NAV.x)*NZ,NY+(BT[1]-NAV.y)*NZ];
function cam(r){const b=io(P(r,K.z2,K.z2+.75)),h=lerp(612.5,776,b),z=Math.exp(lerp(Math.log(VW/EW),Math.log(3.8),b));return{z,x:VX+VW-EW*z,y:VY,h}}
const PISTES=[['Paper Boats','Doux · 84 BPM','3:12',1],['Golden Hour','Chaleureux · 92 BPM','2:48',0],['Night Drive','Électro · 118 BPM','3:35',2],['First Light','Cinéma · 70 BPM','4:02',5],['Wild Fields','Acoustique · 104 BPM','2:26',3],['Slow Motion','Ambiant · 60 BPM','5:10',4]];
function fleche(X,Y,c,z=1){x.strokeStyle=c;x.lineWidth=3*z;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(X,Y-11*z);x.lineTo(X,Y+5*z);x.moveTo(X-7*z,Y-2*z);x.lineTo(X,Y+5*z);x.lineTo(X+7*z,Y-2*z);x.moveTo(X-11*z,Y+11*z);x.lineTo(X+11*z,Y+11*z);x.stroke()}
function bureau(r){
  x.fillStyle=G(0,0,EW,EH,'#0f2347','#1f5a9e','#5aa6d8');x.fillRect(0,0,EW,EH);[[.42,90,'#1b4a88',.6],[.58,70,'#17407a',.75],[.74,60,'#123263',.9]].forEach(([y,a,c,o],i)=>at(o,()=>{x.beginPath();x.moveTo(0,EH);for(let q=0;q<=60;q++){const u=q/60;x.lineTo(EW*u,EH*y+Math.sin(u*4.2+i*1.7)*a+Math.sin(u*9+i)*a*.25)}x.lineTo(EW,EH);x.fillStyle=c;x.fill()}));
  const dn=9,dw=dn*62+22,dx=(EW-dw)/2;rr(dx,EH-84,dw,74,22);x.fillStyle='rgba(20,26,40,.55)';x.fill();x.lineWidth=1;x.strokeStyle='rgba(255,255,255,.2)';x.stroke();['#4aa8ff,#1d6fe0','#f3f5fa,#c9d0de','#63e08a,#1fa74d','#ffcf5a,#f08c1e','#9a7bff,#5a37d8','#2c2f3a,#12141b','#ff7a6b,#d9342f','#59d6e8,#1a90ac','#e6e9f0,#aab2c2'].forEach((c,i)=>{const[a,b]=c.split(',');rr(dx+16+i*62,EH-73,52,52,13);x.fillStyle=G(0,EH-73,0,EH-21,a,b);x.fill()});
  const{x:X,y:Y,w,h}=NAV;x.save();x.translate(NX,NY);x.scale(NZ,NZ);x.translate(-X,-Y);x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=50;x.shadowOffsetY=20;rr(X,Y,w,h,14);x.fillStyle='#16171b';x.fill();x.restore();x.save();rr(X,Y,w,h,14);x.clip();
  x.fillStyle='#202227';x.fillRect(X,Y,w,42);['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{x.beginPath();x.arc(X+22+i*20,Y+21,6,0,7);x.fillStyle=c;x.fill()});
  rr(X+92,Y+8,250,44,10);x.fillStyle='#34363d';x.fill();x.beginPath();x.arc(X+112,Y+25,7,0,7);x.fillStyle='#ff9a5a';x.fill();T('Musiques libres',X+128,Y+31,16,'#e8e9ee',{w:500});T('×',X+318,Y+31,18,'#9a9ca6');T('+',X+356,Y+32,22,'#9a9ca6');
  x.fillStyle='#34363d';x.fillRect(X,Y+42,w,46);chev(X+28,Y+65,7,'#d5d6dc',-1);chev(X+58,Y+65,7,'#74767f');rr(X+90,Y+49,w-220,32,16);x.fillStyle='#1f2025';x.fill();T('Rechercher une musique, une ambiance…',X+114,Y+71,16,'#a3a5af');fleche(X+w-96,Y+64,r>=K.dl?'#7dbcff':'#a3a5af',.62);x.beginPath();x.arc(X+w-42,Y+65,13,0,7);x.fillStyle='#5b7cf0';x.fill();
  T('Musiques',X+34,Y+160,46,'#fff',{w:700,f:TI,ls:-.03});['Mariage','Doux','Cinéma','Voyage'].forEach((c,i)=>{const a=X+300+i*128;rr(a,Y+126,116,42,21);x.fillStyle=i?'#282a31':'#f3f4f8';x.fill();T(c,a+58,Y+153,18,i?'#c9cbd4':'#16171b',{w:600,a:'center'})});
  PISTES.forEach(([n,t,d,s],i)=>{const y=L0+i*LG,on=i==1?P(r,K.dl-.3,K.dl-.15):0;if(on>0){rr(X+18,y+4,w-36,LG-8,14);x.fillStyle=`rgba(255,255,255,${.08*on})`;x.fill()}else{x.fillStyle='rgba(255,255,255,.07)';x.fillRect(X+34,y+LG-1,w-68,1)}
    shot(X+34,y+16,68,68,10,s,1);T(n,X+122,y+46,30,'#f4f5f8',{w:600});T(t,X+122,y+76,20,'#9a9ca6');
    x.fillStyle=i==1?'#c4c7d2':'#6b6e79';for(let q=0;q<44;q++){const v=8+Math.abs(Math.sin(q*.55+i*2)*Math.sin(q*.17+i))*46;rr(X+432+q*7,y+50-v/2,4,v,2);x.fill()}T(d,X+790,y+57,22,'#b4b6c0',{a:'right'});
    const bx=BT[0],by=y+50;if(i!=1){fleche(bx,by,'#c9cbd4');return}const p=appui(r,K.dl),q=P(r,K.dl+.06,K.ok);x.beginPath();x.arc(bx,by,28*(1-.1*p),0,7);x.fillStyle=q>=1?'#2f8bf5':on?`rgba(255,255,255,${.12+.16*p})`:'rgba(255,255,255,0)';x.fill();
    if(q<=0)fleche(bx,by,'#fff');else if(q<1){x.beginPath();x.arc(bx,by,24,-Math.PI/2,-Math.PI/2+q*2*Math.PI);x.lineWidth=5;x.lineCap='round';x.strokeStyle='#4aa3ff';x.stroke();fleche(bx,by,'#fff',.6)}else tick(bx,by,14,'#fff',P(r,K.ok,K.ok+.12))});
  x.restore();rr(X,Y,w,h,14);x.lineWidth=1;x.strokeStyle='rgba(255,255,255,.16)';x.stroke();
  const b=out(P(r,K.dl+.08,K.dl+.3));at(b,()=>{const a=X+w-400,c=Y+96+(1-b)*-10;x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=30;x.shadowOffsetY=10;rr(a,c,380,80,12);x.fillStyle='#2b2d34';x.fill();x.restore();vig('a',a+16,c+18,1.05);T(MUS,a+90,c+36,20,'#f1f2f6',{w:600});const q=P(r,K.dl+.06,K.ok);if(q<1)bar(a+90,c+54,268,6,q);else T('Terminé',a+90,c+62,17,'#9a9ca6')});
  x.restore();
  x.fillStyle='rgba(12,18,32,.55)';x.fillRect(0,0,EW,BB);T('Navigateur',30,21,15,'#fff',{w:700});['Fichier','Édition','Présentation','Historique','Fenêtre','Aide'].reduce((a,m)=>{T(m,a,21,15,'rgba(255,255,255,.9)');x.font=`600 15px ${UI}`;return a+mes(m).width+20},130);
  T('Mar. 5 janv.  11:42',EW-18,21,14.5,'#fff',{w:500,a:'right'});
  {const a=EW-186,W2='#fff';rr(a,9,24,12,3.5);x.lineWidth=1.2;x.strokeStyle='rgba(255,255,255,.7)';x.stroke();rr(a+2,11,17,8,2);x.fillStyle=W2;x.fill();x.strokeStyle=W2;x.lineCap='round';x.lineWidth=1.8;[9,5.5].forEach(q=>{x.beginPath();x.arc(a-22,20,q,-Math.PI*.76,-Math.PI*.24);x.stroke()});x.beginPath();x.arc(a-22,19,1.8,0,7);x.fill();
    const c=a-62;x.fillStyle=W2;x.beginPath();x.moveTo(c+4,7);x.lineTo(c+11,7);x.arcTo(c+12,7,c+12,8,1);x.lineTo(c+12,15);x.arcTo(c+12,16,c+11,16,1);x.lineTo(c+1,16);x.arcTo(c,16,c,15,1);x.lineTo(c,11);x.closePath();x.fill();rr(c,17,12,2,.8);x.fill();rr(c,20,12,2,.8);x.fill()}
}
function ecran(r){const c=cam(r);rr(VX-13,VY-13,VW+26,c.h+26,36);x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=60;x.shadowOffsetY=24;x.fillStyle='#07080b';x.fill();x.restore();x.lineWidth=2;x.strokeStyle='#465065';x.stroke();
  x.save();rr(VX,VY,VW,c.h,24);x.clip();x.save();x.translate(c.x,c.y);x.scale(c.z,c.z);bureau(r);x.restore();
  const k=spr(r-K.not,1.2,9);at(P(r,K.not,K.not+.12),()=>{const z=c.z,X=c.x+(PX+(1-k)*60)*z,Y=c.y+PY*z;x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=20*z;x.shadowOffsetY=6*z;rr(X,Y,215*z,120*z,12*z);x.fillStyle='#0f1522';x.fill();x.restore();rr(X,Y,215*z,120*z,12*z);x.lineWidth=.6*z;x.strokeStyle='rgba(255,255,255,.14)';x.stroke();
    tuileAssets(X+12*z,Y+12*z,z,MUS,'MUSIC',{hl:out(P(r,K.son-.25,K.son)),app:appui(r,K.clic),dep:r>=K.clic+.1})});
  if(r<K.z2+.4){const q=out(P(r,0,K.dl-.08));at(1-P(r,K.z2+.1,K.z2+.35),()=>pointeur(c.x+lerp(BM[0]-150,BM[0]+3,q)*c.z,c.y+lerp(BM[1]+120,BM[1]+6,q)*c.z,.8*(1-.12*appui(r,K.dl))))}
  if(r>K.s3-.35){const B=[c.x+(PX+12+100)*c.z,c.y+(PY+12+77)*c.z],q=io(P(r,K.s3-.35,K.clic-.12));pointeur(lerp(330,B[0],q),lerp(1420,B[1],q),1-.12*appui(r,K.clic))}
  x.restore()}
const ZT=4.3,XT=540-TW*ZT/2,YT=770;
function dossierIc(X,Y,c){x.strokeStyle=c;x.lineWidth=1.3;x.lineJoin='round';x.beginPath();x.moveTo(X,Y+9);x.lineTo(X,Y+1.4);x.arcTo(X,Y,X+1.4,Y,1.4);x.lineTo(X+4.6,Y);x.lineTo(X+6,Y+1.6);x.lineTo(X+12,Y+1.6);x.arcTo(X+13.4,Y+1.6,X+13.4,Y+3,1.4);x.lineTo(X+13.4,Y+9);x.arcTo(X+13.4,Y+10.4,X+12,Y+10.4,1.4);x.lineTo(X+1.4,Y+10.4);x.arcTo(X,Y+10.4,X,Y+9,1.4);x.closePath();x.moveTo(X,Y+4);x.lineTo(X+13.4,Y+4);x.stroke()}
function oeilIc(X,Y,c){x.strokeStyle=c;x.lineWidth=1.3;x.lineCap='round';x.beginPath();x.moveTo(X,Y+5);x.quadraticCurveTo(X+7,Y-3,X+14,Y+5);x.quadraticCurveTo(X+7,Y+13,X,Y+5);x.stroke();x.beginPath();x.arc(X+7,Y+5,2,0,7);x.fillStyle=c;x.fill();x.beginPath();x.moveTo(X+2,Y-1);x.lineTo(X+12,Y+11);x.stroke()}
function tuileAssets(X,Y,z,f,d,o={}){appTile(X,Y,z,{c:ORANGE,breath:.5+.5*Math.sin(RT*3)},()=>{dirIcon(13,14.6,GRIS);pt('ASSETS',33.5,24.6,13,CLAIR,700);pt(f,12.2,39.4,11,'#919db2');
  if(o.hl>0)at(o.hl,()=>{x.font=`500 11px ${UI}`;const w=mes('→ /'+d).width;rr(8,43.2,w+8.6,14.6,4.5);x.fillStyle='rgba(61,151,255,.3)';x.fill();x.lineWidth=.8;x.strokeStyle='#7dbcff';x.stroke()});
  pt('→ /'+d,12.2,54,11,o.hl>0?mix('#919db2','#ffffff',o.hl):'#919db2',500);
  if(o.dep)return pt('Déplacement…',12.3,80.75,12,GRIS);
  const x0=20.25,y=62;rr(x0,y,150,22,7);x.fillStyle='rgba(0,0,0,.45)';x.fill();x.lineWidth=.5;x.strokeStyle='rgba(255,255,255,.14)';x.stroke();
  rr(x0+38,y+2,72,18,5);x.fillStyle=`rgba(255,255,255,${.14+.2*(o.app||0)})`;x.fill();T('Déplacer',x0+74,y+15.2,12,'#fff',{w:600,a:'center'});dossierIc(x0+12.3,y+5.8,'rgba(255,255,255,.4)');oeilIc(x0+123,y+6,'rgba(255,255,255,.4)')})}
const BTN=[XT+94.25*ZT,YT+76*ZT],appui=(r,t)=>P(r,t-.07,t)*(1-P(r,t+.05,t+.2));
function curseur(r,a,cs,b,dy=0){const k=io(P(r,a,cs[0]-.1)),o=P(r,a,a+.12)*(1-P(r,b,b+.15));at(o,()=>{const z=1-.12*Math.max(...cs.map(c=>appui(r,c)));pointeur(lerp(900,BTN[0]+30,k),lerp(1560,BTN[1]+8+dy,k),z)})}
function projet(r){TELE=1;fenetre('T7 Shield','202701_MARIAGE',['T7 Shield','202701_MARIAGE'],()=>{for(let i=1;i<7;i+=2)fond(LY+i*RH,'rgba(255,255,255,.035)');const m=out(P(r,K.pose-.3,K.pose)),n=out(P(r,K.pose,K.pose+.25)),D=(m+n)*RH;
  row(LY,'ASSETS',{ouv:m>.3});at(m,()=>row(LY+RH-(1-m)*30,'MUSIC',{ind:38,ouv:n>.3}));if(n>0){fond(LY+2*RH,BL,n);at(n,()=>{row(LY+2*RH,MUS,{file:1,ind:76});vig('a',HP.x+SB+34+76,LY+2.5*RH-20)})}
  row(LY+RH+D,'FOOTAGE');row(LY+2*RH+D,'PHOTOS')})}
function vol(r,t,d,k,A,B,z0,z1){const q=P(r,t,t+d);if(q<=0||q>=1)return;const m=io(q),z=lerp(z0,z1,m)*(1+.25*Math.sin(Math.PI*q));vig(k,lerp(A[0],B[0],m)-29*z,lerp(A[1],B[1],m)-20*z-Math.sin(Math.PI*q)*40,z)}
const SUITE=[['Whoosh_04.wav','SFX','a'],['Logo_client.png','IMAGES','i'],['Film_Look.cube','LUTS','l']],DX=[204,428,652,876],DO=['MUSIC','SFX','IMAGES','LUTS'],YD=675,YS=960;
function gros(cx,Y,s,n,k=1){at(clamp(k*2),()=>{const z=s*lerp(.6,1,k);mdir(cx-z/2,Y+(s-z)/2,z);T(n,cx,Y+s+34,38,'#e4e4ea',{w:600,a:'center'})})}
function dossiers(r,Y=YD){DO.forEach((n,i)=>{const t=i?K.c[i-1]+.42:K.s4+.15,k=i?spr(r-t,1.8,9):1;if(r>t){const b=1+.09*Math.exp(-8*(r-t))*Math.sin((r-t)*22);x.save();x.translate(DX[i],Y+60);x.scale(b,b);x.translate(-DX[i],-Y-60);gros(DX[i],Y,150,n,k);x.restore()}})}
function suite(r){const e=P(r,K.s5,K.s5+.2),i=K.c.filter(c=>r>=c+.2).length;at(1-e,()=>{if(i<3){const t0=i?K.c[i-1]+.2:K.s4+.08,k=spr(r-t0,1.5,9);at(P(r,t0,t0+.1),()=>{x.translate(0,(1-k)*70);tuileAssets(XT,YS,ZT,SUITE[i][0],SUITE[i][1],{hl:out(P(r,t0+.05,t0+.2)),app:appui(r,K.c[i])})})}});
  K.c.forEach((c,j)=>vol(r,c+.04,.42,SUITE[j][2],[540,YS+150],[DX[j+1],YD+75],3,1.4))}
function disques(r){const g=r-K.s5,e=P(r,K.fp,K.fp+.22);at(1-e,()=>{
  const j=io(P(g,.02,.5)),u=spr(g-.46,1.8,9),Y=lerp(YD,690,j),z=lerp(150,200,j);if(g<.47)DO.forEach((n,i)=>{const cx=lerp(DX[i],350,j);mdir(cx-z/2,Y,z);at(1-P(g,0,.18),()=>T(n,cx,Y+184,38,'#e4e4ea',{w:600,a:'center'}))});
  if(g>=.46){x.save();x.translate(350,790);x.scale(1+.09*(1-u),1+.09*(1-u));x.translate(-350,-790);mdir(250,690,200);x.restore();at(P(g,.46,.6),()=>T('ASSETS',350,906,44,'#fff',{w:600,a:'center'}));
    at(P(g,.46,.56),()=>{const q=200*lerp(.7,1,u);mdir(730-q/2,690+(200-q)/2,q);T('FOOTAGE',730,906,44,'#fff',{w:600,a:'center'})})}
  const a=out(P(g,.2,.6));at(P(g,.2,.35),()=>{x.translate(0,(1-a)*80);slab(r,540,1010,900,170,out(P(g,.35,1)),'T7 Shield','Vérifié',P(g,1,1.2));slab(r,540,1220,900,170,io(P(g,.75,1.7)),'Backup LaCie','Vérifié',P(g,1.7,1.9),1)})})}
const scene=(r,a,b,f)=>{if(r<a||r>b+.25)return;const k=out(P(r,a,a+.45)),e=P(r,b,b+.22);at(P(r,a,a+.15)*(1-e),()=>{x.translate(0,(1-k)*70);f()})};
const L1=['Téléchargez','une musique.'],O1={y:430};
return{ecran,projet,vol}})();
const M12=(()=>{
const K={a1:.6,b1:1.5,s2:99,a2:99,b2:100,s3:99,lit:.45,ok:1.9,s4:99,s5:99,fp:99,fin:99},DUR=99;
const Z=3.2,XT=540-TW*Z/2,YT=566,Q=[[K.b1+.15,'Carte'],[K.b2+.15,'Disque'],[K.ok+.1,'Copies'],[K.s4+1.1,'Originaux']];
function resume(r){Q.forEach(([t,n],i)=>{const cx=171+i*246,y=1468,k=spr(r-t,1.8,9),on=r>=t;rr(cx-108,y-52,216,144,26);x.fillStyle=on?'rgba(62,224,122,.08)':'rgba(255,255,255,.03)';x.fill();x.lineWidth=2.5;x.strokeStyle=on?'rgba(62,224,122,.65)':'#2a3548';x.stroke();const c=on?'#dff5e7':'#66728a';
  x.save();x.translate(cx,y+4);x.scale(.72,.72);if(i==0){x.scale(5.6,5.6);sdIcon(-4.75,-9.4,c,'#121823')}if(i==1)driveIcon(-37,-45,74,c);if(i==2){for(const[a,b]of[[-34,-48],[-14,-32]]){rr(a,b,50,42,8);x.fillStyle='#121823';x.fill();x.lineWidth=5;x.strokeStyle=c;x.stroke()}}if(i==3){rr(-29,-26,58,42,9);x.fillStyle=c;x.fill();x.lineWidth=7;x.strokeStyle=c;x.beginPath();x.arc(0,-28,17,Math.PI,0);x.stroke()}x.restore();
  T(n,cx,y+72,32,c,{w:600,a:'center'});if(on){x.save();x.translate(cx+88,y-40);x.scale(k,k);x.beginPath();x.arc(0,0,27,0,7);x.fillStyle=GREEN;x.fill();tick(0,0,13,'#0c1a12');x.restore()}})}
const prog=(r,a,b)=>r<a?.3+.16*P(r,a-.8,a):r<b?.46:.46+.2*P(r,b,b+1.3);
const MY=896,ME=.72,SY=MY+FLANC.s*ME,CWm=CW*ME,CHm=CH*ME,UX=540+FLANC.usb*ME;
const sorti=(r,a,b)=>out(P(r,a-.12,a+.12))-io(P(r,b-.4,b));
function eclats(X,Y,l,d){if(d>.05)at(d,()=>{for(const s of[-1,1])for(let i=0;i<3;i++)trait(ORANGE,7,[[[X+s*(l+10),Y+(i-1)*15],[X+s*(l+40),Y+(i-1)*36]]])})}
function cable(d){const y=SY+16+d*92,w=128;x.save();x.beginPath();x.rect(0,SY-4,W,H);x.clip();
  const fil=(l,c)=>{x.strokeStyle=c;x.lineWidth=l;x.lineCap='butt';x.lineJoin='round';x.beginPath();x.moveTo(UX,y+150);x.bezierCurveTo(UX,y+300,UX+70,1318+d*30,W+40,1318+d*30);x.stroke()};x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=26;x.shadowOffsetY=14;fil(36,'#39445a');x.restore();fil(36,'#39445a');fil(24,'#4a5770');fil(7,'#64738f');
  rr(UX-50,y-64,100,76,14);x.fillStyle=G(UX-50,0,UX+50,0,'#8d97a8','#e3e8f0','#8d97a8');x.fill();rr(UX-34,y-56,68,10,5);x.fillStyle='rgba(20,26,38,.55)';x.fill();
  x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=30;x.shadowOffsetY=16;rr(UX-w/2,y,w,142,26);x.fillStyle='#39445a';x.fill();x.restore();rr(UX-w/2,y,w,142,26);x.fillStyle=G(UX-w/2,0,UX+w/2,0,'#323c50','#5a6882','#323c50');x.fill();x.lineWidth=2;x.strokeStyle='rgba(200,216,240,.28)';x.stroke();
  rr(UX-29,y+134,58,40,10);x.fillStyle='#39445a';x.fill();for(let i=0;i<3;i++){x.fillStyle='rgba(8,12,20,.5)';x.fillRect(UX-27,y+144+i*9,54,3)}
  const k=1-P(d,.05,.35);if(k>0)at(k,()=>{x.fillStyle=G(0,SY-4,0,SY+30,'rgba(2,5,10,.9)','rgba(2,5,10,0)');x.fillRect(UX-54,SY-4,108,36)});x.restore()}
function tranche(r){const d=sorti(r,K.a1,K.b1),u=sorti(r,K.a2,K.b2),h=FLANC.h*ME;flanc(MY,ME,{prise:0});
  const cy=SY-5;x.save();x.beginPath();x.rect(0,cy,W,H);x.clip();card(r,540,lerp(SY+349*ME-CHm,SY+14,d),CWm,CHm,{level:.42,orange:r>=K.a1-.05&&r<K.b1?1:0});x.restore();const k=1-P(d,.05,.35);if(k>0)at(k,()=>{x.fillStyle=G(0,cy,0,cy+48,'rgba(2,5,10,1)','rgba(2,5,10,.5)','rgba(2,5,10,0)');x.fillRect(540-CWm/2-.5,cy-3,CWm+1,53)});
  cable(u);eclats(540,MY+h+26,CWm/2+6,d);eclats(UX,MY+h+20,66,u)}
const ND=[6,6,2],DD=[1.5,.4,.4];
function carteD(r){if(r>=K.a1&&r<K.b1)return sursaut(XT,YT,Z,r-K.a1,()=>tuileInterrompue(XT,YT,Z,'A7S','Sony A7S III · 54,3 Go restants'));
  const t=duree(ND,DD),v=r<K.a1?3.6+r:reprise(ND,DD,3.6+K.a1)+r-K.b1;sursaut(XT,YT,Z,r-K.b1,()=>tuileCopie(XT,YT,Z,'A7S','Sony A7S III · 54,3 Go libres',reste(t-v),.62,(.3+.32*v/t)*(r<K.a1?1:out(P(r,K.b1,K.b1+.3))),fichiers(ND,DD,v)))}
function disqueD(r){const p=prog(r,K.a2,K.b2),off=r>=K.a2&&r<K.b2;sursaut(XT,YT,Z,off?r-K.a2:r-K.b2,()=>off?tuileDisque(XT,YT,Z,'Principal','T7 Shield · déconnecté',{off:1,c:ORANGE,bas:'↓ A7S'}):tuileDisque(XT,YT,Z,'Principal','T7 Shield · 1,1 To libres',{plein:.45,bas:'↓ A7S',reste:Math.ceil(70*(1-p))+' s',flux:'w'}));}
function verif(r){const l=P(r,K.lit,K.lit+.75),o=r>=K.ok,h='8F3A';[['Original',90],['Copie',570]].forEach(([n,X],i)=>{T(n,X+4,740,44,'#dfe6f2',{w:600});shot(X,770,420,236,16,3,1);if(l>0&&l<1){const y=770+236*l;x.save();rr(X,770,420,236,16);x.clip();x.fillStyle=G(0,y-90,0,y,'rgba(61,151,255,0)','rgba(61,151,255,.4)');x.fillRect(X,y-90,420,90);x.fillStyle='#9fd0ff';x.fillRect(X,y-2,420,4);x.restore()}
    [...h].forEach((c,q)=>{const fx=l*4>q+.4;if(l>q*.1)T(fx?c:'0123456789ABCDEF'[(Math.floor(r*30)*7+q*5+i*3)%16],X+90+q*62,1130,92,!fx?'#6f7d95':o?GREEN:'#c9d2e3',{f:'ui-monospace,"SF Mono",Menlo',w:600})})});
  if(o){const k=spr(r-K.ok,1.8,9);x.save();x.translate(540,1098);x.scale(k,k);x.beginPath();x.arc(0,0,42,0,7);x.fillStyle='rgba(62,224,122,.2)';x.fill();trait(GREEN,7,[[[-17,-9],[17,-9]],[[-17,9],[17,9]]]);x.restore()}}
function originaux(r){const g=P(r,K.s5+.15,K.s5+.6);card(r,300,690,370,468,{level:.42,green:g});const t=K.s4;['C0430.MP4','C0431.MP4','C0432.MP4','C0433.MP4'].forEach((f,i)=>{const e=out(P(r,t+.2+i*.1,t+.55+i*.1)),y=690+i*106;at(e,()=>{rr(540,y,440,94,16);x.fillStyle='#141c29';x.fill();x.lineWidth=2;x.strokeStyle='#2b3850';x.stroke();shot(552,y+11,128,72,8,[3,1,2,0][i],1);T(f,698,y+59,34,'#f0f3f8',{w:600})})});
  const k=spr(r-t-.75,1.6,8);if(k>0){x.save();x.translate(760,1150);x.scale(k,k);rr(-220,-36,440,72,36);x.fillStyle=mix('#1d3350','#17402a',g);x.fill();x.lineWidth=2.5;x.strokeStyle=mix('#5da8f5',GREEN,g);x.stroke();T(g>.5?'Formatable':'Lecture seule',0,13,37,'#eaf3ff',{w:600,a:'center'});x.restore()}}
const L1=['Une carte débranchée,','la copie reprend.'],O1={y:380};
return{tranche,carteD,verif,cable,eclats}})();
const M15=(()=>{
const K={pr:0,cop:0,s2:0,ej:0,sp:0,imp:.7,att:2.1,s3:0,son:0,clic:0,pose:0,s4:0,exp:.1,lien:1.25,s5:1.75,col:2.15,fp:99,fin:99},DUR=99;
const Z=4.5,XT=540-TW*Z/2,YT=690,LIEN='f.io/AbC123',DJ=n=>'DJI_'+n;
const BIN=[['FOOTAGE',0],['A7S',1],['C0430.MP4',2,0,K.imp],['C0431.MP4',2,1,K.imp+.2],['C0432.MP4',2,2,K.imp+.4],['AIR3',1,null,K.imp+.6],['DJI_0041.MP4',2,3,K.imp+.65],['DJI_0042.MP4',2,4,K.imp+.85]];
function dossierIc(X,Y,c){x.strokeStyle=c;x.lineWidth=1.3;x.lineJoin='round';x.beginPath();x.moveTo(X,Y+9);x.lineTo(X,Y+1.4);x.arcTo(X,Y,X+1.4,Y,1.4);x.lineTo(X+4.6,Y);x.lineTo(X+6,Y+1.6);x.lineTo(X+12,Y+1.6);x.arcTo(X+13.4,Y+1.6,X+13.4,Y+3,1.4);x.lineTo(X+13.4,Y+9);x.arcTo(X+13.4,Y+10.4,X+12,Y+10.4,1.4);x.lineTo(X+1.4,Y+10.4);x.arcTo(X,Y+10.4,X,Y+9,1.4);x.closePath();x.moveTo(X,Y+4);x.lineTo(X+13.4,Y+4);x.stroke()}
function oeilIc(X,Y,c){x.strokeStyle=c;x.lineWidth=1.3;x.lineCap='round';x.beginPath();x.moveTo(X,Y+5);x.quadraticCurveTo(X+7,Y-3,X+14,Y+5);x.quadraticCurveTo(X+7,Y+13,X,Y+5);x.stroke();x.beginPath();x.arc(X+7,Y+5,2,0,7);x.fillStyle=c;x.fill();x.beginPath();x.moveTo(X+2,Y-1);x.lineTo(X+12,Y+11);x.stroke()}
function tuileAssets(X,Y,z,f,d,o={}){appTile(X,Y,z,{c:ORANGE,breath:.5+.5*Math.sin(RT*3)},()=>{dirIcon(13,14.6,GRIS);pt('ASSETS',33.5,24.6,13,CLAIR,700);pt(f,12.2,39.4,11,'#919db2');
  if(o.hl>0)at(o.hl,()=>{x.font=`500 11px ${UI}`;const w=mes('→ /'+d).width;rr(8,43.2,w+8.6,14.6,4.5);x.fillStyle='rgba(61,151,255,.3)';x.fill();x.lineWidth=.8;x.strokeStyle='#7dbcff';x.stroke()});
  pt('→ /'+d,12.2,54,11,o.hl>0?mix('#919db2','#ffffff',o.hl):'#919db2',500);
  if(o.dep)return pt('Déplacement…',12.3,80.75,12,GRIS);
  const x0=20.25,y=62;rr(x0,y,150,22,7);x.fillStyle='rgba(0,0,0,.45)';x.fill();x.lineWidth=.5;x.strokeStyle='rgba(255,255,255,.14)';x.stroke();
  rr(x0+38,y+2,72,18,5);x.fillStyle=`rgba(255,255,255,${.14+.2*(o.app||0)})`;x.fill();T('Déplacer',x0+74,y+15.2,12,'#fff',{w:600,a:'center'});dossierIc(x0+12.3,y+5.8,'rgba(255,255,255,.4)');oeilIc(x0+123,y+6,'rgba(255,255,255,.4)')})}
function tuileExports(X,Y,z,f,up,d){const ok=d>=0;appTile(X,Y,z,ok?{}:{c:BLUE,active:1,glow:.67},()=>{dirIcon(13,14.6,GRIS);pt('EXPORTS',33.5,24.6,13,CLAIR,700);pt(f,12.2,40.3,11,'#919db2');
  if(!ok){bar(12,61,TW-24,3,up);x.strokeStyle=GRIS;x.lineWidth=1;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(16.8,81.2);x.lineTo(16.8,72.4);x.moveTo(13.4,75.8);x.lineTo(16.8,72.4);x.lineTo(20.2,75.8);x.stroke();pt('Frame.io · '+Math.round(up*100)+' %',25.5,81,12,CLAIR)}
  else{const q=spr(d,1.8,9),e=1-P(d,.5,1.1);at(P(d,0,.1),()=>{x.save();x.beginPath();x.font=`400 12px ${UI}`;rr(8,68,mes('Lien copié').width+28,18,5.5);x.fillStyle=`rgba(61,151,255,${.3*e})`;x.fill();x.lineWidth=.8;x.strokeStyle=`rgba(125,188,255,${e})`;x.stroke();x.restore();link(18.2,76.8,9.4,e>.5?'#cfe5ff':GRIS);pt('Lien copié',30+(1-q)*8,81,12,CLAIR)})}})}
function link(cx,cy,s,c){x.save();x.translate(cx,cy);x.rotate(-Math.PI/4);x.strokeStyle=c;x.lineWidth=s*.13;x.lineCap='round';rr(-s*.62,-s*.2,s*.72,s*.4,s*.2);x.stroke();rr(-s*.1,-s*.2,s*.72,s*.4,s*.2);x.stroke();x.restore()}
function key(X,Y,w,l,p){const d=p*12;rr(X,Y+15,w,142,28);x.fillStyle='#0b0f17';x.fill();rr(X,Y+d,w,140,28);x.fillStyle=G(0,Y,0,Y+140,p>.3?'#2f62a5':'#2b3547',p>.3?'#1f4b86':'#1d2533');x.fill();x.lineWidth=3;x.strokeStyle=p>.3?'#8cc4ff':'#46546e';x.stroke();T(l,X+w/2,Y+d+94,68,'#fff',{w:500,a:'center'})}
function chevron(cx,cy,c){x.strokeStyle=c;x.lineWidth=4;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(cx-8,cy-4);x.lineTo(cx,cy+5);x.lineTo(cx+8,cy-4);x.stroke()}
function premiere(r){const X=50,Y=640,w=980,h=884,PL='#3b3b42',G1='#a9a9b2';x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=60;x.shadowOffsetY=26;rr(X,Y,w,h,26);x.fillStyle='#141416';x.fill();x.restore();rr(X,Y,w,h,26);x.lineWidth=2;x.strokeStyle='#45454d';x.stroke();
  const pan=(a,b,c,d,on)=>{rr(a,b,c,d,12);x.fillStyle='#232327';x.fill();x.lineWidth=on?3:2;x.strokeStyle=on?'#2f8cf0':PL;x.stroke()};
  ['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{x.beginPath();x.arc(X+34+i*30,Y+30,9,0,7);x.fillStyle=c;x.fill()});
  T('Importer',X+300,Y+40,28,'#77777f',{w:500});T('Montage',X+440,Y+40,28,'#fff',{w:600});T('Exporter',X+582,Y+40,28,'#77777f',{w:500});x.fillStyle='#fff';x.fillRect(X+440,Y+52,116,3);
  [[X+12,0],[X+495,3]].forEach(([mx,sd],i)=>{pan(mx,Y+66,473,226);shot(mx+81,Y+76,311,175,4,sd,i?RT*1.4:1);x.fillStyle='#55555e';x.fillRect(mx+20,Y+270,433,3);x.beginPath();x.arc(mx+(i?160+(RT%9)*22:90),Y+271,7,0,7);x.fillStyle=i?'#4aa3ff':'#8b8b95';x.fill()});
  const px=X+12,py=Y+304,pw=956,CP=px+690;pan(px,py,pw,568,1);T('Projet : 202701_MARIAGE LEA ET TOM',px+24,py+38,28,'#fff',{w:600});x.fillStyle=PL;x.fillRect(px+2,py+54,pw-4,2);T('Nom',px+24,py+84,25,G1,{w:500});T('Proxy',CP,py+84,25,G1,{w:500});x.fillStyle=PL;x.fillRect(px+2,py+97,pw-4,2);x.fillRect(CP-24,py+56,2,510);
  rr(px+2,py+2,pw-4,564,11);x.clip();
  let j=0;BIN.forEach(([n,d,sd,ar],i)=>{const q=ar?out(P(r,ar,ar+.34)):1;at(q,()=>{x.translate((1-q)*110,0);const y=py+99+i*51,bx=px+22+d*38;if(sd==null){chevron(bx+10,y+29,G1);folder(bx+32,y+13,36,'#d8a860');T(n,bx+82,y+41,35,'#f1f1f4',{w:600});return}
    const t=ar?K.att+j++*.13:-1,k=out(P(r,t,t+.25));if(ar){rr(px+10,y+6,pw-20,46,9);x.fillStyle=`rgba(47,140,240,${.2+.14*k+.3*(1-P(r,ar+.1,ar+.6))})`;x.fill()}shot(bx+2,y+8,70,41,4,sd,1);T(n,bx+88,y+41,34,ar?'#fff':'#d2d2d9',{w:500});
    at(k,()=>{link(CP+20,y+29,26,ar?'#8cc4ff':'#8b8b95');T('Lié',CP+54,y+41,34,ar?'#cfe5ff':G1,{w:ar?600:500})})})})}
function geste(r,a,b,n,y=1370,t0=-1){const q=t0>0&&r>=t0?spr(r-t0,1.8,8):1,on=n&&(t0<0||r>=t0),v=on?n:0;at(P(r,a,a+.2)*(1-P(r,b-.2,b)),()=>{const s=lerp(1.2,1,q);x.translate(540,y);x.scale(s,s);rr(-170,-62,340,124,62);x.fillStyle=on?'#173055':'#141c29';x.fill();x.lineWidth=3;x.strokeStyle=on?'#5da8f5':'#33435e';x.stroke();x.save();x.translate(-122,-28);x.scale(.92,.92);pointeur(0,0,1.05);x.restore();T(v+' clic',-44,19,56,on?'#ffffff':'#a9b6cc',{w:700})})}
function montage(r){x.save();x.translate(540,600);x.scale(.84,.84);x.translate(-540,-640);premiere(r);x.restore()}
function coller(r){const s=r-K.s5,e=out(P(r,K.s5,K.s5+.4)),c=r>=K.col,k=c?spr(r-K.col,1.7,9):0,p=P(r,K.col-.08,K.col)*(1-P(r,K.col+.14,K.col+.28));at(P(r,K.s5,K.s5+.15)*(1-P(r,K.fp,K.fp+.22)),()=>{x.translate(0,(1-e)*70);
    rr(70,690,940,420,44);x.fillStyle='#17181d';x.fill();x.lineWidth=2;x.strokeStyle='#3a3e49';x.stroke();x.beginPath();x.arc(140,760,34,0,7);x.fillStyle=G(0,726,0,794,'#ffb38a','#d8638a');x.fill();T('LT',140,771,29,'#fff',{w:700,a:'center'});T('Léa et Tom',196,775,42,'#fff',{w:600});rr(106,826,690,92,42);x.fillStyle='#2f323b';x.fill();T('On a trop hâte de voir le film !',144,886,42,'#f1f2f6',{w:500});
    rr(106,970,868,100,50);x.fillStyle='#22242b';x.fill();x.lineWidth=2.5;x.strokeStyle=c?mix('#4a4e5b','#5da8f5',1-P(r,K.col+.5,K.col+.9)):'#4a4e5b';x.stroke();T('Votre film :',150,1035,46,'#f1f2f6',{w:500});let X=150+mes('Votre film :').width+18;if(c){const z=lerp(.8,1,k);x.save();x.translate(X,1035);x.scale(z,z);T(LIEN,0,0,46,'#7dbcff',{w:700});x.restore();x.font=`700 46px ${UI}`;X+=mes(LIEN).width+10}if((r*2.4%1)<.6){x.fillStyle=BLUE;x.fillRect(X,994,4,52)}
    key(330,1220,200,'⌘',p);key(550,1220,200,'V',p)})}
function carteT(r){if(r<K.cop+.2)at(1-P(r,K.cop,K.cop+.2),()=>{mac();macCard(r,lerp(1060,CY0,io(P(r,-.1,K.pr))),{level:.42})});
  if(r>=K.cop){const k=spr(r-K.cop,1.3,9),q=P(r,K.cop+.1,K.ej);at(P(r,K.cop,K.cop+.12),()=>{x.translate(0,(1-k)*90);
    if(r<K.ej)tuileCopie(XT,YT+40,Z,'A7S','Sony A7S III · 54,3 Go libres',reste(8*(1-q)),.62,.62*q,fichiers([4,4,2],[1.4,.35,.5],8*q));
    else sursaut(XT,YT+40,Z,r-K.ej,()=>tuileFormatable(XT,YT+40,Z,'A7S','Sony A7S III · 54,3 Go restants',.5+.5*Math.cos((r-K.ej)*3),P(r,K.ej,K.ej+.2)))})}}
function musique(r){const h=out(P(r,K.son-.25,K.son)),e=r>=K.pose;if(!e)tuileAssets(XT,YT+40,Z,'Golden_Hour_Final.wav','MUSIC',{hl:h,app:appui(r,K.clic),dep:r>=K.clic+.1});
  else{const k=spr(r-K.pose,1.7,8);at(P(r,K.pose,K.pose+.1),()=>{const s=lerp(.8,1,k);x.translate(540,930);x.scale(s,s);x.translate(-540,-930);mdir(390,700,300);T('MUSIC',540,1026,58,'#fff',{w:700,a:'center'});rr(240,1070,600,96,22);x.fillStyle='#141c29';x.fill();x.lineWidth=2;x.strokeStyle='#33435e';x.stroke();[5,11,7,14,9,12,5].forEach((v,i)=>trait('#7dbcff',5,[[[278+i*11,1118-v*1.6],[278+i*11,1118+v*1.6]]]));T('Golden_Hour_Final.wav',372,1132,40,'#f0f3f8',{w:600})})}}
function exporte(r){tuileExports(XT,YT+40,Z,'FILM_V1.mp4',io(P(r,K.exp,K.lien-.1)),r-K.lien)}
const L1=['Branchez,','la copie démarre.'],O1={y:400};
return{montage,exporte,coller,tuileExports}})();
const EC=[50,560,980,1015],IX=284,IY=7,EWX=23,EWY=33,HV=436;
function camE(r){const k=io(P(r,K.clic+.1,K.clic+.85)),z=Math.exp(lerp(Math.log(6.4),Math.log(2.1),k));return{z,x:lerp(540-(IX+6.5)*6.4,EC[0]+(EC[2]-466*2.1)/2,k),y:EC[1]}}
function fondEcran(r,c,ok){const S=EC,z=c.z;
  x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=60;x.shadowOffsetY=24;rr(S[0]-13,S[1]-13,S[2]+26,S[3]+26,36);x.fillStyle='#07080b';x.fill();x.restore();rr(S[0]-13,S[1]-13,S[2]+26,S[3]+26,36);x.lineWidth=2;x.strokeStyle='#465065';x.stroke();
  x.save();rr(...S,24);x.clip();x.fillStyle=G(0,S[1],0,S[1]+S[3],'#16366a','#2c6cae','#5aa6d8');x.fillRect(...S);[[.5,46,'#1b4a88',.6],[.64,38,'#17407a',.75],[.8,30,'#123263',.9]].forEach(([y,a,co,op],i)=>at(op,()=>{x.beginPath();x.moveTo(S[0],S[1]+S[3]);for(let q=0;q<=50;q++){const u=q/50*(2.1/z)*1.6+.3;x.lineTo(S[0]+S[2]*q/50,S[1]+S[3]*y+Math.sin(u*4.2+i*1.7)*a*z/2+Math.sin(u*9+i)*a*.5)}x.lineTo(S[0]+S[2],S[1]+S[3]);x.fillStyle=co;x.fill()}));
  const X=a=>c.x+a*z,Y=a=>c.y+a*z;x.fillStyle='rgba(10,16,30,.62)';x.fillRect(S[0],S[1],S[2],30*z);
  const p=P(r,K.clic-.05,K.clic+.1);if(p>0){rr(X(IX-7),Y(3.5),27*z,23*z,6*z);x.fillStyle=`rgba(255,255,255,${.2*p})`;x.fill()}
  pictoBarre(X(IX),Y(IY),z,ok);
  x.save();x.translate(X(0),Y(0));x.scale(z,z);x.strokeStyle=x.fillStyle='#fff';x.lineCap='round';x.lineWidth=1.8;[9,5.5].forEach(q=>{x.beginPath();x.arc(322,20,q,-Math.PI*.76,-Math.PI*.24);x.stroke()});x.beginPath();x.arc(322,19,1.8,0,7);x.fill();rr(250,9.5,22,11,3.4);x.lineWidth=1.2;x.stroke();rr(252,11.5,15,7,1.8);x.fill();x.beginPath();x.arc(229,14,4.6,0,7);x.lineWidth=1.5;x.stroke();trait('#fff',1.5,[[[232.5,17.5],[235.6,20.6]]]);T('Mar. 5 janv.  18:42',456,20.4,13.5,'#fff',{w:500,a:'right'});x.restore();x.restore()}
function tuileVide(X,Y,z){appTile(X,Y,z,{off:1},()=>{sdIcon(13.5,13,'#3a404a','#121721');x.fillStyle='#252c39';[[30,14.6,70,7.6],[12,30.6,96,5.6],[12,45,TW-24,3.6]].forEach(([a,b,c,d])=>{rr(a,b,c,d,d/2);x.fill()});[0,1,2].forEach(i=>compteur(i,null,'#3a404a','#121721'));[31,75,119].forEach(a=>{rr(a,74,12,5.6,2.8);x.fillStyle='#252c39';x.fill()})})}
function creation(r){if(r<K.plus+.08||r>=K.cre)return;x.fillStyle=G(0,0,PW*.7,HV,'#14213a','#0f1522','#0d121b','#0e1a2b');x.fillRect(1,6,342,32);
  if(r<K.oui+.12){at(P(r,K.plus+.08,K.plus+.2),()=>{T('Tri des rushs par jour ?',8,27,13,'#eef3fb',{w:700});x.save();x.translate(212-TW/2,11.4);choixT(0,'Oui','Non',0,appui(r,K.oui));x.restore()});return}
  const n=NOM.slice(0,Math.floor(NOM.length*P(r,K.nom,K.ent-.15)));T('202701_',8,27,13,'#eef3fb',{w:700});x.font=`700 13px ${UI}`;const w=mes(n).width;rr(62,13.4,Math.max(8,w+7),18.4,4);x.fillStyle='rgba(0,0,0,.4)';x.fill();x.lineWidth=.7;x.strokeStyle='rgba(255,255,255,.4)';x.stroke();T(n,65.4,27,13,'#fff',{w:700});if((r*2.4%1)<.6||r<K.ent-.15){x.fillStyle='#7dbcff';x.fillRect(66+w,15.6,1.2,14)}}
function fenProjet(r,X,Y,z){const c=r>=K.cre;fenApp(X,Y,z,HV,c?NOM:'Écluse',0,()=>{const p=P(r,K.plus-.25,K.plus-.1)*(1-P(r,K.plus+.1,K.plus+.2));if(p>0){rr(6,10,24,24,6);x.fillStyle=`rgba(255,255,255,${.14*p})`;x.fill();plusIc(18,22,'#fff')}creation(r);sectionT('DISQUES',56,1);filet(188);sectionT('APPAREILS',214);filet(344);sectionT('DOSSIERS',370,1);filet(392);
    rr(14,402,26,22,6);x.fillStyle='rgba(255,255,255,.05)';x.fill();trait('#5d6675',1.2,[[[23.5,409.5],[30.5,416.5]],[[30.5,409.5],[23.5,416.5]]]);T('0h00',PW-62,417,11.5,'#a3a8b2',{a:'right'});T('0 Go',PW-14,417,11.5,'#e6ebf4',{w:700,a:'right'});x.fillStyle='#33425e';x.fillRect(PW-54,407,1,12)});
  const q=(i,y)=>[X+TX[i]*z,Y+y*z];if(c)sursaut(...q(0,76),z,r-K.cre,()=>tuileDisque(...q(0,76),z,'Principal','T7 Shield · 1,4 To libres',{plein:.3}));else tuileFantome(...q(0,76),z,'Principal');tuileFantome(...q(1,76),z);[0,1].forEach(i=>tuileVide(...q(i,232),z))}
function ouverture(r){const c=camE(r),o=spr(r-K.clic-.05,1.1,9);fondEcran(r,c,0);x.save();rr(...EC,24);x.clip();
  if(r>K.clic)at(P(r,K.clic+.03,K.clic+.16),()=>{const e=lerp(.86,1,o),A=c.x+(IX+8)*c.z,B=c.y+30*c.z;x.translate(A,B);x.scale(e,e);x.translate(-A,-B);fenProjet(r,c.x+EWX*c.z,c.y+EWY*c.z,c.z)});
  x.restore();
  if(r>K.ici-.1&&r<K.clic+.5){const k=1+.35*Math.max(0,Math.sin((r-K.ici)*7))*(1-P(r,K.clic-.15,K.clic));at(P(r,K.ici,K.ici+.15)*(1-P(r,K.clic-.05,K.clic+.1)),()=>{rr(c.x+(IX-8.5)*c.z,c.y+2*c.z,30*c.z,26*c.z,8*c.z);x.lineWidth=5*k;x.strokeStyle='#8cc4ff';x.stroke()});vers(r,K.ici,K.clic,[760,1300],[c.x+(IX+7)*c.z,c.y+18*c.z],1.5,.2)}}
const Z2=2.2,X2=540-PW*Z2/2,Y2=600,ZC=3.55,XC=64,YC=640;
function projet(r){const k=io(P(r,K.s2-.15,K.s2+.45)),z0=2.1,X0=EC[0]+(EC[2]-466*2.1)/2+EWX*2.1,Y0=EC[1]+EWY*2.1;at(1-k,()=>fondEcran(r,camE(r),0));
  const q=io(P(r,K.s2+.1,K.plus-.05))*(1-io(P(r,K.ent-.12,K.ent+.22))),z=lerp(lerp(z0,Z2,k),ZC,q),X=lerp(lerp(X0,X2,k),XC,q),Y=lerp(lerp(Y0,Y2,k),YC,q);if(q>0)garde();fenProjet(r,X,Y,z);fondu(1330,1640,q);
  const a=spr(r-K.ent-.08,1.3,9),e=P(r,K.cre-.02,K.cre+.14);if(r>K.ent+.08&&e<1)at(P(r,K.ent+.08,K.ent+.2)*(1-e),()=>{x.save();rr(X,Y,PW*z,HV*z,13*z);x.fillStyle='rgba(4,7,13,.55)';x.fill();x.restore();const w=860,h=560,u=110,v=800,s=lerp(.92,1,a);x.translate(540,1080);x.scale(s,s);x.translate(-540,-1080);x.save();x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=70;x.shadowOffsetY=30;rr(u,v,w,h,34);x.fillStyle='#232327';x.fill();x.restore();rr(u,v,w,h,34);x.lineWidth=2;x.strokeStyle='#55555e';x.stroke();
    T('Où créer le projet',540,v+62,34,'#f0f0f4',{w:600,a:'center'});T('202701_'+NOM+' ?',540,v+106,34,'#f0f0f4',{w:600,a:'center'});x.fillStyle='#1a1a1d';rr(u+30,v+140,w-60,290,18);x.fill();[['Macintosh HD'],['T7 Shield',1],['Backup LaCie']].forEach(([n,q],i)=>{const y=v+152+i*88,on=q&&r>K.t7-.03;if(on){rr(u+42,y,w-84,82,14);x.fillStyle='#2f6fd6';x.fill()}driveIcon(u+72,y+20,58,on?'#fff':'#a9afb9');T(n,u+160,y+55,40,on?'#fff':'#e4e4ea',{w:600})});
    rr(u+w-290,v+h-108,260,78,39);x.fillStyle=mix('#2f6fd6','#5b95ef',appui(r,K.cre));x.fill();T('Créer ici',u+w-160,v+h-57,36,'#fff',{w:600,a:'center'});T('Annuler',u+w-420,v+h-57,36,'#d0d0d8',{w:500,a:'center'})});
  const pts=[[K.s2+.1,[900,1500]],[K.plus,[XC+19*ZC,YC+24*ZC]],[K.oui,[XC+190*ZC,YC+25*ZC]],[K.t7,[480,1100]],[K.cre,[820,1300]]];if(r>K.s2+.1&&r<K.cre+.4){let j=0;while(j<pts.length-1&&r>pts[j+1][0]+.12)j++;const[A,B]=[pts[j],pts[Math.min(j+1,pts.length-1)]],m=io(P(r,A[0]+(j?.15:0),B[0]-.1)),h=P(r,K.nom,K.nom+.15)*(1-P(r,K.ent,K.ent+.15));at(P(r,K.s2+.1,K.s2+.25)*(1-P(r,K.cre+.2,K.cre+.4))*(1-h),()=>pointeur(lerp(A[1][0],B[1][0],m),lerp(A[1][1],B[1][1],m),1.1*(1-.12*Math.max(...[K.plus,K.oui,K.t7,K.cre].map(t=>appui(r,t))))))}}
const ZT=4.5,XT=540-TW*ZT/2,YT=700;
function branche(r){if(r<K.tu+.1)at(P(r,K.s3,K.s3+.15)*(1-P(r,K.tu-.1,K.tu+.1)),()=>{mac();macCard(r,lerp(1400,CY0,io(P(r,K.s3+.05,K.pr))),{level:.62})});
  if(r>=K.tu&&r<K.fi)at(1-P(r,K.fi-.18,K.fi),()=>{const k=spr(r-K.tu,1.3,9),a=K.tu+.85;x.translate(0,(1-k)*90);at(P(r,K.tu,K.tu+.12),()=>{if(r<a)tuileAnalyse(XT,YT,ZT,'A7S','Sony A7S III · 54,3 Go libres',.62,100*P(r,K.tu,a));else{const n=[3,3,0],d=[2,.5,1],v=r-a,t=duree(n,d);tuileCopie(XT,YT,ZT,'A7S','Sony A7S III · 54,3 Go libres',reste(t-v),.62,(.5+.12*v/t)*out(P(v,0,.3)),fichiers(n,d,v))}})})}
function nouveaux(r){SEL='T7 Shield';CARTE=CAM;panel();head('A7S',['202701_MARIAGE…','FOOTAGE','A7S']);x.save();x.beginPath();x.rect(HP.x+SB+4,LY-2,HP.w-SB-6,HP.h-212);x.clip();for(let i=0;i<7;i++){const y=LY+i*RH;if(i%2){rr(HP.x+SB+14,y+4,HP.w-SB-28,RH-8,14);x.fillStyle='rgba(255,255,255,.035)';x.fill()}
    if(i<4)at(.42,()=>row(y,`C05${12+i}.MP4`,{file:1,right:'Déjà copié'}));else{const t=K.fi+.3+(i-4)*.4,k=out(P(r,t,t+.35));at(k,()=>{x.translate((1-k)*160,0);rr(HP.x+SB+14,y+4,HP.w-SB-28,RH-8,14);x.fillStyle='rgba(61,151,255,.24)';x.fill();row(y,`C05${12+i}.MP4`,{file:1,right:'Nouveau',rc:'#8cc4ff'})})}}x.restore()}
function copies(r){const g=r-K.s4;card(r,540,640,240,304,{level:.62});for(let i=0;i<5;i++){const u=((g*1.5+i/5)%1);at(Math.sin(Math.PI*u)*P(g,.1,.4)*(1-P(g,2.2,2.5)),()=>{x.beginPath();x.arc(540+Math.sin(i*9)*50,955+u*100,9+3*Math.sin(i*5),0,7);x.fillStyle='#62b8f0';x.fill()})}
  slab(r,540,1060,900,170,sinus(P(g,.05,1.42)),'T7 Shield','Copié',P(g,1.4,1.55));slab(r,540,1270,900,170,sinus(P(g,.35,2.35)),'Backup LaCie','Copié',P(g,2.35,2.5),1)}
const Z5=2.333,H5=664,V5=[42,590,996,970,34];
function vert(r){const g=r-K.s7,v=io(P(r,K.vide,K.vide+.8));sursaut(XT+10,590,4.4,g,()=>tuileFormatable(540-TW*2.2,590,4.4,'A7S','Sony A7S III · 54,3 Go restants',.5+.5*Math.cos(g*3),P(g,.05,.25)));at(P(g,.15,.4),()=>card(r,540,1075+(1-out(P(g,.15,.6)))*80-0,340,430,{level:lerp(.62,-.09,v),green:1}))}
const YB=-95,HB=544,BD=[60,1345,960,170];
function dossiers(r){const pos=(c,y)=>[XS+TX[c]*Z5,YB+y*Z5],XS=50;garde();
  for(let i=0;i<3;i++){const q=P(r,K.db-.2+i*.17,K.db+.3+i*.17);if(q>0&&q<1)mdir(730-50,lerp(1080,BD[1]+36,q*q*(3-2*q)),100)}
  fenApp(XS,YB,Z5,HB,NOM,0,()=>{filet(344);sectionT('DOSSIERS',370,1,P(r,K.dp-.25,K.dp-.1)*(1-P(r,K.dp+.1,K.dp+.25)));filet(500);
    rr(14,510,26,22,6);x.fillStyle='rgba(255,255,255,.05)';x.fill();trait('#5d6675',1.2,[[[23.5,517.5],[30.5,524.5]],[[30.5,517.5],[23.5,524.5]]]);T('1h12',PW-76,525,11.5,'#a3a8b2',{a:'right'});T('186 Go',PW-14,525,11.5,'#e6ebf4',{w:700,a:'right'});x.fillStyle='#33425e';x.fillRect(PW-68,515,1,12)});
  tuileFormatable(...pos(0,232),Z5,'A7S','Sony A7S III · 54,3 Go restants',.5,1);tuileFormatable(...pos(1,232),Z5,'ZVE1','Sony ZV-E1 · 38,4 Go restants',.5,1);tuileDossier(...pos(0,390),Z5,'ASSETS',"Aujourd'hui · 11:42",'13 éléments · 512 Mo',0);
  if(r>=K.ds)sursaut(...pos(1,390),Z5,r-K.ds,()=>tuileDossier(...pos(1,390),Z5,'REPERAGES',"Aujourd'hui · 09:20",'38 éléments · 1,2 Go',r<K.db+1?'r':0));
  fondu(700,600,1);
  const e=out(P(r,K.ds+.1,K.ds+.5));at(P(r,K.ds+.1,K.ds+.3),()=>{x.translate(0,(1-e)*60);slab(r,540,BD[1],BD[2],BD[3],.3+.42*io(P(r,K.db,K.db+.75)),'Backup LaCie','Sauvegardé',P(r,K.db+.78,K.db+.95),1)});
  const a=spr(r-K.dp-.06,1.3,9);at(P(r,K.dp+.06,K.dp+.18)*(1-P(r,K.ds-.03,K.ds+.12)),()=>{const z=lerp(.92,1,a);x.translate(540,960);x.scale(z,z);x.translate(-540,-960);choixDossier(120,690,840,['Choisis un dossier du projet','à sauvegarder et surveiller.'],['ASSETS','FOOTAGE','REPERAGES'],r>K.dc-.03?2:-1,'Suivre',appui(r,K.ds))});
  const p=[[K.sd,[640,1420]],[K.dp,[XS+399*Z5,YB+372*Z5]],[K.dc,[560,1055]],[K.ds,[830,1195]]];if(r<K.ds+.4){let j=0;while(j<p.length-1&&r>p[j+1][0]+.1)j++;const A=p[j],B=p[Math.min(j+1,3)],m=io(P(r,A[0]+(j?.12:0),B[0]-.08));at(P(r,K.sd,K.sd+.12)*(1-P(r,K.ds+.2,K.ds+.4)),()=>pointeur(lerp(A[1][0],B[1][0],m),lerp(A[1][1],B[1][1],m),1.1*(1-.12*Math.max(appui(r,K.dp),appui(r,K.dc),appui(r,K.ds)))))}}
function mac(a=1,dy=0){at(a,()=>{x.translate(0,dy);flanc(SLOT.y-FLANC.s,1,{prise:0,fondu:[0,260]})})}
function tuileNouveau(X,Y,z){appTile(X,Y,z,{c:ORANGE,breath:.5+.5*Math.sin(RT*3)},()=>{sdIcon(13.5,14.5,GRIS,'#1a1c22');rr(26,13,44,16,4);x.fillStyle='#0b0d12';x.fill();x.lineWidth=.5;x.strokeStyle='rgba(255,255,255,.12)';x.stroke();pt('MIC1',30.4,25,13,'#fff',700);pt('Lark Max 2',12.3,40,11,'#919db2');x.font=`400 11px ${UI}`;const w=mes('Lark Max 2').width;pt(' · ',12.3+w,40,11,'#919db2');pt('Nouveau !',21.5+w,40,11,ORANGE,500);bar(12,49.5,TW-24,4,.22);x.fillStyle='rgba(255,255,255,.32)';x.fillRect(12+(TW-24)*.875,49.5,1.5,4);
    rr(37.5,62,116,22,7);x.fillStyle='rgba(0,0,0,.45)';x.fill();x.strokeStyle='rgba(255,255,255,.14)';x.stroke();rr(39.5,64,67.5,18,5);x.fillStyle='rgba(255,255,255,.16)';x.fill();T('Ajouter',73.2,77.2,12,'#fff',{w:600,a:'center'});const c='rgba(255,255,255,.45)',a=123,b=68;x.strokeStyle=c;x.lineWidth=1.2;x.lineCap='round';x.beginPath();x.moveTo(a,b+5);x.quadraticCurveTo(a+7,b-3,a+14,b+5);x.quadraticCurveTo(a+7,b+13,a,b+5);x.stroke();x.beginPath();x.arc(a+7,b+5,2,0,7);x.fillStyle=c;x.fill();trait(c,1.2,[[[a+2,b-1],[a+12,b+11]]])})}
/* ---------- scènes des réels ---------- */
const R10=(()=>{const K={s2:3.95,lien:4.45,s3:5.65,c1:5.2,v1:8.4,s4:7,s5:9.9,lien2:10.3,c2:10.9,v2:12.45,un:12.75,fp:13.55,fin:13.65};
const Z=2.5,XA=50,XB=554,YT=680,FY=1040;
const RU=[['C0430.MP4',3],['C0431.MP4',1],['C0432.MP4',2]],DR=[['DJI_0021.MP4',0],['DJI_0022.MP4',4],['DJI_0023.MP4',5]];
function cartes(r){[[285,'Carte 1'],[795,'Carte 2']].forEach(([cx,n],i)=>{const k=1-(1-out(P(r,.05*i-.4,.4+.05*i)))*.5;card(r,cx,650+(1-k)*60,250,316,{level:.42});T(n,cx,1026,40,'#dfe6f2',{w:600,a:'center'});
    RU.forEach(([f,s],q)=>{const y=1064+q*138,e=out(P(r,.45+q*.4,.85+q*.4));at(e,()=>{const X=cx-215;rr(X,y,430,124,18);x.fillStyle='#141c29';x.fill();x.lineWidth=2;x.strokeStyle='#2b3850';x.stroke();shot(X+14,y+14,170,96,9,s,1);T(f,X+202,y+74,34,'#f0f3f8',{w:600})})})})
  RU.forEach((f,q)=>at(P(r,2.4+q*.16,2.6+q*.16),()=>{const y=1064+q*138+62;x.beginPath();x.arc(540,y,27,0,7);x.fillStyle='rgba(61,151,255,.2)';x.fill();trait('#8fc2ff',5,[[[529,y-6],[551,y-6]],[[529,y+6],[551,y+6]]])}))}
function duo(r,o){const{n,m,tl,tc,tv,ru,dossier,par}=o,u=o.un?io(P(r,o.un,o.un+.45)):0,q=P(r,tc,tv);
  const X1=lerp(XA,540-TW*Z/2,u),X2=lerp(XB,540-TW*Z/2,u),lk=spr(r-tl,1.7,8);
  if(u<1){[X1,X2].forEach((X,i)=>{const f=par[i];if(i==0){if(r<tc)tuileCarte(X,YT,Z,n,m,'Analyse…',{plein:.55});else if(q<1)tuileCopie(X,YT,Z,n,m,reste(tv-r),.55,.55*q,fichiers([f,f,0],[(tv-tc)*.84/f,(tv-tc)*.16/f,1],r-tc));else tuileFormatable(X,YT,Z,n,m,.5,P(r,tv,tv+.2))}
      else if(r<tv+.12||!o.miroir&&r<tv+.12)tuileCarte(X,YT,Z,n,m,'En attente',{plein:.55});else tuileFormatable(X,YT,Z,n,m,.5,P(r,tv+.12,tv+.32));
      if(lk>0)famille(X,YT,Z,n,i+1,clamp(lk*1.4),i?r>=tv+.12:q>=1)});
    if(r>tl&&u<=0){const g=1-P(r,tl+.5,tl+1);at(clamp(lk),()=>{x.save();x.translate(540,YT+120);x.scale(lk,lk);x.beginPath();x.arc(0,0,31,0,7);x.fillStyle='#0f1726';x.fill();x.lineWidth=4;x.strokeStyle=mix('#5d708f',BLUE,g);x.stroke();lienIc(0,0,'#cfe5ff',3.1);x.restore()})}}
  if(u>=1)sursaut(540-TW*3.4/2,YT-20,3.4,r-o.un-.45,()=>tuileFormatable(540-TW*3.4/2,YT-20,3.4,n,m,.5+.5*Math.cos((r-o.un)*3)));
  const fy=lerp(FY,FY+36,u);rr(110,fy+92,860,300,28);x.fillStyle='#121823';x.fill();x.lineWidth=2;x.strokeStyle='#2f3c55';x.stroke();mdir(140,fy,120);T(dossier,284,fy+72,52,'#f0f3f8',{w:700});
  ru.forEach(([f,s],i)=>{const t=lerp(tc+.25,tv,(i+.6)/ru.length),k=io(P(r,t-.32,t)),X=150+i*266,Y=fy+150,src=o.src?o.src[i]:0,sx=src?XB+200:XA+200;rr(X,Y,248,140,14);x.setLineDash([10,9]);x.lineWidth=2.5;x.strokeStyle='rgba(145,157,178,.35)';x.stroke();x.setLineDash([]);
    if(k>0){const w=lerp(120,248,k),h=w*.565;shot(lerp(sx,X,k),lerp(YT+100,Y,k)-Math.sin(Math.PI*k)*30,w,h,12,s,1);at(P(k,.9,1),()=>T(f,X+124,Y+186,30,'#c3ccdb',{w:500,a:'center'}))}});
  const nb=ru.filter((a,i)=>r>=lerp(tc+.25,tv,(i+.6)/ru.length)).length;T(nb+(nb>1?' rushs':' rush'),930,fy+72,38,'#8d9ab0',{w:500,a:'right'})}
return{K,cartes,duo,RU}})();
const R17=(()=>{const K={faux:.5,s2:3.85,mal:4.95,s3:6.85,ouvre:7.5,s4:9.6,clic:10.25,s5:10.9,ran:11.05,fp:12.35,fin:12.45};
const EC=[40,690,1000,700,40,'#12161e'];
function ecran(r){const[X,Y,w,h,q]=EC;x.save();x.shadowColor='rgba(0,0,0,.75)';x.shadowBlur=80;x.shadowOffsetY=36;rr(X,Y,w,h,q);x.fillStyle='#12161e';x.fill();x.restore();rr(X,Y,w,h,q);x.fillStyle=G(0,Y,0,Y+h,'#2a313d','#181d26','#11151c');x.fill();rr(X+1,Y+1,w-2,h-2,q-1);x.lineWidth=2.5;x.strokeStyle=G(X,Y,X+260,Y+h,'rgba(215,228,250,.5)','rgba(150,170,205,.12)');x.stroke();
  const a=X+26,b=Y+26,c=w-52,d=h-52;x.save();rr(a,b,c,d,16);x.clip();x.fillStyle='#07090d';x.fillRect(a,b,c,d);x.fillStyle='#161a22';x.fillRect(a,b,c,110);T('Date et heure',a+44,b+72,48,'#f2f3f6',{w:600});
  const y=b+400,k=.5+.5*Math.sin(r*5),f=P(r,K.faux-.6,K.faux-.3);x.font=`600 150px ${UI}`;const S=[['14','JOUR'],['02','MOIS'],['2027','ANNÉE']],W3=[200,200,380],gap=50;let px=540-(W3[0]+W3[1]+W3[2]+2*gap)/2;
  S.forEach(([s,l],i)=>{const m=i==1;rr(px,y-150,W3[i],200,18);x.fillStyle=m?`rgba(255,169,64,${.12+.1*k})`:'#11151c';x.fill();x.lineWidth=m?6:2;x.strokeStyle=m?ORANGE:'#2c323e';x.stroke();T(s,px+W3[i]/2,y+4,140,m?'#ffc27a':'#f2f3f6',{w:600,a:'center'});T(l,px+W3[i]/2,y-180,30,m?'#ffb454':'#7d8592',{w:600,a:'center',ls:.08});if(i<2)T('/',px+W3[i]+gap/2,y-10,90,'#4a5160',{w:400,a:'center'});px+=W3[i]+gap});
  T('10 : 24',540,y+150,72,'#b9bfca',{w:500,a:'center'});x.restore()}
function calendrier(r){const k=spr(r-K.faux,1.5,8);at(P(r,K.faux,K.faux+.12),()=>{const s=lerp(.7,1,k);x.translate(870,1400);x.rotate(.06*k);x.scale(s,s);x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=50;x.shadowOffsetY=20;rr(-130,-150,260,290,34);x.fillStyle='#f4f5f8';x.fill();x.restore();x.save();rr(-130,-150,260,290,34);x.clip();x.fillStyle='#ff5147';x.fillRect(-130,-150,260,82);T('JANV.',0,-94,46,'#fff',{w:700,a:'center',ls:.06});T('14',0,98,176,'#16181d',{w:600,a:'center'});x.restore()})}
function fenetre(f){SEL='T7 Shield';CARTE=CAM;panel();head('FOOTAGE',['T7 Shield','202701_MARIAGE','FOOTAGE']);x.save();x.beginPath();x.rect(HP.x+SB+4,LY-2,HP.w-SB-6,HP.h-212);x.clip();for(let i=1;i<9;i+=2){rr(HP.x+SB+14,LY+i*RH+4,HP.w-SB-28,RH-8,14);x.fillStyle='rgba(255,255,255,.035)';x.fill()}f();x.restore()}
const jour=(Y,n,o)=>row(Y,n,o),arbre=(r,t,J,o)=>fenetre(()=>{['20270112','20270113'].forEach((n,i)=>row(LY+i*RH,n));[[J,{ouv:1,...o}],['A7S',{ouv:1,ind:38}],['C0571.MP4',{file:1,ind:76}],['C0572.MP4',{file:1,ind:76}],['C0573.MP4',{file:1,ind:76}]].forEach(([n,p],i)=>{const s=t+i*.1,k=out(P(r,s,s+.35));at(k,()=>row(LY+(2+i)*RH+(1-k)*46,n,p))})});
const Z=4.6,XT=540-TW*Z/2,YT=600;
function question(r){tuileHorloge(XT,YT,Z,'A7S','Sony A7S III · 54,3 Go libres',['6 rushs datés du','14/02/2027, dans le futur. Les','ranger au jour du tournage ?'],'Au 14/01','Au 14/02',io(P(r,K.ouvre,K.ouvre+.35)),0,appui(r,K.clic))}
function copie(r){const n=[6,6,0],d=[1.5,.4,1],v=r-K.clic-.1,t=duree(n,d);tuileCopie(XT,YT,Z,'A7S','Sony A7S III · 54,3 Go libres',reste(t-v),.62,(.3+.32*v/t)*out(P(v,0,.3)),fichiers(n,d,v))}
return{K,ecran,calendrier,question,copie,arbre}})();
const R18=(()=>{const K={q:[.6,1.95,2.8],s2:3.6,out:5.05,mac:5.3,pr:6.15,s3:6.65,ana:6.8,zo:9.15,ok:11.55,s4:12.5,ext:12.75,s5:14.05,ext2:15.35,fp:17.15,fin:17.25};
const CA=[330,760,CW,CH,30,'#0e1420'],Q=[['Copiée ?',300,850,-.06],['En entier ?',800,1010,.05],['Formatable ?',320,1210,-.04]];
const Z=2.333,X0=50,Y0=700,HF=366,px=(c,y)=>[X0+TX[c]*Z,Y0+y*Z];
function app(r){fenApp(X0,Y0,Z,HF,'MARIAGE LEA ET TOM',0,()=>{sectionT('DISQUES',56,1);filet(188);sectionT('APPAREILS',214)});tuileDisqueOff(...px(0,76),Z,'Principal','T7 Shield');tuileDisqueOff(...px(1,76),Z,'Backup','LaCie');tuileDebranchee(...px(1,234),Z,'AIR3','DJI Air 3 · 12/01');
}
function regard(r){const k=io(P(r,K.zo,K.zo+.75)),p=px(0,234),X=lerp(p[0],XT,k),Y=lerp(p[1],YT,k),z=lerp(Z,ZG,k),e=z/Z;at(1-P(k,.04,.42),()=>{x.translate(X,Y);x.scale(e,e);x.translate(-p[0],-p[1]);app(r)});
  if(r<K.ok)tuileAnalyse(X,Y,z,'A7S','Sony A7S III · 54,3 Go libres',.62,100*sinus(P(r,K.ana,K.ok)));else sursaut(X,Y,z,r-K.ok,()=>tuileFormatable(X,Y,z,'A7S','Sony A7S III · 54,3 Go restants',.5+.5*Math.cos((r-K.ok)*3),P(r,K.ok,K.ok+.2)))}
const ZG=4.6,XT=540-TW*ZG/2,YT=600;
function dejaLa(r){const e=io(P(r,K.ext,K.ext+.35)),n=[['- Principal (14/01)',GRIS],['- Backup (14/01)',GRIS],[' ',GRIS],['142 vidéos · 418,6 Go',GRIS],['Vu le 14/01 à 23:52',GRIS]];
  appTile(XT,YT,ZG,{c:GREEN,off:1,breath:.5+.5*Math.cos((r-K.ok)*3),h:96+106*e},()=>{etendue(n,e);sdIcon(13.5,14.5,'#545a5f','#131b22');pt('A7S',30.4,25,13,'rgba(255,255,255,.33)',700);pt('Sony A7S III · 54,3 Go restants',12.3,40,11,'rgba(255,255,255,.26)');x.beginPath();x.arc(18.6,76.5,5,0,7);x.lineWidth=.95;x.strokeStyle=GREEN;x.stroke();tick(18.6,76.4,2.5,GREEN,1);pt('Formatable · Éjectée',29.6,80.75,12,GREEN)})}
return{K,regard,dejaLa}})();
const R11=(()=>{const K={add:[1.05,5.25,6.3],s3:3,ok:[4.75,7.4,7.95],s4:4.95,s5:7.05,fp:8.35,fin:8.45};
const TOUR=1.05,lance=(r,i)=>{const t=Math.floor(r/TOUR+1e-6)*TOUR;return t>=K.add[i]-.02&&t<K.ok[i]};
const Z=2.333,X0=50,Y0=640,HF=400,N=[['Backup LaCie','3,6 To'],['SSD Samsung','1,4 To'],['Disque Studio','7,2 To']];
function fenetreApp(r){const nb=K.add.filter(t=>r>=t+.1).length,rang=1+(nb>1?io(P(r,K.add[1]+.1,K.add[1]+.4)):0),dy=(rang-1)*106;
  const act=Math.max(...K.add.map(t=>P(r,t-.3,t-.15)*(1-P(r,t+.12,t+.3))));
  fenApp(X0,Y0,Z,HF,'MARIAGE LEA ET TOM',0,()=>{sectionT('DISQUES',56,1,act);filet(188+dy);sectionT('APPAREILS',214+dy)});
  x.save();rr(X0,Y0,PW*Z,HF*Z,13*Z);x.clip();const px=(c,l)=>[X0+TX[c]*Z,Y0+(76+106*l)*Z];
  const enc=K.add.map((t,i)=>r>=t+.1&&r<K.ok[i]?i+1:0).filter(Boolean);
  tuileDisque(...px(0,0),Z,'Principal','T7 Shield · 640 Go libres',{plein:.68,bas:enc.length?'↑ '+(nb>1?'Backup '+enc.join(', '):'Backup'):'',flux:K.add.some((t,i)=>lance(r,i))?'r':0});
  if(!nb)tuileFantome(...px(1,0),Z);
  for(let i=0;i<nb;i++){const t=K.add[i]+.1,q=P(r,t+.15,K.ok[i]),p=px((i+1)%2,(i+1)>>1),k=spr(r-t,1.6,9);at(P(r,t,t+.12),()=>{const cx=p[0]+TW*Z/2,cy=p[1]+48*Z,e=lerp(.86,1,k);x.translate(cx,cy);x.scale(e,e);x.translate(-cx,-cy);
      const mn=Math.ceil([46,38,41][i]*(1-q));tuileDisque(...p,Z,nb>1?'Backup '+(i+1):'Backup',`${N[i][0]} · ${N[i][1]} libres`,{plein:lerp(.04,[.24,.42,.2][i],io(q)),bas:'↓ Principal',roue:q,reste:q<1?mn+' min':'',fini:q>=1?P(r,K.ok[i],K.ok[i]+.2):0,flux:lance(r,i)?'w':0})})}
  [['A7S','Sony A7S III · 11:20'],['ZVE1','Sony ZV-E1 · 11:52'],['AIR3','DJI Air 3 · 12:06'],['MIC1','Hollyland · 12:10']].forEach(([n,m],i)=>tuileDebranchee(X0+TX[i%2]*Z,Y0+(232+dy+106*(i>>1))*Z,Z,n,m));x.restore();
  const B=[X0+398*Z,Y0+58*Z];if(r<K.add[0]+.7)vers(r,.05,K.add[0],[760,1500],B,1,.2);
  if(r>K.add[1]-.6){const k=io(P(r,K.add[1]-.6,K.add[1]-.1));at(P(r,K.add[1]-.6,K.add[1]-.45)*(1-P(r,K.add[2]+.3,K.add[2]+.5)),()=>pointeur(lerp(860,B[0],k),lerp(1450,B[1],k),1-.12*Math.max(...K.add.map(t=>appui(r,t)))))}}
return{K,fenetreApp}})();
const R13=(()=>{const K={ej:.8,off:1.15,s2:2.2,s3:3.5,mo:4.05,on:4.55,s4:5.1,tout:6.55,fp:8,fin:8.1};
const Z=2.333,X0=50,Y0=650,HF=332,LG=[['T7 Shield · Principal',0,1,70],['Backup LaCie · Backup',0,1,110],['A7S','Sony A7S III',0,196],['ZVE1','Sony ZV-E1',0,236]];
function fenetreEj(r,hl=1){const at0=r>=K.tout;
  fenApp(X0,Y0,Z,HF,'MARIAGE LEA ET TOM','e',()=>{sectionT('DISQUES',56);filet(164);sectionT('APPAREILS',182);filet(288);
    const h=Math.max(P(r,K.ej-.35,K.ej-.15)*(1-P(r,K.s2,K.s2+.2)),P(r,K.s3,K.s3+.25)*(1-P(r,K.s4-.2,K.s4)));if(h>0){rr(6,194,408,42,8);x.fillStyle=`rgba(61,151,255,${.13*h})`;x.fill();x.lineWidth=1;x.strokeStyle=`rgba(93,168,245,${.55*h})`;x.stroke()}
    LG.forEach(([n,m,d,y],i)=>{let s='Connecté',k=1,a='e';if(i==2){if(r>=K.ej&&r<K.off){s='Éjection…'}else if(r>=K.off&&r<K.on){s='Branché, non monté';k=1-P(r,K.off,K.off+.2);a=r>=K.mo+.05?'r':'m'}}
      const t=K.tout+.15+i*.13;if(r>=t){if(!d)return at(1-P(r,t,t+.3),()=>ligneEj(y,d,n,m,'Éjection…',1,'e'));s='Déconnecté';k=1-P(r,t,t+.2);a=0}
      ligneEj(y,d,n,m,s,k,a,i==2?P(r,K.mo-.35,K.mo-.15):0)});
    const b=P(r,K.tout-.35,K.tout-.15)*(1-P(r,K.tout+.5,K.tout+.7));if(b>0){rr(229,296,26,26,6);x.fillStyle=`rgba(61,151,255,${.4*b})`;x.fill()}
    monterIc(178,309,'#c3c8d1');ejectIc(210,309,'#c3c8d1');eclairIc(242,309,mix('#c3c8d1','#ffffff',b))});
  const b=P(r,K.tout-.35,K.tout-.15)*(1-P(r,K.tout+.5,K.tout+.7));at(b,()=>{const X=X0+242*Z,Y=Y0+HF*Z+14;rr(X-135,Y,270,70,16);x.fillStyle='#232830';x.fill();x.lineWidth=2;x.strokeStyle='#4a5260';x.stroke();T('Tout éjecter',X,Y+48,38,'#fff',{w:600,a:'center'})})}
const pX=a=>X0+a*Z,pY=a=>Y0+a*Z;
return{K,fenetreEj,pX,pY}})();
const R03=(()=>{const K={encore:1.08,hook:2.2,mac:2.25,cest:3.2,n:[3.25,3.55,3.85],fm:4.75,ecluse:5,meme:5.8,f:5.7,regle:6.9,cinq:7.3,fe:8.8,fin:9};
const EC=[40,730,1000,740,40,'#12161e'];let gr=5;const al=()=>(gr=(gr*1103515245+12345)&0x7fffffff)/0x7fffffff;
const BOK=[];for(let L=0;L<3;L++)for(let i=0;i<8+L*2;i++){const n=8+L*2,u=(i+.5)/n;BOK.push([u,.2+.17*L+.5*(.16+.05*L)*Math.sin(Math.PI*((u*2+L*.37)%1)),[30,46,68][L]*(.85+.3*al()),al(),L])}
function soiree(r){const[X,Y,w,h,q]=EC;
  x.save();x.shadowColor='rgba(0,0,0,.75)';x.shadowBlur=80;x.shadowOffsetY=36;rr(X,Y,w,h,q);x.fillStyle='#12161e';x.fill();x.restore();
  rr(X,Y,w,h,q);x.fillStyle=G(0,Y,0,Y+h,'#2a313d','#181d26','#11151c');x.fill();rr(X+1,Y+1,w-2,h-2,q-1);x.lineWidth=2.5;x.strokeStyle=G(X,Y,X+260,Y+h,'rgba(215,228,250,.5)','rgba(150,170,205,.12)');x.stroke();
  const a=X+26,b=Y+26,c=w-52,d=h-52;x.save();rr(a,b,c,d,16);x.clip();x.fillStyle=G(0,b,0,b+d,'#0f1430','#241a38','#3a2131');x.fillRect(a,b,c,d);x.globalCompositeOperation='screen';
  for(const[u,v,R,k,L]of BOK){const cx=a+c*u+Math.sin(r*.7+k*6)*9-r*(4+L*5),cy=b+d*v+Math.cos(r*.6+k*9)*7,A=(.95-.24*L)*(.8+.2*Math.sin(r*2.2+k*20)),g=x.createRadialGradient(cx,cy,0,cx,cy,R);const co=`255,${160+55*k|0},${60+50*k|0}`;g.addColorStop(0,`rgba(${co},${A*.75})`);g.addColorStop(.86,`rgba(${co},${A})`);g.addColorStop(1,`rgba(${co},0)`);x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,7);x.fill()}
  x.globalCompositeOperation='source-over';x.fillStyle=G(0,b+d*.55,0,b+d,'rgba(12,8,18,0)','rgba(12,8,18,.7)');x.fillRect(a,b,c,d);x.restore();
  x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=5;x.lineCap='square';const m=46,z=54;[[a+m,b+m,1,1],[a+c-m,b+m,-1,1],[a+m,b+d-m,1,-1],[a+c-m,b+d-m,-1,-1]].forEach(([e,f,i,j])=>{x.beginPath();x.moveTo(e+z*i,f);x.lineTo(e,f);x.lineTo(e,f+z*j);x.stroke()});x.lineCap='butt';
  if(((r%1)+1)%1<.6){x.beginPath();x.arc(540-70,b+78,16,0,7);x.fillStyle='#ff3b30';x.fill()}T('REC',540-38,b+96,50,'#fff',{w:700})}
const HIER=[['C0512','Hier à 23:41'],['C0513','Hier à 23:58']],AUJ=[['C0514',"Aujourd'hui à 00:47"],['C0515',"Aujourd'hui à 00:58"],['C0516',"Aujourd'hui à 01:00"]],OR='#ffb454';
function fenetre(sel,nom,chemin,f){SEL=sel;panel();head(nom,chemin);x.save();x.beginPath();x.rect(HP.x+SB+4,LY-2,HP.w-SB-6,HP.h-212);x.clip();f();x.restore()}
const raie=i=>{rr(HP.x+SB+14,LY+i*RH+4,HP.w-SB-28,RH-8,14);x.fillStyle='rgba(255,255,255,.035)';x.fill()};
function rangement(r){fenetre('T7 Shield','FOOTAGE',['T7 Shield','202611_MARIAGE','FOOTAGE'],()=>{for(let i=1;i<7;i+=2)raie(i);const b=out(P(r,K.meme+.55,K.meme+.85));
  at(b,()=>{rr(HP.x+SB+14,LY+4,HP.w-SB-28,RH-8,14);x.fillStyle='rgba(61,151,255,.26)';x.fill();x.lineWidth=3;x.strokeStyle=BLUE;x.stroke()});
  row(LY,'20261114',{ouv:1});row(LY+RH,'A7S',{ouv:1,ind:38});
  [...HIER,...AUJ].forEach(([n,d],i)=>{const t=K.f+i*.17,k=out(P(r,t,t+.35));at(k,()=>row(LY+(2+i)*RH+(1-k)*46,n+'.MP4',{file:1,ind:76,right:d,rs:24,rc:i>1?'#8cc4ff':0}))})})}
const RZ=900/353;
function reglage(r,Y){const hl=out(P(r,K.cinq,K.cinq+.25));x.save();x.translate(90,Y);x.scale(RZ,RZ);rr(0,0,353,58,10);x.fillStyle=G(0,0,0,58,'#161d28','#131924');x.fill();rr(.5,.5,352,57,9.5);x.lineWidth=1;x.strokeStyle='#303c52';x.stroke();
  pt('Le jour change à',12,26,13,CLAIR);pt('Un rush tourné avant compte pour la veille',12,41,11,GRIS);
  [['05 h',253,48],['00',305,39]].forEach(([l,a,q],i)=>{rr(a,19,q,20,5);x.fillStyle='rgba(255,255,255,.08)';x.fill();if(!i)at(hl,()=>{x.fillStyle='rgba(61,151,255,.3)';x.fill();x.lineWidth=1.2;x.strokeStyle=BLUE;x.stroke()});pt(l,a+7,33.3,12,!i&&hl>.5?'#fff':'rgba(255,255,255,.8)');x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=1;x.lineCap=x.lineJoin='round';const c=a+q-8;x.beginPath();x.moveTo(c-2,27.6);x.lineTo(c,25.6);x.lineTo(c+2,27.6);x.moveTo(c-2,30.6);x.lineTo(c,32.6);x.lineTo(c+2,30.6);x.stroke()});x.restore()}
return{K,soiree,rangement,reglage}})();
const R16=(()=>{const K={s2:5.6,lit:5.9,s3:8.45,prop:10.2,s4:12.6,cre:13.2,ign:14.05,s5:14.6,ran:14.75,fp:15.9,fin:16};
const DIT={A:.3,X:1.5,V:2.85};
const COL={A:'#6db3ff',X:'#ffb454',V:'#b79bff'},NOM={A:'Drone',X:'360',V:'FPV'};
const F=[['DJI_0041.MP4','A','16/01'],['VID_2027…00_012.insv','X','09/01'],['DJI_0007.MP4','V','03/01'],['DJI_0042.MP4','A','16/01'],['VID_2027…00_013.insv','X','09/01'],['DJI_0043.MP4','A','16/01'],['DJI_0008.MP4','V','03/01']];
function fenetre(sel,nom,chemin,f){SEL=sel;CARTE='SD_Card';panel();head(nom,chemin);x.save();x.beginPath();x.rect(HP.x+SB+4,LY-2,HP.w-SB-6,HP.h-212);x.clip();f();x.restore()}
const raie=i=>{rr(HP.x+SB+14,LY+i*RH+4,HP.w-SB-28,RH-8,14);x.fillStyle='rgba(255,255,255,.035)';x.fill()};
function carteSD(r){fenetre('SD_Card','DCIM',['SD_Card','DCIM'],()=>{for(let i=1;i<9;i+=2)raie(i);F.forEach(([n,a,d],i)=>{const t=K.lit+i*.2,k=r>=t?spr(r-t,1.8,9):0,y=LY+i*RH,on=P(r,t,t+.12);
  {const d=DIT[a],m=P(r,d,d+.2)*(1-P(r,d+.95,d+1.35));if(m>0)at(m*.3,()=>{x.fillStyle=COL[a];rr(HP.x+SB+14,y+4,HP.w-SB-28,RH-8,14);x.fill()})}
  if(on){at(on*.13,()=>{x.fillStyle=COL[a];rr(HP.x+SB+14,y+4,HP.w-SB-28,RH-8,14);x.fill()})}row(y,n,{file:1,right:on?'':d});
  if(on)at(on,()=>{const R=HP.x+HP.w-34;x.font=`700 30px ${UI}`;const w=mes(NOM[a]).width+36,c=y+RH/2,s=lerp(.7,1,k);x.save();x.translate(R-w/2,c);x.scale(s,s);rr(-w/2,-25,w,50,25);x.fillStyle='#17181c';x.fill();x.lineWidth=2.5;x.strokeStyle=COL[a];x.stroke();T(NOM[a],0,10.5,30,COL[a],{w:700,a:'center'});x.restore()})})});
  const p=P(r,K.lit-.1,K.lit+1.35);if(p>0&&p<1)at(Math.min(1,8*p,8*(1-p)),()=>{const y=lerp(LY,LY+7*RH,p);x.fillStyle=G(0,y-90,0,y,'rgba(61,151,255,0)','rgba(61,151,255,.28)');x.fillRect(HP.x+SB+4,Math.max(LY,y-90),HP.w-SB-6,Math.min(90,y-LY));x.fillStyle='#7dbcff';x.fillRect(HP.x+SB+4,y-2,HP.w-SB-6,4)})}
const Z=2.333,X0=50,Y0=700,HF=366,px=(c,y)=>[X0+TX[c]*Z,Y0+y*Z];
const ZG=4,XG=540-TW*ZG/2,Y1=690,Y2=1110;
function choisir(r){const c=r>=K.cre+.1,k=c?spr(r-K.cre-.1,1.6,9):1,g=P(r,K.ign+.1,K.ign+.4);
  if(!c)tuileProposee(XG,Y1,ZG,'AVATA2','6 éléments · 8,2 Go ← AIR3',0,appui(r,K.cre));else{const e=lerp(.94,1,k);x.save();x.translate(540,Y1+48*ZG);x.scale(e,e);x.translate(-540,-Y1-48*ZG);tuileDossier(XG,Y1,ZG,'AVATA2','DJI Avata 2 ← AIR3',Math.max(2,Math.floor(6*P(r,K.cre+.2,K.s5)))+' éléments · '+(8.2*Math.max(.3,P(r,K.cre+.2,K.s5))).toFixed(1).replace('.',',')+' Go',1);x.restore()}
  at(1-g,()=>{x.translate(0,60*inn(g));tuileProposee(XG,Y2,ZG,'X4','9 éléments · 21,6 Go ← AIR3',io(P(r,K.ign-.4,K.ign-.15)),appui(r,K.ign))})}
function rangement(r){SEL='T7 Shield';fenetre('T7 Shield','FOOTAGE',['T7 Shield','202701_MONTAGNE','FOOTAGE'],()=>{for(let i=1;i<9;i+=2)raie(i);[['AIR3',0],['DJI_0041.MP4',1,'16/01'],['DJI_0042.MP4',1,'16/01'],['DJI_0043.MP4',1,'16/01'],['AVATA2',0],['DJI_0007.MP4',1,'03/01'],['DJI_0008.MP4',1,'03/01']].forEach(([n,f,d],i)=>{const t=K.ran+i*.09,k=out(P(r,t,t+.35));at(k,()=>row(LY+i*RH+(1-k)*46,n,f?{file:1,ind:38,right:d}:{ouv:1}))})})}
return{K,carteSD,choisir,rangement,XG,ZG,Y1,Y2}})();
/* ---------- les scènes du site ---------- */
/* centre une scène, prévue pour une image haute, dans un carré de 1080 */
const C=(cy,f)=>{x.save();x.translate(0,540-cy);f();x.restore()};
/* le logo : la carte se remplit, puis les deux disques se détachent */
function logo(s){const w=400,u=w/LW,X=540-w/2,Y=286,a=out(P(s,0,.5)),m=64*(1-sinus(P(s,.05,1.25))),v=36.5+m,z=lerp(.94,1,a);
  at(P(s,0,.2),()=>{x.translate(540,Y+49*u+(1-a)*50);x.scale(z,z);x.translate(-540,-Y-49*u);carteEntiere(X,Y,w,m,36*(1-out(P(s,.08,1.9))),P(56-v,0,13),P(76-v,0,13))})}
/* la fenêtre du projet, en entier ; les tuiles hors de la famille choisie s'effacent */
const FA=[['A7S','b'],['ZVE1','v'],['AIR3','b'],['MIC1','o'],['FPV','g'],['MIC2','g'],['ACTION','g'],['X4','g']],FEN={v:null,k:{g:1,b:1,o:1,v:1,d:1}},FH=664;
const placeTuile=i=>[TX[i%2],232+106*(i>>1)];
/* zones de survol jointives, jusqu'aux bords de la fenêtre : d'une tuile à l'autre, on ne passe jamais par le vide */
const tuileSous=(X,Y)=>X<0||X>PW||Y<222||Y>FH?null:FA[2*clamp(Math.floor((Y-227)/106),0,3)+(X>PW/2?1:0)][1];
function fenetreProjet(r){const a=(k,f)=>at(.16+.84*FEN.k[k],f);
  x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=34;x.shadowOffsetY=16;rr(0,0,PW,FH,13);x.fillStyle='#0e131d';x.fill();x.restore();
  fenApp(0,0,1,FH,NOM,0,()=>{sectionT('DISQUES',56,1);filet(188);sectionT('APPAREILS',214)},0);
  a('d',()=>tuileDisque(TX[0],76,1,'Principal','T7 Shield · 1,1 To libres',{plein:.45,bas:'↓ A7S · ↑ Backup',flux:'w',reste:'2 min'}));
  a('d',()=>tuileDisque(TX[1],76,1,'Backup','Backup LaCie · 2,9 To libres',{plein:.3,bas:'↓ Principal',flux:'w',roue:.3+.04*r,reste:'6 min'}));
  const t=(i,f)=>a(FA[i][1],()=>f(...placeTuile(i),1));
  t(0,(X,Y,z)=>tuileCopie(X,Y,z,'A7S','Sony A7S III · 54,3 Go libres','2 min',.7,.28+.42*(9+r)/130,fichiers([9,9,4],[12,2,1],9+r)));
  t(1,(X,Y,z)=>tuileFormatable(X,Y,z,'ZVE1','Sony ZV-E1 · 38,4 Go restants',.5+.5*Math.cos(r*2),1));
  t(2,(X,Y,z)=>tuileAnalyse(X,Y,z,'AIR3','DJI Air 3 · 21,8 Go libres',.81,Math.min(99,30+11*r)));
  t(3,(X,Y,z)=>tuileNouveau(X,Y,z));
  [['FPV','DJI Avata 2 · 11:20'],['MIC2','Hollyland · 15:38'],['ACTION','DJI Osmo Action 4 · hier'],['X4','Insta360 X4 · hier']].forEach(([n,m],i)=>t(4+i,(X,Y,z)=>tuileDebranchee(X,Y,z,n,m)))}
/* ---------- la carte qu'on peut retirer (haut de page) ---------- */
/* la carte est éjectée à l'instant où la tuile passe au vert, avec un léger rebond */
/* dy : distance à la fente ; cible : où la carte va seule ; auto : elle va se brancher ; sortie : ressortie après le vert ; g : vert de la carte */
const SORTIE=74,DEHORS=246,HN=[4,4,2],HD=[1.2,.35,.4],CP=duree(HN,HD),ANA=.6,HE={e:'dehors',t:0,p:0,dy:DEHORS,v:0,cible:DEHORS,tenue:0,s:0,auto:0,sortie:0,g:0};
const HY=896,HM=.62,HS=HY+FLANC.s*HM,HW=CW*HM,HH=CH*HM,HC=HS+349*HM-HH,HX=540-TW*1.6;
function heroAvance(dt){const h=HE;h.t+=dt;h.s+=dt;
  if(!h.tenue){const k=h.cible==0?170:120,c=(h.e=='vert'?1.5:2)*Math.sqrt(k);h.v+=(-k*(h.dy-h.cible)-c*h.v)*dt;h.dy+=h.v*dt;if(Math.abs(h.dy-h.cible)<.3&&Math.abs(h.v)<2){h.dy=h.cible;h.v=0}}
  const dedans=h.dy<SORTIE;h.g+=((h.e=='vert'?1:0)-h.g)*Math.min(1,dt*16);
  if(h.e=='dehors'){if(h.auto&&h.t>.9&&!dedans){h.auto=0;h.cible=0}if(dedans&&(h.tenue||h.cible==0))heroEtat('analyse')}
  else if(h.e=='coupe'){if(dedans)heroEtat('analyse')}
  else if(h.e=='vert'){if(!dedans)h.sortie=1;else if(h.sortie){h.sortie=0;heroEtat('analyse')}else if(!h.tenue)h.cible=DEHORS}
  else if(!dedans){const c=h.e=='copie';if(c)h.p=reprise(HN,HD,h.p*CP)/CP;heroEtat(h.p>=1?'vert':c||h.p>0?'coupe':'dehors')}
  else if(h.e=='analyse'){if(h.t>ANA)heroEtat(h.p<1?'copie':'vert')}
  else{h.p=Math.min(1,h.p+dt/CP);if(h.p>=1)heroEtat('vert')}}
function heroEtat(e){HE.e=e;HE.t=0;heroBouton()}
/* retour au début : la carte bleue, hors du Mac, puis elle se branche */
function heroRejoue(){if(!heroPlan)return;Object.assign(HE,{p:0,cible:DEHORS,auto:1,sortie:0});heroEtat('dehors');if(CALME.matches||pause){Object.assign(HE,{dy:DEHORS,v:0,g:0});heroPlan.sale=true;if(CALME.matches)return reveille()}reveille(heroPlan)}
function hero(){const h=HE,t=h.t,r=h.s,cy=HS-5,ed='54,3 Go libres',or=h.e=='coupe'?1:0,gr=h.g;
  /* le Mac : il s'efface vers le texte ; la prise HDMI et l'écran n'apparaissent que s'ils tiennent en entier */
  const he=FLANC.h*HM;flanc(HY,HM,{fin:CADRE[1]>1430?540+FLANC.fin*HM:4000,prise:CADRE[1]>1100,fondu:[CADRE[0],CADRE[0]+230]});
  /* la carte : cachée par la fente tant qu'elle est engagée */
  x.save();x.beginPath();x.rect(-400,cy,3000,1400);x.clip();RT=r;card(r,540,HC+h.dy,HW,HH,{level:.5,orange:or,green:gr});x.restore();
  /* l'ombre de la fente déborde un peu au-dessus de la découpe : sinon un liseré clair reste au bord */
  const om=1-P(h.dy,20,90);if(om>0)at(om,()=>{x.fillStyle=G(0,cy,0,cy+48,'rgba(2,5,10,1)','rgba(2,5,10,.5)','rgba(2,5,10,0)');x.fillRect(540-HW/2-.5,cy-3,HW+1,53)});
  if(or&&t<.7)M12.eclats(540,HY+he+26,HW/2+6,(1-P(t,.35,.7))*P(t,0,.08));
  /* la tuile de l'app, au-dessus */
  const Y=552,z=3.2;BAL={r,t0:0,c:1};
  if(h.e=='dehors')tuileDebranchee(HX,Y,z,'A7S','Sony A7S III · hier');
  else sursaut(HX,Y,z,h.e=='copie'?9:t,()=>{
    if(h.e=='analyse')tuileAnalyse(HX,Y,z,'A7S','Sony A7S III · '+ed,.62,100*P(t,0,ANA));
    if(h.e=='copie')tuileCopie(HX,Y,z,'A7S','Sony A7S III · '+ed,reste(CP*(1-h.p)),.62,(.3+.32*h.p)*(CALME.matches?1:out(P(t,0,.3))),fichiers(HN,HD,h.p*CP));
    if(h.e=='coupe')tuileInterrompue(HX,Y,z,'A7S','Sony A7S III · 54,3 Go restants');
    if(h.e=='vert')tuileFormatable(HX,Y,z,'A7S','Sony A7S III · 54,3 Go restants',.5+.5*Math.cos(t*2),P(t,.05,.25))})}
/* nom : { d : durée, f(r) : dessin, v : cadre [x, y, l, h] (1080 × 1080 par défaut) } */
const PLANS={
 projet:{d:8,f:r=>{r+=K.ici;C(1080,()=>r<K.s2-.15?ouverture(r):projet(r));fonduX(850,1070,io(P(r,K.s2+.1,K.plus-.05))*(1-io(P(r,K.ent-.12,K.ent+.22))))}},
 nouveau:{d:3.7,f:r=>{r+=K.tu;BAL={r,t0:K.tu+.85,c:1};if(r<K.fi)C(916,()=>branche(r));C(1064,()=>scene(r,K.fi,99,()=>nouveaux(r)))}},
 copies:{d:5.3,f:r=>{r+=K.s4;C(1040,()=>scene(r,K.s4,K.ver-.2,()=>copies(r)));C(950,()=>scene(r,K.ver,99,()=>M12.verif(r-K.ver)))}},
 vert:{d:2.1,f:r=>C(1047,()=>vert(K.s7+Math.min(r,1.78)))},
 fenetre:{d:6,v:[-34,-26,PW+68,FH+66],f:fenetreProjet},
 apercu:{d:0,v:[-24,-20,PW+48,452],f:()=>{fenetreProjet(3);fondu(300,425,1)}},
 premiere:{d:3.5,v:[92,574,896,806],f:r=>M15.montage(r)},
 telechargements:{d:4.9,v:[20,600,1040,900],f:g=>{TELE=0;if(g<M06K.proj+.25)at(1-P(g,M06K.proj,M06K.proj+.22),()=>M06.ecran(g));scene(g,M06K.proj,99,()=>M06.projet(g));M06.vol(g,M06K.clic+.12,M06K.pose+.05-M06K.clic-.12,'a',[561,1070],[HP.x+SB+63+76,LY+2.5*RH],3,1);TELE=0}},
 dossiers:{d:3.75,v:[20,640,1040,900],f:r=>{r+=K.sd;BAL={r,t0:K.s5,c:1};dossiers(r)}},
 lien:{d:3.3,v:[20,600,1040,900],f:h=>{const e=M15K.s5-.15;if(h<e+.2)x.save(),x.translate(0,60),at(1-P(h,e,e+.2),()=>M15.exporte(h)),x.restore();if(h>=M15K.s5)x.save(),x.translate(0,20),M15.coller(h),x.restore()}},
 coupe:{d:3.4,f:r=>C(948,()=>{BAL={r,t0:0,c:1};M12.tranche(r);M12.carteD(r);fonduX(960,1078,1);x.save();x.translate(1080,0);x.scale(-1,1);fonduX(960,1078,1);x.restore()})},
 trois:{d:6.9,f:r=>{const k=R16.K;if(r<2.7)C(1064,()=>at(1-P(r,2.45,2.65),()=>R16.carteSD(r+5.6)));
   if(r>=2.6&&r<4.95){const q=r-2.6+k.s4;BAL={r:q,t0:0,c:1};C(1092,()=>{scene(q,k.s4,k.s5-.2,()=>R16.choisir(q));const a=[R16.XG+66*R16.ZG,R16.Y1+76*R16.ZG],b=[R16.XG+128*R16.ZG,R16.Y2+76*R16.ZG],m=io(P(q,k.ign-.75,k.ign-.15)),j=io(P(q,k.s4+.2,k.cre-.1));at(P(q,k.s4+.2,k.s4+.35)*(1-P(q,k.ign+.3,k.ign+.5)),()=>pointeur(lerp(lerp(900,a[0],j),b[0],m),lerp(lerp(1500,a[1],j),b[1],m),1.1-.13*Math.max(appui(q,k.cre),appui(q,k.ign))))})}
   if(r>=4.8){const q=r-4.8+k.s5;C(1064,()=>scene(q,k.s5,99,()=>R16.rangement(q)))}CARTE=CAM}},
 deux:{d:8,f:r=>{const k=R10.K;if(r<2.75)C(1056,()=>at(1-P(r,2.5,2.7),()=>R10.cartes(r+.6)));if(r>=2.75){const q=r-2.75+k.s2;BAL={r:q,t0:k.c1,c:.98};C(1056,()=>scene(q,k.s2,99,()=>R10.duo(q,{n:'A7S',m:'Sony A7S III',tl:k.lien,tc:k.c1,tv:k.v1,ru:R10.RU,dossier:'A7S',par:[3,3],miroir:1})))}}},
 minuit:{d:5.6,f:r=>{const k=R03.K;if(r<1.9)C(1100,()=>at(1-P(r,1.6,1.85),()=>R03.soiree(r)));if(r>=1.8){const q=r-1.8+k.ecluse;C(1082,()=>{scene(q,k.ecluse,99,()=>{x.translate(0,-76);R03.rangement(q)});scene(q,k.regle,99,()=>R03.reglage(q,1416))})}}},
 horloge:{d:7.4,f:r=>{const k=R17.K;if(r<1.95)C(1090,()=>at(1-P(r,1.7,1.9),()=>{R17.ecran(r);R17.calendrier(r)}));
   if(r>=1.9&&r<5.95){const q=r-1.9+k.s3;BAL={r:q,t0:k.clic+.1,c:.9};C(1065,()=>{if(q<k.clic+.12)scene(q,k.s3,k.s5,()=>R17.question(q));else if(q<k.s5+.05)at(1-P(q,k.s5-.2,k.s5),()=>R17.copie(q));if(q>=k.s4&&q<k.s5)vers(q,k.s4+.05,k.clic,[900,1640],[540-TW*2.3+62*4.6,600+168*4.6],1.15,.15)})}
   if(r>=5.95){const q=r-5.95+k.s5;C(1064,()=>scene(q,k.s5,99,()=>R17.arbre(q,k.ran,'20270114',{})))}}},
 sans:{d:7,f:r=>{const k=R18.K,q=r+k.s3;C(1080,()=>{if(q<k.s4)scene(q,k.s3,99,()=>R18.regard(q));else R18.dejaLa(q)})}},
 ajout:{d:8.3,f:r=>{BAL={r,t0:0,c:1.05};C(1106,()=>R11.fenetreApp(r))}},
 retour:{d:4.4,f:r=>{const k=R13.K,q=r<1.9?r:r-1.9+k.s3;C(1037,()=>{R13.fenetreEj(q);if(q<k.s2)vers(q,-.1,k.ej,[720,1560],[R13.pX(399),R13.pY(219)],1,.4);else if(q<k.s4)vers(q,k.s3+.1,k.mo,[720,1560],[R13.pX(399),R13.pY(219)],1,.4)})}},
 logo:{d:2.7,v:[280,256,520,560],f:logo},
 hero:{hero:1,y:468,h:1010,x0:-66,f:hero}
};
/* ---------- moteur ---------- */
const tous=[];/* titre au-dessus de l'illustration (même seuil que la feuille de style) : la scène se centre sur la carte et sa tuile */
const SEUL=matchMedia('(max-width:899px)');
let CADRE=[0,0],pause=false,tourne=0,avant=0,heroPlan=null;
const proto=CanvasRenderingContext2D.prototype,acces=n=>Object.getOwnPropertyDescriptor(proto,n);
/* les ombres ne suivent pas l'échelle du dessin : on la leur donne */
function toile(c){const g=c.getContext('2d');for(const n of['shadowBlur','shadowOffsetY']){const d=acces(n);Object.defineProperty(g,n,{get(){return d.get.call(this)},set(v){d.set.call(this,v*SE)}})}return g}
class Plan{
  constructor(el){this.el=el;this.c=document.createElement('canvas');this.c.setAttribute('aria-hidden','true');el.append(this.c);this.g=toile(this.c);this.t=0;this.vu=this.joue=this.sale=false;this.met(el.dataset.scene);tous.push(this);
    new ResizeObserver(()=>{this.sale=true;reveille()}).observe(el);
    new IntersectionObserver(e=>{this.vu=e[e.length-1].isIntersecting;if(this.vu){if(!this.fait)this.lance();reveille()}},{threshold:el.dataset.seuil?+el.dataset.seuil:.45}).observe(el)}
  /* une animation ne se joue qu'une fois : chaque scène garde son avancement jusqu'au rechargement de la page */
  met(n){this.lu=this.lu||{};if(this.n)this.lu[this.n]=this.t;this.n=n;this.p=PLANS[n];this.t=this.lu[n]||0;this.fait=false;this.joue=false;this.sale=true}
  lance(){if(this.p.hero){this.fait=true;this.joue=true;if(CALME.matches){Object.assign(HE,{p:.45,dy:0,cible:0});heroEtat('copie');this.joue=false;this.sale=true}else if(HE.e=='dehors'){HE.auto=1;HE.t=0}return reveille()}
    const fixe=CALME.matches||pause;this.fait=true;if(fixe)this.t=this.p.d;this.joue=this.t<this.p.d;this.sale=true;reveille()}
  dessine(){const r=Math.min(2,devicePixelRatio||1),w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!h)return;const a=Math.round(w*r),b=Math.round(h*r);if(this.c.width!=a||this.c.height!=b){this.c.width=a;this.c.height=b}
    const p=this.p,lu=Math.max(960,p.h*a/b),v=p.hero?[SEUL.matches?540-lu/2:p.x0+122*clamp((lu-1040)/140)+90*clamp((lu-1190)/50),p.y-(lu*b/a-p.h)*.4,lu,lu*b/a]:p.v||[0,0,1080,1080],s=Math.min(a/v[2],b/v[3]);x=this.g;SE=s;BAL=null;this.ech=s/r;this.x0=v[0];this.y0=v[1];CADRE=[v[0],v[0]+v[2]];if(p.hero){const m=Math.round((w-v[2]*s/r)/2+(540-v[0])*s/r);if(m!=this.m)this.el.parentNode.style.setProperty('--carte',(this.m=m)+'px')}
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,a,b);x.setTransform(s,0,0,s,(a-v[2]*s)/2-v[0]*s,(b-v[3]*s)/2-v[1]*s);x.globalAlpha=1;RT=this.t;p.f(Math.min(this.t,p.d??1e9));this.sale=false}
}
function tour(n){const dt=Math.min(.05,(n-avant)/1000||0);avant=n;let encore=false;
  for(const p of tous){if(!p.vu&&!p.sale)continue;
    if(p.vu&&p.joue&&!pause){if(p.p.hero){heroAvance(dt);if(HE.e=='vert'&&HE.t>4&&HE.sortie&&!HE.tenue&&HE.dy==HE.cible)p.joue=false}else{const fin=p.p.d+(p.rab||0);p.t+=dt;if(p.t>=fin){p.t=fin;p.joue=false}if(p.suivi)p.suivi(p.t/fin)}p.sale=true}
    if(p.n=='fenetre'){let m=0;for(const k in FEN.k){const c=!FEN.v||FEN.v==k?1:0,d=c-FEN.k[k];if(Math.abs(d)>.004){FEN.k[k]+=d*Math.min(1,dt*11);m=1}else FEN.k[k]=c}if(m)p.sale=true;encore=encore||m}
    if(p.sale&&(p.vu||p.fait||p.p.d===0||p.p.hero))p.dessine();else if(p.sale&&p.el.clientWidth)p.dessine();
    encore=encore||p.vu&&p.joue&&!pause}
  tourne=encore?requestAnimationFrame(tour):0}
function reveille(p){if(p)p.joue=true;if(!tourne){avant=performance.now();tourne=requestAnimationFrame(tour)}}
/* ---------- page ---------- */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
function heroBouton(){const h=$('.haut');if(h)h.dataset.etat=HE.e}
function heroGeste(){if(!heroPlan)return;if(HE.e=='vert')return heroRejoue();const sec=CALME.matches,dehors=HE.e=='coupe'||HE.e=='dehors';HE.auto=0;HE.cible=dehors?0:DEHORS;
  if(sec||pause){if(sec&&!HE.p)HE.p=.45;HE.dy=HE.cible;HE.v=0;heroEtat(dehors?'copie':HE.p>0?'coupe':'dehors');HE.t=9;heroPlan.sale=true;return reveille()}reveille(heroPlan)}
function demarre(){
  $$('[data-scene]').forEach(e=>{const p=new Plan(e);if(p.p.hero)heroPlan=p});
  if(heroPlan){$('#rejouer').addEventListener('click',heroRejoue);heroBouton()}
  /* la carte se tire à la souris ; au doigt, un appui suffit (le glissement reste au défilement) */
  if(heroPlan){const c=heroPlan.c,pos=e=>{const b=c.getBoundingClientRect(),s=heroPlan.ech;return[(e.clientX-b.left)/s+heroPlan.x0,(e.clientY-b.top)/s+heroPlan.y0]},sur=([X,Y])=>Math.abs(X-540)<HW/2+10&&Y>HS&&Y<HC+HE.dy+HH+10;let y0,d0,bouge;
    c.addEventListener('pointermove',e=>{const p=pos(e);if(HE.tenue){const d=d0+p[1]-y0;bouge=bouge||Math.abs(d-d0)>4;HE.dy=d<0?d*.12:d>330?330+(d-330)*.25:d;HE.v=0;reveille(heroPlan)}else c.style.cursor=sur(p)&&e.pointerType=='mouse'?'grab':''});
    c.addEventListener('pointerdown',e=>{const p=pos(e);if(!sur(p))return;if(e.pointerType!='mouse')return;e.preventDefault();HE.auto=0;HE.tenue=1;y0=p[1];d0=HE.dy;bouge=false;c.setPointerCapture(e.pointerId);c.style.cursor='grabbing'});
    const lache=()=>{if(!HE.tenue)return;HE.tenue=0;c.style.cursor='grab';if(!bouge)return heroGeste();HE.cible=HE.dy<SORTIE?0:DEHORS;reveille(heroPlan)};c.addEventListener('pointerup',lache);c.addEventListener('pointercancel',lache);
    c.addEventListener('click',e=>{if(e.pointerType&&e.pointerType!='mouse'&&sur(pos(e)))heroGeste()})}
  /* le fil : une scène fixe à droite, qui change avec l'étape lue */
  /* debut : la scène reprend du début, même déjà vue */
  const plateau=(sel,nom,debut)=>{const el=$(sel);if(!el)return;const p=tous.find(q=>q.el==el);if(!p)return;if(p.n==nom){clearTimeout(p.o);el.classList.remove('change');if(debut){p.t=0;p.fait=false;if(p.vu)p.lance()}return}el.classList.add('change');clearTimeout(p.o);p.o=setTimeout(()=>{p.met(nom);if(debut)p.t=0;el.dataset.scene=nom;el.classList.remove('change');if(p.vu)p.lance();else reveille()},CALME.matches?0:170)};
  const et=$$('.etape');if(et.length){const io2=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){et.forEach(q=>q.classList.toggle('lue',q==e.target));plateau('#plateau-fil',e.target.dataset.plan)}}),{rootMargin:'-48% 0px -48% 0px'});et.forEach(e=>io2.observe(e))}
  /* les cas : un seul ouvert à la fois */
  /* le parcours : une ligne pointillée à gauche, un gros point par étape ; elle se remplit en descendant, un clic mène à l'étape */
  const fil=$('.fil');if(fil&&et.length){const r=document.createElement('div');r.className='parcours';r.innerHTML='<div><i></i><i class="plein"></i></div>';const voie=r.firstChild,plein=voie.lastChild;
    const pts=et.map((e,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',$('h2',e).textContent.trim());b.style.top=i/(et.length-1)*100+'%';b.addEventListener('click',()=>{const y=ys()[i];window.ecluseCrans?ecluseCrans.va(y):scrollTo(0,y)});voie.append(b);return b});fil.append(r);
    const ys=()=>et.map(e=>{const q=e.getBoundingClientRect();return Math.round(q.top+scrollY+q.height/2-(68+innerHeight)/2)});
    const suit=()=>{if(!r.offsetWidth)return;const y=ys(),n=et.length-1;let k=0;for(let i=0;i<n;i++)k+=Math.min(1,Math.max(0,(scrollY-y[i])/(y[i+1]-y[i])));const ici=Math.round(k);plein.style.clipPath='inset(0 0 '+(100-k/n*100)+'% 0)';pts.forEach((b,i)=>{b.classList.toggle('passe',k>i-.02);b.classList.toggle('ici',i==ici);i==ici?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')})};
    addEventListener('scroll',suit,{passive:true});addEventListener('resize',suit);suit()}
  /* « Gagnez du temps » : les trois scènes se lisent l'une après l'autre, en boucle ; un clic lance celle qu'on veut.
     Écran étroit : une seule à la fois, barre en trois segments ; toucher l'animation passe à la suivante. */
  const suite=$('.trois[data-lire]');if(suite&&!CALME.matches){const arts=$$('article',suite),ps=arts.map(q=>tous.find(p=>q.contains(p.el)));let ici=-1,attend;suite.classList.add('boucle');
    const jauges=arts.map(q=>{const b=document.createElement('button');b.type='button';b.className='jauge';b.setAttribute('aria-label',suite.dataset.lire+' : '+$('h3',q).textContent.trim());b.innerHTML='<i></i>';$('[data-scene]',q).after(b);return b.firstChild});
    const lit=i=>{clearTimeout(attend);const neuf=ici>=0;if(ici>=0)ps[ici].joue=false;ici=i;arts.forEach((q,k)=>{q.classList.toggle('lit',k==i);jauges[k].style.transform='scaleX(0)'});const p=ps[i],part=()=>{p.t=0;p.sale=true;p.el.classList.remove('change');reveille(p)};if(neuf){p.el.classList.add('change');attend=setTimeout(part,180)}else part()};
    ps.forEach((p,i)=>{p.fait=true;p.t=p.p.d;p.sale=true;p.rab=.9;p.suivi=k=>{jauges[i].style.transform='scaleX('+k+')';if(k>=1)lit((i+1)%ps.length)}});
    arts.forEach((q,i)=>q.addEventListener('click',e=>{if(i!=ici){if(!String(getSelection()))lit(i)}else if(SEUL.matches&&e.target.closest('[data-scene]'))lit((i+1)%ps.length)}));
    lit(0)}
  const cas=$$('.cas > li');cas.forEach(li=>{const b=$('button',li);b.addEventListener('click',()=>{const o=b.getAttribute('aria-expanded')=='true',seul=matchMedia('(min-width:900px)').matches;if(o&&seul)return plateau('#plateau-cas',li.dataset.plan,1);cas.forEach(q=>{const v=q==li&&!o;q.classList.toggle('ouvert',v);$('button',q).setAttribute('aria-expanded',v)});if(!o){plateau('#plateau-cas',li.dataset.plan,1);/* téléphone : la scène est dans la section */const m=tous.find(q=>li.contains(q.el));if(m){m.t=0;m.fait=m.joue=false;m.sale=true;if(m.vu)m.lance()}}})});
  /* les questions : la réponse se déplie et se replie en douceur ; un clic en route repart de là où elle en est */
  $$('.questions details,.recit').forEach(d=>{const q=$('summary',d),c=d.lastElementChild;let a,b;q.addEventListener('click',e=>{if(CALME.matches||!d.animate)return;e.preventDefault();
    const haut=()=>d.getBoundingClientRect().height,h0=haut(),o0=d.open?+getComputedStyle(c).opacity:0,ouvre=!d.open||d.classList.contains('ferme');if(a){a.cancel();b.cancel()}
    d.open=true;d.classList.toggle('ferme',!ouvre);d.style.overflow='hidden';const h1=haut()-(ouvre?0:c.getBoundingClientRect().height),t={duration:ouvre?380:280,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'};
    a=d.animate({height:[h0+'px',h1+'px']},t);b=c.animate({opacity:[o0,ouvre?1:0],transform:ouvre?['translateY(-8px)','none']:['none','translateY(-8px)']},t);
    a.onfinish=()=>{if(!ouvre){d.open=false;d.classList.remove('ferme')}a.cancel();b.cancel();a=null;d.style.overflow=''}})});
  /* la fenêtre : couleurs et tuiles se répondent */
  const leg=$$('.couleurs button'),choisit=v=>{if(FEN.v==v)return;FEN.v=v;leg.forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==v));reveille()};let fixe=null;
  leg.forEach(b=>{b.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse')choisit(b.dataset.c)});b.addEventListener('pointerleave',e=>{if(e.pointerType=='mouse')choisit(fixe)});b.addEventListener('click',()=>{fixe=fixe==b.dataset.c?null:b.dataset.c;choisit(fixe)})});
  const fp=tous.find(p=>p.n=='fenetre');if(fp){fp.c.addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;const b=fp.c.getBoundingClientRect(),v=fp.p.v,X=(e.clientX-b.left)/fp.ech+v[0],Y=(e.clientY-b.top)/fp.ech+v[1];choisit(tuileSous(X,Y)??fixe)});fp.c.addEventListener('pointerleave',()=>choisit(fixe))}
  /* lien vers l'inscription : le champ est prêt à écrire */
  $$('a[href="#prevenir"]').forEach(a=>a.addEventListener('click',()=>setTimeout(()=>{const i=$('#prevenir input[type=email]');if(i&&matchMedia('(pointer:fine)').matches)i.focus({preventScroll:true})},700)));
  /* d'où vient l'inscrit : ?s=ig, tt, yt ou dm dans le lien, sans cookie ; suit le changement de langue, part dans le champ SOURCE de Brevo */
  const s=new URLSearchParams(location.search).get('s'),source={__proto__:null,ig:'Instagram',tt:'TikTok',yt:'YouTube',dm:'Message privé'}[s];
  if(source)$$('.langue,.anglais').forEach(a=>a.href+=(a.search?'&':'?')+'s='+s);
  /* inscription (Brevo) */
  $$('form.inscription').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();const msg=f.parentNode.querySelector('.retour'),b=$('button',f),mail=f.EMAIL.value.trim(),dit=(s,c)=>{msg.textContent=s;msg.dataset.ton=c||''},T9=f.dataset;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)){dit(T9.invalide,'non');f.EMAIL.setAttribute('aria-invalid','true');return f.EMAIL.focus()}f.EMAIL.removeAttribute('aria-invalid');b.disabled=true;dit(T9.envoi);
    /* Brevo répond { success, errors } : une inscription refusée n'est plus annoncée comme réussie. Si la réponse devient illisible, on envoie sans la lire. */
    const corps=new URLSearchParams(new FormData(f));let refus='';if(source)corps.set('SOURCE',source);
    try{const r=await fetch(f.action,{method:'POST',body:corps}),j=await r.json().catch(()=>({}));if(!r.ok||j.success===false)refus=j.errors&&j.errors.EMAIL?'invalide':'echec'}
    catch(err){try{await fetch(f.action,{method:'POST',mode:'no-cors',body:corps})}catch(err){refus='echec'}}
    if(refus)dit(T9[refus],'non');else{f.reset();dit(T9.merci,'fin')}if(refus=='invalide')f.EMAIL.setAttribute('aria-invalid','true');b.disabled=false}))}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',demarre);else demarre();
window.ecluseScenes={PLANS,tous,HE,reveille,image(n,t){const p=tous.find(q=>q.n==n);if(!p)return;p.t=t;p.fait=true;p.joue=false;p.dessine()}};
})();
