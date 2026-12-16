/* WENEW 메인 비주얼 — 시장조사 → 전략 → 분양 → 분양 완료 (단계별 가변 시간, 약 11초 반복)
   type: 'topo'(입지 지형도·기본) | 'data'(데이터 입자) | 'type'(키네틱 타이포)
   WenewHero.mount(host,{type,onStage(i)})
   WenewHero.ambient(host,{pin:[x비율,y비율]})  — 서브페이지 배너용 잔잔한 지형도
   ?t=초 로 시점 고정(검수용) */
(function(){
const DUR=[2.4,2.4,2.6,3.8],N_ST=4,TOTAL=DUR.reduce((a,b)=>a+b,0);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease=x=>x<.5?4*x*x*x:1-((-2*x+2)**3)/2;
const out=x=>1-(1-x)**3;
const back=x=>{const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
function stageAt(t){t=((t%TOTAL)+TOTAL)%TOTAL;let s=0;while(s<N_ST-1&&t>=DUR[s]){t-=DUR[s];s++}return[s,t]}
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}

/* 등고선(마칭 스퀘어) 오프스크린 렌더 */
function contours(W,H,dpr,pin,alpha=1){
 const cell=W<760?7:9,cols=Math.ceil(W/cell)+2,rows=Math.ceil(H/cell)+2,M=Math.min(W,H);
 const bumps=[[pin[0],pin[1],1.1,M*.2],[W*.88,H*.15,.7,H*.22],[W*.5,H*.78,.8,H*.25],[W*.97,H*.82,.6,H*.2],[W*.28,H*.18,.5,H*.28],[W*.12,H*.7,.45,H*.22]];
 const g=[];for(let j=0;j<rows;j++){const r=[];for(let i=0;i<cols;i++){const X=i*cell,Y=j*cell;let v=.12*Math.sin(X*.006)*Math.cos(Y*.008);for(const[bx,by,a,s]of bumps)v+=a*Math.exp(-((X-bx)**2+(Y-by)**2)/(2*s*s));r.push(v)}g.push(r)}
 const oc=document.createElement('canvas');oc.width=W*dpr;oc.height=H*dpr;const o=oc.getContext('2d');o.scale(dpr,dpr);
 const SEG={1:[[3,0]],2:[[0,1]],3:[[3,1]],4:[[1,2]],5:[[3,0],[1,2]],6:[[0,2]],7:[[3,2]],8:[[2,3]],9:[[0,2]],10:[[0,1],[2,3]],11:[[1,2]],12:[[1,3]],13:[[0,1]],14:[[0,3]]};
 for(let k=0;k<16;k++){const lv=-.1+k*.08;o.strokeStyle=k%4===0?`rgba(255,255,255,${.17*alpha})`:`rgba(255,255,255,${.075*alpha})`;o.lineWidth=k%4===0?1.1:.8;o.beginPath();
  for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){const a=g[j][i],b=g[j][i+1],c=g[j+1][i+1],d=g[j+1][i];const idx=(a>lv)|(b>lv)<<1|(c>lv)<<2|(d>lv)<<3;if(idx===0||idx===15)continue;
   const X=i*cell,Y=j*cell,L=(p,q)=>(lv-p)/(q-p);const e=[[X+cell*L(a,b),Y],[X+cell,Y+cell*L(b,c)],[X+cell*L(d,c),Y+cell],[X,Y+cell*L(a,d)]];
   for(const[s1,s2]of SEG[idx]){o.moveTo(e[s1][0],e[s1][1]);o.lineTo(e[s2][0],e[s2][1])}}
  o.stroke()}
 return oc;
}
function canvasIn(host){const cv=document.createElement('canvas');host.appendChild(cv);return cv}
function loopOn(host,frame,period){
 let t0=performance.now(),run=true,raf;
 const loop=now=>{if(!run)return;frame(Math.max(0,(now-t0)/1000)%period);raf=requestAnimationFrame(loop)};
 new IntersectionObserver(e=>{run=e[0].isIntersecting;if(run){cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}}).observe(host);
 raf=requestAnimationFrame(loop);
}

function mount(host,opt={}){
 const type=opt.type||'topo';
 const cv=canvasIn(host),ctx=cv.getContext('2d');let W=0,H=0,dpr=1,R=null;
 const fixed=new URLSearchParams(location.search).get('t');
 let stage=-1;const S={};
 function region(){const mob=W<760;return mob?{x:W*.06,y:H*.11,w:W*.88,h:H*.36}:{x:W*.47,y:H*.14,w:W*.47,h:H*.58}}
 function resize(){const r=host.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);R=region();init();if(S.after)S.after()}

 /* ---------- B. 입지 지형도 ---------- */
 function initTopo(){
  const mob=W<760,pin=mob?[W*.52,H*.27]:[W*.7,H*.43],M=Math.min(W,H);
  const oc=contours(W,H,dpr,pin);
  const n=mob?12:18;
  const pts=Array.from({length:n},(_,i)=>{const a=-Math.PI/2+(i+.5)/n*Math.PI*2+(Math.random()-.5)*.25,r=(.3+Math.random()*.7)*M*(mob?.4:.34);return{x:pin[0]+Math.cos(a)*r,y:pin[1]+Math.sin(a)*r*.82,a:(a+Math.PI/2+Math.PI*4)%(Math.PI*2)}});
  Object.assign(S,{oc,pin,pts,M});
 }
 function drawTopo(t){
  const {oc,pin,pts,M}=S,[s,lt]=stageAt(t),D=DUR[s];ctx.clearRect(0,0,W,H);
  const dx=Math.sin(t*.09)*10,dy=Math.cos(t*.07)*7;ctx.drawImage(oc,dx,dy,W,H);
  const px=pin[0]+dx,py=pin[1]+dy,P=pts.map(p=>[p.x+dx,p.y+dy,p.a]);
  const fade=cl((D-lt)/.35);// 단계 끝 페이드
  ctx.save();
  if(s===0){const a=lt*3.2-Math.PI/2;
   if(ctx.createConicGradient){const g=ctx.createConicGradient(a-.9,px,py);g.addColorStop(0,'rgba(125,155,255,0)');g.addColorStop(.14,'rgba(125,155,255,.32)');g.addColorStop(.145,'rgba(125,155,255,0)');g.addColorStop(1,'rgba(125,155,255,0)');ctx.fillStyle=g;ctx.globalAlpha=fade;ctx.beginPath();ctx.arc(px,py,M*.42,0,6.28);ctx.fill();ctx.globalAlpha=1}
   const sw=((a+Math.PI/2)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
   P.forEach(([x,y,pa])=>{const d=((sw-pa)%(Math.PI*2)+Math.PI*2)%(Math.PI*2),seen=lt*3.2>=pa;const al=seen?Math.max(.35,1-d/1.6):.12;ctx.fillStyle=`rgba(255,255,255,${al})`;ctx.beginPath();ctx.arc(x,y,2.4+(seen?Math.max(0,1-d/1.6)*2.5:0),0,6.28);ctx.fill()})}
  if(s===1){[.12,.24,.36].forEach((k,i)=>{const pr=out(cl((lt-i*.22)/.8));const r=M*k*pr;ctx.globalAlpha=fade;ctx.strokeStyle=`rgba(125,155,255,${.8-i*.2})`;ctx.setLineDash([5,6]);ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(px,py,r,0,6.28);ctx.stroke();ctx.setLineDash([]);
    if(pr>.95){ctx.fillStyle='rgba(200,212,255,.9)';ctx.font='700 12px Archivo, sans-serif';ctx.fillText(['1km','3km','5km'][i],px+r*.72+6,py-r*.72)}});
   ctx.globalAlpha=1;P.forEach(([x,y])=>{ctx.fillStyle='rgba(255,255,255,.4)';ctx.beginPath();ctx.arc(x,y,2.6,0,6.28);ctx.fill()})}
  if(s===2){P.forEach(([x,y],i)=>{const pr=cl((lt-i*.05)/.75);const e=ease(pr);const cx=x+(px-x)*e,cy=y+(py-y)*e;
    ctx.globalAlpha=pr>0?fade:0;ctx.strokeStyle='rgba(125,155,255,.55)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+px)/2,(y+py)/2-40,cx,cy);ctx.stroke();ctx.globalAlpha=1;
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,3,0,6.28);ctx.fill();
    if(pr>0&&pr<1){ctx.fillStyle='#9fb5ff';ctx.beginPath();ctx.arc(cx,cy,2.6,0,6.28);ctx.fill()}});
   const hit=cl((lt-.9)/1);if(hit>0){ctx.strokeStyle=`rgba(125,155,255,${.5*(1-hit)})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,10+hit*40,0,6.28);ctx.stroke()}}
  if(s===3){finale(px,py,P,lt,D,M);ctx.restore();return}
  ctx.restore();
  // 기본 핀
  const glow=ctx.createRadialGradient(px,py,0,px,py,34);glow.addColorStop(0,'rgba(45,91,255,.55)');glow.addColorStop(1,'rgba(45,91,255,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(px,py,34,0,6.28);ctx.fill();
  ctx.fillStyle='#2d5bff';ctx.beginPath();ctx.arc(px,py,7,0,6.28);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
 }
 /* 피날레: 진행 링이 돌며 고객(세대) 점이 차례로 '계약 완료'로 점등 → 100% 도달 → 완료 배지 */
 function finale(px,py,P,lt,D,M){
  const r=Math.max(46,M*.13),grow=out(cl(lt/.35)),k=ease(cl((lt-.2)/1.5)),done=cl((lt-1.7)/.5),endF=cl((D-lt)/.45);
  ctx.globalAlpha=endF;
  // 완료 후 사업지 주변 은은한 빛
  if(done>0){const g=ctx.createRadialGradient(px,py,r,px,py,M*.45);g.addColorStop(0,`rgba(45,91,255,${.22*done})`);g.addColorStop(1,'rgba(45,91,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,M*.45,0,6.28);ctx.fill()}
  // 세대 점: 링이 지나가면 파란색으로 점등 + 링으로 이어지는 가는 선
  const sweep=k*Math.PI*2;
  P.forEach(([x,y,a])=>{const lit=a<=sweep;const since=lit?cl((sweep-a)/.9):0;
   if(lit){ctx.strokeStyle=`rgba(125,155,255,${.28*(1-done*.6)})`;ctx.lineWidth=1;ctx.beginPath();const ang=Math.atan2(y-py,x-px);ctx.moveTo(px+Math.cos(ang)*r,py+Math.sin(ang)*r);ctx.lineTo(x,y);ctx.stroke()}
   const rr=lit?3.4+back(since)*1.6:2.4;ctx.fillStyle=lit?'#2d5bff':'rgba(255,255,255,.35)';ctx.beginPath();ctx.arc(x,y,rr,0,6.28);ctx.fill();
   if(lit){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,1.4,0,6.28);ctx.fill();if(since<1){ctx.strokeStyle=`rgba(125,155,255,${1-since})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,4+since*12,0,6.28);ctx.stroke()}}});
  // 중심 원판
  const R0=r*grow;
  ctx.fillStyle='rgba(8,11,20,.92)';ctx.beginPath();ctx.arc(px,py,R0,0,6.28);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(px,py,R0,0,6.28);ctx.stroke();
  // 진행 링
  ctx.save();ctx.shadowColor='rgba(45,91,255,.9)';ctx.shadowBlur=14;ctx.strokeStyle='#2d5bff';ctx.lineWidth=4.5;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(px,py,R0,-Math.PI/2,-Math.PI/2+Math.max(.001,sweep));ctx.stroke();ctx.restore();
  if(k>0&&k<1){const ea=-Math.PI/2+sweep;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px+Math.cos(ea)*R0,py+Math.sin(ea)*R0,4,0,6.28);ctx.fill()}
  // 숫자 카운터
  const n=Math.round(k*100);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';
  ctx.font=`800 ${Math.round(r*.6)}px Archivo, "Arial Black", sans-serif`;const nw=ctx.measureText(String(n)).width;
  ctx.fillText(String(n),px-r*.1,py-r*.04);ctx.font=`800 ${Math.round(r*.28)}px Archivo, sans-serif`;ctx.fillStyle='#9fb5ff';ctx.fillText('%',px-r*.1+nw/2+r*.18,py+r*.06);
  ctx.font=`700 ${Math.max(10,Math.round(r*.17))}px Pretendard, "Malgun Gothic", sans-serif`;ctx.fillStyle='rgba(200,212,255,.75)';ctx.fillText(done>0?'SOLD OUT':'SOLD',px,py+r*.46);
  // 완료: 확산 링 + 체크 배지 + 라벨
  if(done>0){for(let i=0;i<2;i++){const q=cl((lt-1.7-i*.35)/1.4);if(q>0&&q<1){ctx.strokeStyle=`rgba(125,155,255,${.55*(1-q)})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,R0+q*M*.22,0,6.28);ctx.stroke()}}
   const b=back(done),bx=px+R0*.72,by=py-R0*.72,br=Math.max(12,r*.24)*b;
   ctx.fillStyle='#2d5bff';ctx.beginPath();ctx.arc(bx,by,br,0,6.28);ctx.fill();ctx.strokeStyle='#0a0c10';ctx.lineWidth=3;ctx.stroke();
   ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(2,br*.18);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(bx-br*.38,by+br*.02);ctx.lineTo(bx-br*.08,by+br*.32);ctx.lineTo(bx+br*.42,by-br*.3);ctx.stroke();
   const lab='100% 분양 완료',fs=Math.max(13,Math.round(r*.2));ctx.font=`700 ${fs}px Pretendard, "Malgun Gothic", sans-serif`;const lw=ctx.measureText(lab).width+fs*2.2,lh=fs*2.3,ly=py+R0+fs*1.6+(1-out(done))*10;
   ctx.globalAlpha=endF*done;rrect(ctx,px-lw/2,ly-lh/2,lw,lh,lh/2);ctx.fillStyle='rgba(45,91,255,.95)';ctx.fill();ctx.fillStyle='#fff';ctx.fillText(lab,px,ly+1);ctx.globalAlpha=endF}
  ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.globalAlpha=1;
 }

 /* ---------- A. 데이터 입자 ---------- */
 function initData(){
  const n=W<760?620:1100;const P=S.P&&S.P.length===n?S.P:Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,ph:Math.random()*6.28,d:Math.random(),hi:Math.random()<.13}));
  const {x,y,w,h}=R,cx=x+w/2,cy=y+h/2,m=Math.min(w,h)/2;
  const T0=P.map(()=>[x+Math.random()*w,y+Math.random()*h]);
  const radii=[.22,.48,.74,1].map(k=>k*m),tot=radii.reduce((a,b)=>a+b,0);
  const T1=P.map((_,i)=>{let u=(i/n)*tot,k=0;while(u>radii[k]&&k<3){u-=radii[k];k++}const a=u/radii[k]*Math.PI*2;return[cx+Math.cos(a)*radii[k],cy+Math.sin(a)*radii[k]]});
  const curve=t=>y+h-(h*.92)/(1+Math.exp(-9*(t-.55)))-h*.04;
  const T2=P.map((_,i)=>{const t=Math.random();const px=x+t*w,py=curve(t);return i%5<3?[px,py+(Math.random()-.5)*4]:[px,py+Math.random()*(y+h-py)]});
  const oc=document.createElement('canvas');oc.width=Math.ceil(w);oc.height=Math.ceil(h);const o=oc.getContext('2d');
  let fs=h*.82;o.font=`800 ${fs}px Archivo, "Arial Black", sans-serif`;let tw=o.measureText('100%').width;if(tw>w*.98){fs*=w*.98/tw;o.font=`800 ${fs}px Archivo, "Arial Black", sans-serif`;tw=o.measureText('100%').width}
  o.fillStyle='#fff';o.textBaseline='middle';o.fillText('100%',(w-tw)/2,h/2);S.txt={font:o.font,x:x+(w-tw)/2,y:y+h/2};
  const data=o.getImageData(0,0,oc.width,oc.height).data,pts=[];const st=Math.max(3,Math.round(Math.sqrt(w*h/n/2.2)));
  for(let yy=0;yy<oc.height;yy+=st)for(let xx=0;xx<oc.width;xx+=st)if(data[(yy*oc.width+xx)*4+3]>128)pts.push([x+xx,y+yy]);
  for(let i=pts.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[pts[i],pts[j]]=[pts[j],pts[i]]}
  const T3=P.map((_,i)=>pts.length?pts[i%pts.length]:[cx,cy]);
  Object.assign(S,{P,T:[T0,T1,T2,T3],curve});
 }
 function drawData(t){
  const {P,T}=S,[s,lt]=stageAt(t);ctx.clearRect(0,0,W,H);const {x,y,w,h}=R;
  ctx.strokeStyle='rgba(255,255,255,.05)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<=6;i++){ctx.moveTo(x,y+h*i/6);ctx.lineTo(x+w,y+h*i/6)}ctx.stroke();
  if(s===1){const cx=x+w/2,cy=y+h/2,m=Math.min(w,h)/2;ctx.strokeStyle='rgba(125,155,255,.35)';ctx.beginPath();ctx.moveTo(cx-m*1.08,cy);ctx.lineTo(cx+m*1.08,cy);ctx.moveTo(cx,cy-m*1.08);ctx.lineTo(cx,cy+m*1.08);ctx.stroke()}
  if(s===2){ctx.strokeStyle='rgba(125,155,255,.5)';ctx.lineWidth=1.5;ctx.beginPath();const k=Math.min(lt/1.6,1);for(let i=0;i<=80*k;i++){const tt=i/80;const px=x+tt*w,py=S.curve(tt);i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.stroke()}
  if(s===3&&S.txt){const a=cl((lt-.8)/1.2)*.08;ctx.fillStyle=`rgba(125,155,255,${a})`;ctx.font=S.txt.font;ctx.textBaseline='middle';ctx.fillText('100%',S.txt.x,S.txt.y);ctx.textBaseline='alphabetic'}
  for(let i=0;i<P.length;i++){const p=P[i],tg=T[s][i];let tx=tg[0],ty=tg[1];
   if(s===0){tx+=Math.sin(t*.7+p.ph)*9;ty+=Math.cos(t*.6+p.ph)*9}
   const k=lt<p.d*.6?.03:.11;p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k;
   ctx.fillStyle=p.hi?'rgba(125,155,255,.95)':'rgba(255,255,255,.72)';const sz=p.hi?2.4:1.7;ctx.fillRect(p.x,p.y,sz,sz)}
 }
 /* ---------- C. 키네틱 타이포 ---------- */
 function initType(){S.blobs=[[.75,.3,'45,91,255'],[.55,.75,'125,155,255'],[.95,.7,'45,91,255']];
  S.kw=[['입지 분석','수급 분석','통계 분석','가격 분석'],['시장 · 상품 분석','SWOT · STP','셀링포인트','분양 전략'],['견본주택 운영','청약 접수','당첨자 · 부적격 검수','계약 체결'],['계약 체결 관리','미계약 해소','분양 목표 달성','100% 분양 완료']]}
 function drawType(t){ctx.clearRect(0,0,W,H);S.blobs.forEach(([bx,by,c],i)=>{const x=W*bx+Math.sin(t*.3+i*2)*W*.06,y=H*by+Math.cos(t*.25+i)*H*.06,r=Math.max(W,H)*(.28+.04*Math.sin(t*.4+i));const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c},.16)`);g.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)});
  ctx.strokeStyle='rgba(255,255,255,.04)';ctx.lineWidth=1;ctx.beginPath();const gs=W<760?48:80;for(let x=0;x<W;x+=gs){ctx.moveTo(x,0);ctx.lineTo(x,H)}for(let y=0;y<H;y+=gs){ctx.moveTo(0,y);ctx.lineTo(W,y)}ctx.stroke();
  const [s,lt]=stageAt(t),D=DUR[s],{x,y,w,h}=R,mob=W<760;
  const fin=Math.min(1,lt/.5),fout=lt>D-.45?(D-lt)/.45:1,al=Math.min(fin,fout);
  const ns=mob?h*.95:h*.9;ctx.font=`800 ${ns}px Archivo, "Arial Black", sans-serif`;ctx.lineWidth=1.2;ctx.strokeStyle=`rgba(125,155,255,${.35*al})`;const num='0'+(s+1),nw=ctx.measureText(num).width;ctx.strokeText(num,x+w-nw,y+ns*.86-(1-ease(fin))*30);
  const fs=mob?17:Math.max(20,Math.min(30,w*.05)),lx=mob?x:x+w*.06,ly=mob?y+h*.2:y+h*.3;
  S.kw[s].forEach((k,i)=>{const ki=cl((lt-.15-i*.18)/.4)*fout;if(ki<=0)return;const yy=ly+i*fs*2.1;
   ctx.font=`700 ${fs*.5}px Archivo, sans-serif`;ctx.fillStyle=`rgba(125,155,255,${ki})`;ctx.fillText('0'+(i+1),lx,yy-fs*.1+(1-ki)*14);
   ctx.font=`700 ${fs}px Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;ctx.fillStyle=`rgba(255,255,255,${ki*(i===3?1:.88)})`;ctx.fillText(k,lx+fs*1.4,yy+(1-ki)*14);
   ctx.strokeStyle=`rgba(255,255,255,${.12*ki})`;ctx.beginPath();ctx.moveTo(lx,yy+fs*.75);ctx.lineTo(lx+(mob?w*.6:w*.5)*ki,yy+fs*.75);ctx.stroke()})}

 const fns={data:[initData,drawData],topo:[initTopo,drawTopo],type:[initType,drawType]}[type];
 function init(){fns[0]()}
 resize();let rt;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(resize,150)}).observe(host);
 function frame(t){const [s]=stageAt(t);if(s!==stage){stage=s;opt.onStage&&opt.onStage(s)}fns[1](t)}
 const still=ft=>{if(type==='data'){for(let k=0;k<200;k++)frame(Math.max(0,ft-(200-k)/60))}frame(ft)};
 if(fixed!==null){S.after=()=>still(+fixed);still(+fixed);return}
 if(RM){const ft=TOTAL-.6;S.after=()=>still(ft);still(ft);return}
 loopOn(host,frame,TOTAL);
}

/* 서브페이지 배너용: 지형도 + 사업지 핀 + 느린 레이더 */
function ambient(host,opt={}){
 const cv=canvasIn(host),ctx=cv.getContext('2d');let W,H,dpr,oc,pin,pts;
 const fr=opt.pin||[.74,.46];
 function resize(){const r=host.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
  pin=[W*(W<760?(opt.mpin??.78):fr[0]),H*fr[1]];oc=contours(W,H,dpr,pin,1.1);const M=Math.min(W,H);
  pts=Array.from({length:10},()=>{const a=Math.random()*6.28,r=(.35+Math.random()*.65)*M*.5;return[pin[0]+Math.cos(a)*r,pin[1]+Math.sin(a)*r*.8,(a+Math.PI*4)%(Math.PI*2)]});draw(1.2)}
 function draw(t){ctx.clearRect(0,0,W,H);const dx=Math.sin(t*.12)*10,dy=Math.cos(t*.1)*6;ctx.drawImage(oc,dx,dy,W,H);const px=pin[0]+dx,py=pin[1]+dy,M=Math.min(W,H);
  const a=(t*.9)%(Math.PI*2);
  if(ctx.createConicGradient){const g=ctx.createConicGradient(a-.9,px,py);g.addColorStop(0,'rgba(125,155,255,0)');g.addColorStop(.14,'rgba(125,155,255,.22)');g.addColorStop(.145,'rgba(125,155,255,0)');g.addColorStop(1,'rgba(125,155,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,M*.6,0,6.28);ctx.fill()}
  ctx.setLineDash([4,6]);ctx.strokeStyle='rgba(125,155,255,.28)';ctx.lineWidth=1;[.2,.38].forEach(k=>{ctx.beginPath();ctx.arc(px,py,M*k,0,6.28);ctx.stroke()});ctx.setLineDash([]);
  pts.forEach(([x,y,pa])=>{const d=((a+Math.PI/2-pa)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);const al=Math.max(.22,1-d/1.8);ctx.fillStyle=`rgba(255,255,255,${al})`;ctx.beginPath();ctx.arc(x+dx,y+dy,2.3+Math.max(0,1-d/1.8)*2,0,6.28);ctx.fill()});
  for(let i=0;i<2;i++){const q=((t*.5+i*.5)%1);ctx.strokeStyle=`rgba(125,155,255,${.5*(1-q)})`;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(px,py,8+q*46,0,6.28);ctx.stroke()}
  const glow=ctx.createRadialGradient(px,py,0,px,py,34);glow.addColorStop(0,'rgba(45,91,255,.55)');glow.addColorStop(1,'rgba(45,91,255,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(px,py,34,0,6.28);ctx.fill();
  ctx.fillStyle='#2d5bff';ctx.beginPath();ctx.arc(px,py,7,0,6.28);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}
 resize();let rt;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(resize,150)}).observe(host);
 if(RM)return;loopOn(host,draw,1e6);
}

/* 사업영역 배너: 여러 갈래의 수요 흐름이 한 지점(분양 완료)으로 모이는 입자 흐름 */
function flow(host){
 const cv=canvasIn(host),c=cv.getContext('2d');let W,H,dpr,lanes,P,node;
 function resize(){const r=host.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';c.setTransform(dpr,0,0,dpr,0,0);
  const mob=W<760;node=mob?[W*.8,H*.34]:[W*.8,H*.5];const n=mob?7:11;
  lanes=Array.from({length:n},(_,i)=>{const y0=H*(.08+.84*i/(n-1));return[[W*(mob?.0:.34),y0],[W*(mob?.35:.55),y0],[W*.68,node[1]+(y0-node[1])*.25],node]});
  P=Array.from({length:mob?140:260},()=>({l:Math.random()*n|0,u:Math.random(),s:.05+Math.random()*.07,z:Math.random()}));draw(0)}
 const bz=(L,u)=>{const v=1-u;return[v*v*v*L[0][0]+3*v*v*u*L[1][0]+3*v*u*u*L[2][0]+u*u*u*L[3][0],v*v*v*L[0][1]+3*v*v*u*L[1][1]+3*v*u*u*L[2][1]+u*u*u*L[3][1]]};
 let last=0;
 function draw(t){const dt=Math.min(.05,t-last);last=t;c.clearRect(0,0,W,H);
  c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=1;lanes.forEach(L=>{c.beginPath();for(let i=0;i<=40;i++){const[x,y]=bz(L,i/40);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()});
  [.25,.5,.75].forEach(k=>{const[x]=bz(lanes[0],k);c.setLineDash([3,6]);c.strokeStyle='rgba(125,155,255,.12)';c.beginPath();c.moveTo(x,H*.06);c.lineTo(x,H*.94);c.stroke();c.setLineDash([])});
  P.forEach(p=>{if(!RM)p.u+=p.s*dt;if(p.u>1){p.u=0;p.l=Math.random()*lanes.length|0}const[x,y]=bz(lanes[p.l],p.u),hot=p.u>.62;
   for(let k=3;k>=0;k--){const[tx,ty]=bz(lanes[p.l],Math.max(0,p.u-k*.012));c.fillStyle=hot?`rgba(125,155,255,${(.9-k*.2)*(.5+p.z*.5)})`:`rgba(255,255,255,${(.6-k*.14)*(.4+p.z*.6)})`;c.fillRect(tx-1,ty-1,2+(k?0:.6),2+(k?0:.6))}});
  const[nx,ny]=node,g=c.createRadialGradient(nx,ny,0,nx,ny,90);g.addColorStop(0,'rgba(45,91,255,.55)');g.addColorStop(1,'rgba(45,91,255,0)');c.fillStyle=g;c.beginPath();c.arc(nx,ny,90,0,6.283);c.fill();
  for(let i=0;i<2;i++){const q=((t*.45+i*.5)%1);c.strokeStyle=`rgba(125,155,255,${.55*(1-q)})`;c.lineWidth=1.4;c.beginPath();c.arc(nx,ny,14+q*60,0,6.283);c.stroke()}
  c.fillStyle='#2d5bff';c.beginPath();c.arc(nx,ny,12,0,6.283);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke()}
 resize();let rt;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(resize,150)}).observe(host);
 if(RM)return;loopOn(host,draw,1e6);
}
window.WenewHero={mount,ambient,flow,DUR,N_ST,TOTAL,STEP:3};
})();
