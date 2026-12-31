type Step={a?:string;v?:number;m?:[number,number,number]};
type Run={steps:Step[];ok:boolean;pos:number|null;ang:number|null};
type Ep={id:number;target:[number,number,number];before:Run;after:Run};
const eps:Ep[]=JSON.parse(document.getElementById('eps')!.textContent!);
const $=<T extends Element=HTMLElement>(s:string)=>document.querySelector(s) as unknown as T;
const cam=$<HTMLImageElement>('#cam'),tgt=$<HTMLImageElement>('#tgt'),map=$<SVGSVGElement>('#map'),ticks=$('#ticks'),act=$('#act'),verdict=$('#verdict'),play=$('#play');
let ep=0,mode:'before'|'after'='after',t=0,timer=0,playing=false,visible=true;
const run=()=>eps[ep][mode];
const src=(v:number)=>`/episodes/${eps[ep].id}/v${v}.webp`;
const say=(a:string)=>a.split('|').map(x=>x.replace(/_/g,' ')).join(', then ');

function wedge(m:number[],s:number,fill:string,o=1){
  const [x,y,d]=m,r=d*Math.PI/180,p=(k:number)=>`${x+s*Math.cos(r+k)},${y+s*Math.sin(r+k)}`;
  return `<path d="M${x},${y}L${p(-.5)}L${p(.5)}Z" fill="${fill}" fill-opacity="${.7*o}" stroke="#fff" stroke-width="${s*.05}"/><circle cx="${x}" cy="${y}" r="${s*.17}" fill="${fill}" stroke="#fff" stroke-width="${s*.07}"/>`;
}
function drawMap(){
  const E=eps[ep],pts=run().steps.filter(s=>s.m).map(s=>s.m!);
  let x0=0,y0=0,x1=1,y1=1;                       // widen the map when the camera leaves the room
  for(const p of [...pts,E.target]){x0=Math.min(x0,p[0]-.1);y0=Math.min(y0,p[1]-.1);x1=Math.max(x1,p[0]+.1);y1=Math.max(y1,p[1]+.1)}
  const w=Math.max(x1-x0,y1-y0),cx=(x0+x1)/2,cy=(y0+y1)/2,s=.19*w;
  map.setAttribute('viewBox',`${cx-w*.59} ${cy-w/2} ${w*1.18} ${w*1.18}`);
  const n=Math.min(t,pts.length-1),vis=pts.slice(0,n+1);
  map.innerHTML=`<image href="/episodes/${E.id}/top.webp" width="1" height="1"/>`+wedge(E.target,s,'#d6603a')+
   `<polyline points="${vis.map(p=>p[0]+','+p[1]).join(' ')}" fill="none" stroke="#0f141a" stroke-width="${.016*w}" stroke-linejoin="round" stroke-linecap="round"/>`+
   vis.slice(0,-1).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${.02*w}" fill="#0f141a"/>`).join('')+(t===run().steps.length-1&&run().ok?wedge(E.target,s,'#d6603a',1.4):wedge(vis[n],s,'#187287',1.4));
}
function show(){
  const R=run(),s=R.steps[t],last=t===R.steps.length-1;
  let k=t;while(R.steps[k].v===undefined)k--;
  cam.src=src(R.steps[k].v!);
  const answered=!!s.a?.includes('answer(');
  cam.parentElement!.classList.toggle('hit',last&&R.ok);
  verdict.hidden=!last;
  if(last)verdict.textContent=R.ok?'Target found. The submitted pose is within 0.5 m and 30° of the target.'
    :answered?`Missed. The submitted pose is ${R.pos!.toFixed(1)} m and ${Math.round(R.ang!)}° away from the target.`:'Missed. The turn budget ran out before the model submitted a pose.';
  act.textContent=t===0?'Start view':answered?`Turn ${t}: submit the current pose as the answer`:`Turn ${t}: ${say(s.a!)}`;
  [...ticks.children].forEach((b,i)=>{b.classList.toggle('past',i<=t);b.setAttribute('aria-current',i===t?'step':'false')});
  drawMap();
}
function build(){
  const R=run();
  ticks.replaceChildren(...R.steps.map((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',i?`Go to turn ${i}`:'Go to the start view');
    if(i===R.steps.length-1&&R.ok)b.className='end';b.onclick=()=>{setPlay(false);t=i;show()};return b}));
  tgt.src=`/episodes/${eps[ep].id}/target.webp`;
  R.steps.forEach(s=>{if(s.v!==undefined)new Image().src=src(s.v)});
  t=0;show();
}
function setPlay(p:boolean){playing=p;play.classList.toggle('on',p);play.setAttribute('aria-label',p?'Pause':'Play');clearTimeout(timer);if(p)tick()}
function tick(){
  timer=window.setTimeout(()=>{
    if(visible){const n=run().steps.length;if(t<n-1){t++;show()}else{setPlay(false);return}}
    tick()},t===0?1500:1050);
}
play.onclick=()=>{if(!playing&&t===run().steps.length-1){t=0;show()}setPlay(!playing)};
const press=(sel:string,b:Element)=>document.querySelectorAll(sel).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
document.querySelectorAll<HTMLElement>('.modes button').forEach(b=>b.onclick=()=>{mode=b.dataset.mode as any;press('.modes button',b);build();setPlay(true)});
document.querySelectorAll<HTMLElement>('.rooms button').forEach(b=>b.onclick=()=>{ep=+b.dataset.ep!;press('.rooms button',b);build();setPlay(true)});
new IntersectionObserver(e=>{visible=e[0].isIntersecting}).observe($('#stage'));
build();
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setPlay(true);
