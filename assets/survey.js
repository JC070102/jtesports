(()=>{
'use strict';
const root=document.getElementById('survey'); if(!root) return;
const $=id=>document.getElementById(id), still=matchMedia('(prefers-reduced-motion: reduce)');
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const ROLES=[['top','Top'],['jungle','Jungle'],['mid','Mid'],['bottom','Bot'],['support','Support']];
const roleName=Object.fromEntries(ROLES);
const BINS=['0–5','5–10','10–15','15–20','20–25','25–30','30–35','35+'];
const R=.105, MAX=3, SPOTS={Dragon:[.665,.68],Baron:[.335,.32],Mid:[.5,.5],'Top lane':[.1,.22],'Bot lane':[.78,.9]};
let seed=5; const rnd=()=>(seed=seed*48271%2147483647)/2147483647;

/* ---------- terrain ---------- */
function wob(c,p,amp){c.beginPath();p.forEach((q,i)=>{if(!i){c.moveTo(q[0],q[1]);return}const o=p[i-1];
 for(let k=1;k<=14;k++){const f=k/14,j=k<14?amp:0;c.lineTo(o[0]+(q[0]-o[0])*f+(rnd()-.5)*j,o[1]+(q[1]-o[1])*f+(rnd()-.5)*j)}})}
function segd(x,y,a,b,c,d){const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));return Math.hypot(x-a-u*t,y-b-v*t)}
const lanes=[[.09,.91,.09,.16],[.09,.16,.17,.09],[.17,.09,.91,.09],[.09,.91,.84,.91],[.84,.91,.91,.84],[.91,.84,.91,.09],[.09,.91,.91,.09]];
const river=[[.05,.07],[.19,.16],[.27,.3],[.4,.38],[.5,.5],[.6,.61],[.73,.7],[.82,.84],[.96,.94]];
const riverD=(x,y)=>Math.min(...river.slice(1).map((q,i)=>segd(x,y,...river[i],...q)));
function terrain(s){const cv=document.createElement('canvas');cv.width=cv.height=s;const c=cv.getContext('2d');seed=5;
 c.fillStyle='#e6e8d9';c.fillRect(0,0,s,s);
 for(let i=0;i<5200;i++){const x=rnd(),y=rnd();if(Math.min(...lanes.map(l=>segd(x,y,...l)))<.042||riverD(x,y)<.052||Math.hypot(x-.09,y-.91)<.15||Math.hypot(x-.91,y-.09)<.15)continue;
  if(Math.sin(x*31)+Math.sin(y*27)+Math.sin((x+y)*17)<-.4)continue;
  c.fillStyle=['rgba(122,143,96,.34)','rgba(96,122,84,.28)','rgba(150,163,112,.34)'][i%3];
  c.beginPath();c.arc(x*s,y*s,s*(.005+rnd()*.008),0,7);c.fill()}
 c.lineCap=c.lineJoin='round';
 const rv=river.map(p=>[p[0]*s,p[1]*s]);
 [[.092,'rgba(111,157,152,.35)'],[.064,'rgba(111,157,152,.55)']].forEach(([w,col])=>{c.lineWidth=w*s;c.strokeStyle=col;wob(c,rv,s*.012);c.stroke()});
 c.lineWidth=1;c.strokeStyle='rgba(30,70,68,.45)';[-.014,0,.014].forEach(o=>{wob(c,rv.map(p=>[p[0]+o*s,p[1]-o*s]),s*.006);c.stroke()});
 lanes.forEach(l=>{const p=[[l[0]*s,l[1]*s],[l[2]*s,l[3]*s]];c.lineWidth=s*.04;c.strokeStyle='#d9d2b8';wob(c,p,s*.006);c.stroke();
  c.lineWidth=1;c.strokeStyle='rgba(23,37,31,.45)';const dx=p[1][0]-p[0][0],dy=p[1][1]-p[0][1],n=Math.hypot(dx,dy);
  [-1,1].forEach(k=>{wob(c,p.map(q=>[q[0]-dy/n*s*.021*k,q[1]+dx/n*s*.021*k]),s*.005);c.stroke()})});
 c.lineWidth=1.5;c.strokeStyle='#17251f';[[.09,.91],[.91,.09]].forEach(([x,y])=>[.085,.072].forEach(r=>{c.beginPath();c.arc(x*s,y*s,r*s,0,7);c.stroke()}));
 c.fillStyle='#17251f';[[.09,.3],[.09,.55],[.3,.09],[.55,.09],[.45,.91],[.7,.91],[.91,.45],[.91,.7],[.28,.72],[.39,.61],[.61,.39],[.72,.28]].forEach(([x,y])=>{c.save();c.translate(x*s,y*s);c.rotate(.785);c.fillRect(-s*.006,-s*.006,s*.012,s*.012);c.restore()});
 [[.335,.32,'Baron',.085,-.035],[.665,.68,'Dragon',-.085,.055]].forEach(([x,y,n,ox,oy])=>{for(let a=0;a<6.28;a+=.22){c.beginPath();c.moveTo((x+Math.cos(a)*.035)*s,(y+Math.sin(a)*.035)*s);c.lineTo((x+Math.cos(a)*.047)*s,(y+Math.sin(a)*.047)*s);c.stroke()}
  c.font=`italic ${s*.028}px Alegreya,serif`;c.textAlign='center';c.fillText(n,(x+ox)*s,(y+oy)*s)});
 return cv}

/* ---------- the warded map ---------- */
const map=$('sv-map'),ctx=map.getContext('2d');
let S=0,base,dark,data=null,bin=-1,timer=0,drag=-1;
let wards=[SPOTS.Dragon.slice()];
/* counts[label][5-minute bin][cell]; cell 0 is bottom left */
function cells(label){const n=data.grid,g=new Float32Array(n*n);
 data.counts[label].forEach((c,b)=>{if(bin<0||bin===b)for(let i=0;i<n*n;i++)g[(n-1-(i/n|0))*n+i%n]+=c[i]});return g}
const centre=i=>[(i%data.grid+.5)/data.grid,((i/data.grid|0)+.5)/data.grid];
const inside=(i,w)=>{const [x,y]=centre(i);return Math.hypot(x-w[0],y-w[1])<R};
function fogged(s,src){const cv=document.createElement('canvas');cv.width=cv.height=s;const c=cv.getContext('2d');c.drawImage(src,0,0);
 c.fillStyle='rgba(18,31,30,.78)';c.fillRect(0,0,s,s);return cv}
function draw(){if(!S)return;ctx.clearRect(0,0,S,S);ctx.drawImage(dark,0,0);
 const g=data?cells('all'):null,n=data&&data.grid;
 if(g){let max=0;for(const v of g)if(v>max)max=v;
  g.forEach((v,i)=>{if(!v)return;const [x,y]=centre(i),r=S/n*1.25,a=Math.min(.85,Math.sqrt(v/max));
   const gr=ctx.createRadialGradient(x*S,y*S,0,x*S,y*S,r);gr.addColorStop(0,`rgba(232,110,70,${a*.75})`);gr.addColorStop(1,'rgba(232,110,70,0)');
   ctx.fillStyle=gr;ctx.fillRect(x*S-r,y*S-r,2*r,2*r)})}
 wards.forEach((w,k)=>{ctx.save();ctx.beginPath();ctx.arc(w[0]*S,w[1]*S,R*S,0,7);ctx.clip();ctx.drawImage(base,0,0);
  if(g){seed=17;const per=bin<0?20:3,a=S*.0045;ctx.strokeStyle='#8f2b14';ctx.lineWidth=Math.max(1.2,S/700);ctx.beginPath();
   g.forEach((v,i)=>{const [x,y]=centre(i);for(let m=0;m<Math.round(v/per);m++){const px=(x+(rnd()-.5)/n)*S,py=(y+(rnd()-.5)/n)*S;
    ctx.moveTo(px-a,py-a);ctx.lineTo(px+a,py+a);ctx.moveTo(px+a,py-a);ctx.lineTo(px-a,py+a)}});ctx.stroke()}
  ctx.restore();
  ctx.strokeStyle='#e9ebde';ctx.lineWidth=S/300;ctx.beginPath();ctx.arc(w[0]*S,w[1]*S,R*S,0,7);ctx.stroke();
  ctx.fillStyle='#e9ebde';ctx.beginPath();ctx.arc(w[0]*S,w[1]*S,S*.022,0,7);ctx.fill();
  ctx.fillStyle='#17251f';ctx.font=`800 ${S*.026}px Alegreya,serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(k+1,w[0]*S,w[1]*S+S*.002)})}
function area([x,y]){if(Math.hypot(x-.335,y-.32)<.1)return'Baron area';if(Math.hypot(x-.665,y-.68)<.1)return'Dragon area';
 if(Math.hypot(x-.09,y-.91)<.18)return'Own base';if(Math.hypot(x-.91,y-.09)<.18)return'Enemy base';
 if(segd(x,y,.09,.91,.91,.09)<.07)return'Mid lane';if(x<.18||y<.18)return'Top lane';if(x>.82||y>.82)return'Bottom lane';
 if(riverD(x,y)<.07)return'River';return x+y<1?'Own half jungle':'Enemy half jungle'}
const num=v=>Math.round(v).toLocaleString('en-US');
function sight(w){const n=data.grid,all=cells('all');let mine=0,tot=0;all.forEach((v,i)=>{tot+=v;if(inside(i,w))mine+=v});
 const flip=i=>(n-1-(i/n|0))*n+i%n;
 const time=data.counts.all.map((c,b)=>{let s=0;c.forEach((v,i)=>{if(v&&inside(flip(i),w))s+=v});return s/data.game_minutes_at_risk[b]});
 const roles=ROLES.map(([k,t])=>{let s=0;data.counts_by_role[k].all.forEach(c=>c.forEach((v,i)=>{if(v&&inside(flip(i),w))s+=v}));return[t,s]});
 return{mine,tot,time,roles}}
function readouts(){const host=$('sv-wards');host.textContent='';if(!data)return;
 wards.forEach((w,k)=>{const s=sight(w),card=el('article',null,'sv-ward'),top=s.roles.slice().sort((a,b)=>b[1]-a[1])[0],peak=s.time.indexOf(Math.max(...s.time));
  const head=el('header');head.append(el('b',k+1),el('h3',area(w)));
  const x=el('button','Remove');x.type='button';x.setAttribute('aria-label','Remove ward '+(k+1));x.onclick=()=>{wards.splice(k,1);refresh()};head.appendChild(x);
  const big=el('p',null,'sv-big');big.append(el('strong',num(s.mine)),el('span',` deaths in sight, ${s.tot?(100*s.mine/s.tot).toFixed(1):0}% of ${bin<0?'the season':'minutes '+BINS[bin]}`));
  const sp=el('div',null,'sv-spark'),mx=Math.max(...s.time)||1;sp.setAttribute('role','img');sp.setAttribute('aria-label','Deaths here by game minute, highest at minutes '+BINS[peak]);
  s.time.forEach((v,b)=>{const i=el('i');i.style.height=Math.max(3,100*v/mx)+'%';if(b===bin)i.className='on';sp.appendChild(i)});
  card.append(head,big,sp,el('p',s.mine?`Busiest at minutes ${BINS[peak]}. Most often a ${top[0].toLowerCase()} player dies here.`:'No deaths recorded here.','sv-lab'));host.appendChild(card)});
 if(wards.length<MAX)host.appendChild(el('p',`Click the map to place a ward. ${MAX-wards.length} left.`,'sv-lab sv-hint'))}
function refresh(){draw();readouts();$('sv-scale').textContent=`Each cross under a ward marks about ${bin<0?20:3} deaths.`}

/* ---------- placing wards ---------- */
const at=e=>{const r=map.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
map.addEventListener('pointerdown',e=>{const p=at(e);drag=wards.findIndex(w=>Math.hypot(w[0]-p[0],w[1]-p[1])<R*.6);
 if(drag<0){if(wards.length===MAX)wards.shift();wards.push(p);drag=wards.length-1}map.setPointerCapture(e.pointerId);refresh()});
map.addEventListener('pointermove',e=>{if(drag<0)return;wards[drag]=at(e);refresh()});
['pointerup','pointercancel'].forEach(t=>map.addEventListener(t,()=>drag=-1));
Object.entries(SPOTS).forEach(([n,p])=>{const b=el('button',n);b.type='button';b.onclick=()=>{if(wards.length===MAX)wards.shift();wards.push(p.slice());refresh()};$('sv-spots').appendChild(b)});

/* ---------- the game clock ---------- */
function clock(){const host=$('sv-clock');host.textContent='';
 const rate=data.counts.all.map((c,b)=>c.reduce((a,v)=>a+v,0)/data.game_minutes_at_risk[b]),mx=Math.max(...rate);
 const play=el('button',timer?'Pause':'Play the game','sv-play');play.type='button';play.onclick=()=>timer?stop():start();
 const all=el('button','Whole game','sv-all');all.type='button';all.setAttribute('aria-pressed',bin<0);all.onclick=()=>{stop();set(-1)};
 host.append(play,all);
 rate.forEach((v,b)=>{const k=el('button',null,'sv-min');k.type='button';k.setAttribute('aria-pressed',bin===b);k.setAttribute('aria-label',`Minutes ${BINS[b]}, ${v.toFixed(2)} deaths per game minute`);
  const i=el('i');i.style.height=(100*v/mx)+'%';const w=el('span');w.appendChild(i);k.append(w,el('em',BINS[b]));k.onclick=()=>{stop();set(b)};host.appendChild(k)})}
function set(b){bin=b;clock();refresh()}
function start(){timer=setInterval(()=>{if(bin>=BINS.length-1){stop();return}set(bin+1)},still.matches?1800:1100);set(0)}
function stop(){clearInterval(timer);timer=0;if(data)clock()}

/* ---------- league figures ---------- */
function bars(host,rows,fmt){const max=Math.max(...rows.map(r=>r[1]));rows.forEach(([t,v])=>{const r=el('div',null,'sv-bar'),b=el('i');b.style.width=(100*v/max)+'%';if(v===max)b.className='hot';
 const w=el('span');w.appendChild(b);r.append(el('span',t),w,el('span',fmt(v)));host.appendChild(r)})}
function findings(F){
 bars($('sv-roles'),ROLES.map(([k,t])=>[t,F.role.find(r=>r.role===k&&r.label==='all').value[0]]),v=>v.toFixed(2));
 bars($('sv-phases'),[['Before 14:00','before_14'],['14:00 to 25:00','14_to_25'],['After 25:00','after_25']].map(([t,k])=>[t,F.phase.find(r=>r.phase===k&&r.label==='all').value[0]]),v=>v.toFixed(2));
 const v=F.vsRandom.find(r=>r.enemy_takes==='any'||!r.enemy_takes).value[0];
 $('sv-follow').textContent=`A death is followed within 90 seconds by an enemy tower, dragon or Baron ${Math.round(v*100)} percentage points more often than a random moment from the same part of a game. That is an association, not proof the death caused it.`}

/* ---------- player table ---------- */
const COLS=[['p','Player'],['t','Team'],['l','League'],['r','Role'],['g','Games'],['d','Deaths per 30']];
const view={league:'main',role:'all',q:'',key:'d',dir:1,all:false};let players={};
function head(){const tr=$('sv-head');tr.textContent='';COLS.forEach(([k,t])=>{const th=el('th'),b=el('button',t);b.type='button';
 if(view.key===k)th.setAttribute('aria-sort',view.dir>0?'ascending':'descending');
 b.onclick=()=>{view.dir=view.key===k?-view.dir:(k==='g'?-1:1);view.key=k;table()};th.appendChild(b);tr.appendChild(th)})}
function table(){head();const k=view.key,q=view.q;
 const rows=(players[view.league]||[]).filter(r=>(view.role==='all'||r.r===view.role)&&(r.p+' '+r.t).toLowerCase().includes(q))
  .sort((a,b)=>(typeof a[k]==='number'?a[k]-b[k]:String(a[k]).localeCompare(String(b[k])))*view.dir||a.d-b.d);
 const body=$('sv-rows');body.textContent='';
 rows.slice(0,view.all?rows.length:20).forEach(r=>{const tr=el('tr');COLS.forEach(([c])=>tr.appendChild(el('td',c==='r'?roleName[r.r]:c==='d'?r.d.toFixed(2):r[c])));body.appendChild(tr)});
 const more=$('sv-more');more.hidden=rows.length<=20;more.textContent=view.all?'Show the first 20':`Show all ${rows.length}`}
$('sv-league').onchange=e=>{view.league=e.target.value;table()};
$('sv-role').onchange=e=>{view.role=e.target.value;table()};
$('sv-q').oninput=e=>{view.q=e.target.value.trim().toLowerCase();table()};
$('sv-more').onclick=()=>{view.all=!view.all;table()};

/* ---------- boot ---------- */
function size(){if(!map.clientWidth)return;const s=Math.round(map.clientWidth*Math.min(devicePixelRatio||1,2));
 if(s!==S){S=map.width=map.height=s;base=terrain(s);dark=fogged(s,base);draw()}}
const get=f=>fetch('/assets/survey/'+f).then(r=>{if(!r.ok)throw new Error(f);return r.json()});
get('map.json').then(m=>{data=m;clock();refresh()}).catch(()=>{$('sv-wards').textContent='The map data did not load. Reload the page to try again.'});
get('findings.json').then(findings).catch(()=>{});
get('players.json').then(p=>{players=p;table()}).catch(()=>{});
new ResizeObserver(size).observe(map);
document.fonts.ready.then(()=>{S=0;size()});
})();
