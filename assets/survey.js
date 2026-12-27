(()=>{
'use strict';
const root=document.getElementById('survey'); if(!root) return;
const $=id=>document.getElementById(id), still=matchMedia('(prefers-reduced-motion: reduce)');
const LABELS=[['all','All deaths'],['solo','Solo'],['opening','Opening'],['shared','Shared'],['accepted','Accepted']];
const ROLES=[['all','All roles'],['top','Top'],['jungle','Jungle'],['mid','Mid'],['bottom','Bot'],['support','Support']];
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

/* ---------- map ---------- */
const map=$('sv-map'),ctx=map.getContext('2d'),slider=$('sv-t'),out=$('sv-time'),read=$('sv-read');
let S=0,base,now=8,goal=8,raf=0,probe=null,data=null;
const pick={label:'all',role:'all'};
const N=96;
/* data.counts[label][5-minute bin][cell]; data.counts_by_role[role][label][phase][cell]. Cell 0 is bottom left. */
const MID=[2.5,7.5,12.5,17.5,22.5,27.5,32.5,37.5];
function field(){const n=data.grid,g=new Float32Array(n*n);
 const add=(cells,w)=>{for(let c=0;c<n*n;c++){const v=cells[c];if(v)g[(n-1-(c/n|0))*n+c%n]+=w*v}};
 if(pick.role==='all')data.counts[pick.label].forEach((cells,b)=>{const u=(MID[b]-now)/3.2,w=Math.exp(-u*u);if(w>.02)add(cells,w/data.game_minutes_at_risk[b])});
 else{const p=now<14?0:now<25?1:2;add(data.counts_by_role[pick.role][pick.label][p],1/data.game_minutes_at_risk_by_phase[p])}
 return g}
function smooth(g){const f=new Float32Array(N*N),n=data.grid,r=Math.ceil(N/n*2.4),sig=N/n*.8;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=g[j*n+i];if(!v)continue;const cx=(i+.5)/n*(N-1),cy=(j+.5)/n*(N-1);
  for(let y=Math.max(0,cy-r|0);y<Math.min(N,cy+r+1);y++)for(let x=Math.max(0,cx-r|0);x<Math.min(N,cx+r+1);x++)f[y*N+x]+=v*Math.exp(-((x-cx)**2+(y-cy)**2)/(2*sig*sig))}
 return f}
function draw(){const m=Math.floor(now),sec=String(Math.round((now-m)*60)%60).padStart(2,'0');out.textContent=m+':'+sec;
 if(!S)return;ctx.clearRect(0,0,S,S);ctx.drawImage(base,0,0);if(!data)return;
 const g=field(),f=smooth(g),k=S/(N-1);let max=0;for(const v of f)if(v>max)max=v;if(!max)return;
 [.08,.16,.27,.4,.55,.72,.88].forEach((lv,q)=>{const L=lv*max;ctx.beginPath();
  for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++){const v=[f[y*N+x],f[y*N+x+1],f[y*N+x+N+1],f[y*N+x+N]],c=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]],hit=[];
   for(let e=0;e<4;e++){const n=(e+1)%4;if((v[e]>L)!==(v[n]>L)){const t=(L-v[e])/(v[n]-v[e]);hit.push([(c[e][0]+(c[n][0]-c[e][0])*t)*k,(c[e][1]+(c[n][1]-c[e][1])*t)*k])}}
   for(let h=0;h+1<hit.length;h+=2){ctx.moveTo(...hit[h]);ctx.lineTo(...hit[h+1])}}
  if(q<4){ctx.fillStyle='transparent'}ctx.strokeStyle=`rgba(168,52,26,${.4+q*.1})`;ctx.lineWidth=S/900*(1+q*.4);ctx.stroke()});
 if(probe){ctx.setLineDash([4,4]);ctx.strokeStyle='#17251f';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(probe[0]*S,probe[1]*S,.08*S,0,7);ctx.stroke();ctx.setLineDash([]);
  let inn=0,all=0;g.forEach((v,x)=>{if(!v)return;all+=v;const i=(x%data.grid+.5)/data.grid,j=((x/data.grid|0)+.5)/data.grid;if(Math.hypot(i-probe[0],j-probe[1])<.08)inn+=v});
  read.textContent=`${area(...probe)}: ${all?Math.round(100*inn/all):0}% of the deaths shown, ${pick.role==='all'?'around '+out.textContent:['before 14:00','from 14:00 to 25:00','after 25:00'][now<14?0:now<25?1:2]}`}}
function area(x,y){if(Math.hypot(x-.335,y-.32)<.09)return'Baron area';if(Math.hypot(x-.665,y-.68)<.09)return'Dragon area';
 if(Math.hypot(x-.09,y-.91)<.16)return'Own base';if(Math.hypot(x-.91,y-.09)<.16)return'Enemy base';
 if(segd(x,y,.09,.91,.91,.09)<.06)return'Mid lane';if(x<.17||y<.17)return'Top lane';if(x>.83||y>.83)return'Bottom lane';
 if(riverD(x,y)<.06)return'River';return x+y<1?'Own half jungle':'Enemy half jungle'}
function go(t){goal=t;slider.value=t;if(still.matches){now=t;draw();return}if(!raf)raf=requestAnimationFrame(step)}
function step(){now+=(goal-now)*.14;if(Math.abs(goal-now)<.05)now=goal;draw();raf=now===goal?0:requestAnimationFrame(step)}

/* ---------- pictures of the four labels ---------- */
function vignettes(){root.querySelectorAll('[data-k]').forEach(cv=>{const w=cv.width=cv.clientWidth*2,h=cv.height=w*.75;if(!w)return;const c=cv.getContext('2d'),k=cv.dataset.k;
 const off={solo:[.16,.04],opening:[.44,.42],shared:[.3,.3],accepted:[.52,.56]}[k];c.drawImage(terrain(w*3),off[0]*w*3,off[1]*w*3,w,h,0,0,w,h);
 const marks={solo:[[.5,.5,1]],opening:[[.36,.5,1],[.6,.56,0],[.66,.42,0]],shared:[[.34,.42,0],[.5,.48,1],[.58,.58,1],[.66,.46,1]],accepted:[[.36,.6,1],[.5,.5,0]]}[k];
 marks.forEach(([x,y,on],n)=>{const a=w*.03;c.strokeStyle=on?'#a8341a':'#17251f';c.lineWidth=w*.012;c.beginPath();c.moveTo(x*w-a,y*h-a);c.lineTo(x*w+a,y*h+a);c.moveTo(x*w+a,y*h-a);c.lineTo(x*w-a,y*h+a);c.stroke();
  if(on&&(k==='solo'||n===0)){c.setLineDash([w*.015,w*.015]);c.lineWidth=w*.005;c.beginPath();c.arc(x*w,y*h,w*.2,0,7);c.stroke();c.setLineDash([])}})})}

/* ---------- controls ---------- */
function group(name,list,state,key,then){const el=root.querySelector(`[data-pick="${name}"]`);
 list.forEach(([v,t])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-pressed',state[key]===v);
  b.addEventListener('click',()=>{state[key]=v;[...el.children].forEach(x=>x.setAttribute('aria-pressed',x===b));then()});el.appendChild(b)})}
group('label',LABELS,pick,'label',draw);group('role',ROLES,pick,'role',draw);

/* ---------- league figures ---------- */
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
function bars(host,rows,fmt){const max=Math.max(...rows.map(r=>r[1]));rows.forEach(([t,v])=>{const r=el('div',null,'sv-bar'),b=el('i');b.style.width=(100*v/max)+'%';if(v===max)b.className='hot';
 const w=el('span');w.appendChild(b);r.append(el('span',t),w,el('span',fmt(v)));host.appendChild(r)})}
const name=Object.fromEntries(LABELS.concat(ROLES));
function findings(F){
 root.querySelectorAll('[data-n]').forEach(p=>p.textContent=`${F.counts[p.dataset.n].toLocaleString('en-US')} deaths`);
 const tot={};F.role.filter(r=>r.label==='all').forEach(r=>tot[r.role]=r.value[0]);
 bars($('sv-roles'),ROLES.slice(1).map(([k,t])=>[t,tot[k]||0]),v=>v.toFixed(2));
 bars($('sv-late'),LABELS.map(([k,t])=>[t,F.late.find(r=>r.label===k).value[0]]),v=>v.toFixed(1)+'×');
 const v=F.vsRandom.find(r=>r.enemy_takes==='any').value[0];
 $('sv-follow').textContent=`A death is followed within 90 seconds by an enemy tower, dragon or Baron ${Math.round(v*100)} percentage points more often than a random moment from the same part of a game. That is an association, not proof the death caused it.`}

/* ---------- players ---------- */
const view={prole:'all',plabel:'solo'},IDX={solo:4,opening:5,shared:6,accepted:7};let players=[];
function strip([rate,lo,hi,avg],max){const NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 170 16');s.setAttribute('class','sv-strip');s.setAttribute('aria-hidden','true');
 const X=v=>Math.max(1,Math.min(169,v/max*170));const add=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);s.appendChild(e)};
 const col='#4a5a50';add('line',{x1:X(avg),x2:X(avg),y1:0,y2:16,stroke:'#17251f','stroke-width':1});
 add('line',{x1:X(lo),x2:X(hi),y1:8,y2:8,stroke:col,'stroke-width':4,opacity:.55});add('circle',{cx:X(rate),cy:8,r:3.5,fill:col});return s}
function table(){const q=$('sv-q').value.trim().toLowerCase(),i=IDX[view.plabel];
 const rows=players.filter(r=>(view.prole==='all'||r[1]===view.prole)&&r[0].toLowerCase().includes(q));
 const max=Math.max(...players.map(r=>r[i][2]))*1.05;
 $('sv-lh').textContent=name[view.plabel]+' per 30';
 const body=$('sv-rows');body.textContent='';
 rows.forEach(r=>{const x=r[i],tr=el('tr');tr.append(el('td',r[0]),el('td',name[r[1]]),el('td',r[2]),el('td',r[3].toFixed(2)),el('td',x[0].toFixed(2)));
  const td=el('td');td.appendChild(strip(x,max));tr.append(td);body.appendChild(tr)})}
group('prole',ROLES,view,'prole',table);group('plabel',LABELS.slice(1),view,'plabel',table);
$('sv-q').addEventListener('input',table);

/* ---------- boot ---------- */
function size(){if(!map.clientWidth)return;const s=Math.round(map.clientWidth*Math.min(devicePixelRatio||1,2));if(s!==S){S=map.width=map.height=s;base=terrain(s);draw()}vignettes()}
slider.addEventListener('input',()=>{now=goal=+slider.value;draw()});
function point(e){const r=map.getBoundingClientRect();probe=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];draw()}
map.addEventListener('pointermove',point);map.addEventListener('pointerdown',point);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&scrollY>40)go(+e.target.dataset.t)}),{rootMargin:'-45% 0px -45% 0px'});
root.querySelectorAll('[data-t]').forEach(s=>io.observe(s));
const get=f=>fetch('/assets/survey/'+f).then(r=>{if(!r.ok)throw new Error(f);return r.json()});
get('map.json').then(m=>{data=m;draw()}).catch(()=>{read.textContent='The map data did not load. Reload the page to try again.'});
get('findings.json').then(findings).catch(()=>{});
get('players.json').then(p=>{players=p;table()}).catch(()=>{});
new ResizeObserver(size).observe(map);
document.fonts.ready.then(()=>{S=0;size()});
})();
