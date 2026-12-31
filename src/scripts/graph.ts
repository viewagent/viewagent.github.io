type G={nodes:number[][];edges:[number,number,number,string,number][]};
const cv=document.getElementById('graph') as HTMLCanvasElement,cx=cv.getContext('2d')!;
const COL=['#187287','#4fb3c4','#e08a63'],W:Record<string,string>={w:'move forward',s:'move backward',a:'move left',d:'move right',y:'move up',h:'move down',q:'turn left',e:'turn right',r:'look up',f:'look down'};
const NUM:number[][]=JSON.parse(document.getElementById('rounds')!.textContent!);
let g:G,round=2,yaw=.6,tilt=.95,path:G['edges']=[],c=[0,0,0],R=1;
const cnt=document.getElementById('count')!;
function draw(){
  const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;
  if(cv.width!==w*d||cv.height!==h*d){cv.width=w*d;cv.height=h*d}
  cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,w,h);if(!g)return;
  const S=Math.min(w,h*1.15)*.54/R,cy=Math.cos(yaw),sy=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
  const pr=(x:number,y:number,z:number)=>{x-=c[0];y-=c[1];z-=c[2];const a=x*cy-y*sy,b=x*sy+y*cy;return[w/2+a*S,h/2-(b*st+z*ct)*S]};
  const P=g.nodes.map(n=>pr(n[0],n[1],n[2])),dim=path.length?.28:1;
  cx.lineWidth=1;
  for(const [a,b,k] of g.edges){if(k>round)continue;cx.strokeStyle=COL[k];cx.globalAlpha=.55*dim;cx.beginPath();cx.moveTo(P[a][0],P[a][1]);cx.lineTo(P[b][0],P[b][1]);cx.stroke()}
  g.nodes.forEach((n,i)=>{if(n[5]>round)return;const f=(n[4]+90)*Math.PI/180,q=pr(n[0]+.16*Math.cos(f),n[1]+.16*Math.sin(f),n[2]);cx.globalAlpha=.9*dim;cx.strokeStyle=cx.fillStyle=COL[n[5]];
    cx.beginPath();cx.moveTo(P[i][0],P[i][1]);cx.lineTo(q[0],q[1]);cx.stroke();cx.beginPath();cx.arc(P[i][0],P[i][1],2.3,0,7);cx.fill()});
  cx.globalAlpha=1;
  if(path.length){
    const ids=[path[0][0],...path.map(e=>e[1])];cx.strokeStyle='#0f141a';cx.lineWidth=3;cx.lineJoin='round';cx.beginPath();ids.forEach((i,k)=>k?cx.lineTo(P[i][0],P[i][1]):cx.moveTo(P[i][0],P[i][1]));cx.stroke();
    ids.forEach((i,k)=>{const n=g.nodes[i],f=(n[4]+90)*Math.PI/180,e=k===0||k===ids.length-1,q=(s:number)=>pr(n[0]+.42*Math.cos(f+s),n[1]+.42*Math.sin(f+s),n[2]);
      cx.fillStyle=k===0?'#187287':k===ids.length-1?'#d6603a':'#0f141a';
      if(e){const a=q(-.45),b=q(.45);cx.globalAlpha=.75;cx.beginPath();cx.moveTo(P[i][0],P[i][1]);cx.lineTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.fill();cx.globalAlpha=1}
      cx.beginPath();cx.arc(P[i][0],P[i][1],e?7:4,0,7);cx.fill()});
    cx.font="600 15px 'Inter Variable',sans-serif";cx.lineWidth=4;cx.strokeStyle='#f4f6f9';
    ([[ids[0],'new start'],[ids.at(-1)!,'new target']] as [number,string][]).forEach(([i,t],k)=>{const x=P[i][0]+12,y=P[i][1]+(k?-12:20);cx.strokeText(t,x,y);cx.fillStyle='#0f141a';cx.fillText(t,x,y)});
  }
}
function setRound(r:number){round=r;path=[];cnt.textContent=`${NUM[r][0]} viewpoints and ${NUM[r][1]} moves so far.`;draw()}
function sample(){
  const out=new Map<number,G['edges']>();g.edges.forEach(e=>{if(e[2]<=round&&e[4]&&e[0]!==e[1])(out.get(e[0])??out.set(e[0],[]).get(e[0])!).push(e)});
  const keys=[...out.keys()];let best:G['edges']=[],bs=-1;
  for(let k=0;k<60;k++){let n=keys[Math.random()*keys.length|0];const seen=new Set([n]),p:G['edges']=[];
    while(p.length<5){const o=(out.get(n)??[]).filter(e=>!seen.has(e[1]));if(!o.length)break;const e=o[Math.random()*o.length|0];p.push(e);n=e[1];seen.add(n)}
    if(p.length<3)continue;const a=g.nodes[p[0][0]],b=g.nodes[n],s=Math.min(2.5,Math.hypot(a[0]-b[0],a[1]-b[1]))+p.length*.3+Math.random();if(s>bs){bs=s;best=p}}
  path=best;
  document.getElementById('path')!.textContent='New lesson: '+best.map(e=>[...e[3]].map(x=>W[x]).join(' and ')).join(', then ')+', then submit the pose.';
  draw();
}
document.querySelectorAll<HTMLElement>('.graph .seg button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.graph .seg button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));setRound(+b.dataset.r!);document.getElementById('path')!.textContent='Every path in the graph is a potential lesson. Sample one.'});
document.getElementById('sample')!.onclick=()=>g&&sample();
let drag:null|[number,number]=null;
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.008;tilt=Math.max(.1,Math.min(1.57,tilt+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY];draw()};
cv.onpointerup=cv.onpointercancel=()=>{drag=null};
new ResizeObserver(draw).observe(cv);
new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();
  fetch('/graph.json').then(r=>r.json()).then((j:G)=>{g=j;
    const q=(i:number,p:number)=>g.nodes.map(n=>n[i]).sort((a,b)=>a-b)[Math.floor(p*(g.nodes.length-1))];
    c=[0,1,2].map(i=>(q(i,.02)+q(i,.98))/2);R=Math.hypot(q(0,.98)-q(0,.02),q(1,.98)-q(1,.02))/2;setRound(round)})},{rootMargin:'500px'}).observe(cv);
