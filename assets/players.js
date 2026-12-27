(()=>{
'use strict';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const LABELS=[['solo',1],['opening',.75],['shared',.25],['accepted',0]];
const view={league:'main',role:'top',q:'',key:'m',dir:1,open:''};let data={};
const cols=()=>[['p','Player'],['m','Mistake Rate'],['hi','90% range'],['t','Team'],...(view.league==='main'?[['l','League']]:[]),['g','Games'],['d','Deaths per 30']];
function head(){const tr=$('sv-head');tr.textContent='';cols().forEach(([k,t])=>{const th=el('th'),b=el('button',t);b.type='button';
 if(view.key===k)th.setAttribute('aria-sort',view.dir>0?'ascending':'descending');
 b.onclick=()=>{view.dir=view.key===k?-view.dir:(k==='g'?-1:1);view.key=k;table()};th.appendChild(b);tr.appendChild(th)})}
function range(r,lo,hi){const at=v=>100*(v-lo)/(hi-lo)+'%',s=el('span',null,'sv-range'),bar=el('i'),dot=el('b'),avg=el('u');
 bar.style.left=at(r.lo);bar.style.width=100*(r.hi-r.lo)/(hi-lo)+'%';dot.style.left=at(r.m);avg.style.left=at(r.avg);
 s.setAttribute('role','img');s.setAttribute('aria-label',`${r.lo.toFixed(2)} to ${r.hi.toFixed(2)}, role average ${r.avg.toFixed(2)}`);s.title=s.getAttribute('aria-label');
 s.append(avg,bar,dot);return s}
function detail(r,span){const tr=el('tr',null,'sv-detail'),td=el('td');td.colSpan=span;
 const sum=LABELS.map(([n,w],i)=>`${r.c[i]} ${n} × ${w}`).join(' + ');
 td.append(el('div',`${sum} = ${r.pt} points`),
  el('div',`30 × ${r.pt} ÷ ${r.min.toLocaleString('en-US')} minutes = ${r.raw.toFixed(3)} raw rate`),
  el('div',`Pulled toward the role average of ${r.avg.toFixed(3)}: ${r.m.toFixed(3)}, 90% range ${r.lo.toFixed(3)} to ${r.hi.toFixed(3)}`));
 tr.appendChild(td);return tr}
function table(){if(view.league!=='main'&&view.key==='l')view.key='m';head();const k=view.key;
 const pool=(data[view.league]||[]).filter(r=>r.r===view.role);
 const lo=Math.min(...pool.map(r=>Math.min(r.lo,r.avg))),hi=Math.max(...pool.map(r=>Math.max(r.hi,r.avg)));
 const rows=pool.filter(r=>(r.p+' '+r.t).toLowerCase().includes(view.q))
  .sort((a,b)=>(typeof a[k]==='number'?a[k]-b[k]:String(a[k]).localeCompare(String(b[k])))*view.dir||a.m-b.m);
 const body=$('sv-rows'),c=cols();body.textContent='';
 rows.forEach(r=>{const tr=el('tr'),id=r.t+r.p;
  c.forEach(([key])=>{const td=el('td');
   if(key==='p'){const b=el('button',r.p,'sv-name');b.type='button';b.setAttribute('aria-expanded',view.open===id);b.onclick=()=>{view.open=view.open===id?'':id;table()};td.appendChild(b)}
   else if(key==='m'){td.textContent=r.m.toFixed(2);td.className='sv-num'}
   else if(key==='d')td.textContent=r.d.toFixed(2);
   else if(key==='hi')td.appendChild(range(r,lo,hi));
   else td.textContent=r[key];
   tr.appendChild(td)});
  body.appendChild(tr);if(view.open===id)body.appendChild(detail(r,c.length))});
 if(!rows.length){const td=el('td','No player with ten or more games matches.');td.colSpan=c.length;const tr=el('tr');tr.appendChild(td);body.appendChild(tr)}}
$('sv-league').onchange=e=>{view.league=e.target.value;table()};
$('sv-role').onchange=e=>{view.role=e.target.value;table()};
$('sv-q').oninput=e=>{view.q=e.target.value.trim().toLowerCase();table()};
fetch('/assets/survey/players.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(p=>{data=p;table()})
 .catch(()=>{$('sv-rows').textContent='';$('sv-rows').appendChild(el('tr')).appendChild(el('td','The player data did not load. Reload the page to try again.'))});
})();
