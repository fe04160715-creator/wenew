/* WENEW 메인 스토리 — 스크롤에 따라 데이터 입자가 5개 장면으로 변합니다.
   0 히어로(데이터 웨이브) · 1 수요 탐색 · 2 전략 매트릭스 · 3 고객 퍼널 · 4 세대 배치표(100% 분양)
   WenewStory.mount({section, host, onScene(i), onProgress(i,q)})   ?s=장면&q=진행 으로 고정(검수용) */
(function(){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=x=>x<.5?4*x*x*x:1-((-2*x+2)**3)/2;
const out=x=>1-(1-x)**3;
const back=x=>{const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
const BLUE=[45,91,255],LB=[125,155,255],WH=[255,255,255];
const FONT='Paperlogy, "Malgun Gothic", sans-serif',EN='Paperlogy, sans-serif';
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function rnd(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

function mount(o){
 const {section,host}=o,cv=document.createElement('canvas');host.appendChild(cv);const c=cv.getContext('2d');
 let W=0,H=0,dpr=1,mob=false,R,N=0,P=[],L={},scene=-1,q=0,tc=0,last=performance.now(),ptr=null;
 const qs=new URLSearchParams(location.search),fixS=qs.get('s'),fixQ=qs.get('q');

 function layout(){
  const r=host.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;mob=W<900;
  cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';c.setTransform(dpr,0,0,dpr,0,0);
  R=mob?{x:W*.06,y:H*.1,w:W*.88,h:H*.42}:{x:W*.47,y:H*.17,w:Math.min(W*.46,820),h:H*.68};
  if(!mob)R.x=Math.max(R.x,W*.95-R.w);R.cx=R.x+R.w/2;R.cy=R.y+R.h/2;
  const C=mob?36:64,RW=mob?24:24,n=C*RW;
  if(P.length!==n){const g=rnd(7);P=Array.from({length:n},(_,i)=>({i,r1:g(),r2:g(),r3:g(),r4:g(),r5:g(),x:W*g(),y:H*g(),w:1.5,h:1.5,cr:255,cg:255,cb:255,ca:0}))}
  N=n;L.C=C;L.RW=RW;build();
 }
 /* ---------- 장면별 정적 배치 계산 ---------- */
 function build(){
  // 1 수요 탐색
  const rx=R.w*.46,ry=R.h*.42,cen=[[.2,-.14],[-.26,.16],[.24,.26]];
  L.hot=cen.map(([a,b])=>[R.cx+a*rx,R.cy+b*ry]);
  L.s1=P.map(p=>{if(p.r1<.42){const k=p.r2<.5?0:p.r2<.78?1:2,s=(k?.075:.095)*rx,m=Math.sqrt(-2*Math.log(p.r3+1e-6))*s,a=p.r4*6.283;return[L.hot[k][0]+Math.cos(a)*m,L.hot[k][1]+Math.sin(a)*m*.85,k]}
   const a=p.r3*6.283,d=Math.sqrt(p.r4)*(1+.08*Math.sin(5*a));return[R.cx+Math.cos(a)*rx*d,R.cy+Math.sin(a)*ry*d,-1]});
  // 2 전략 매트릭스
  const Lw=R.w*(mob?.17:.15),Hh=mob?28:40,cw=(R.w-Lw)/4,ch=(R.h-Hh)/4,gx=6,gy=5,sp=Math.min(cw*.7/gx,ch*.66/gy);L.ds=Math.max(2.4,sp*.5);
  L.mx={Lw,Hh,cw,ch,x0:R.x+Lw,y0:R.y+Hh,sp};
  const VAL=[3,5,4,2,4,3,5,4,5,4,3,5,2,4,4,3];
  L.s2=P.map((p,i)=>{if(i<480){const cidx=i/30|0,j=i%30,col=cidx%4,row=cidx/4|0,dx=j%gx,dy=j/gx|0;
    const bx=L.mx.x0+col*cw+cw/2-(gx-1)*sp/2,by=L.mx.y0+row*ch+ch/2+(gy-1)*sp/2;return[bx+dx*sp,by-dy*sp,col,dy<VAL[cidx]]}
   return[R.x+p.r3*R.w,R.y+p.r4*R.h,-1,false]});
  // 4 세대 배치표
  const B=3,F=mob?14:18,U=4,T=B*F*U,g=R.w*.07,bw=(R.w-2*g)/B,ucw=bw/U,top=R.y+(mob?44:78),base=R.y+R.h-(mob?26:34),uch=(base-top)/F;
  L.u={B,F,U,T,g,bw,ucw,uch,base,top,w:ucw*.78,h:uch*.7};
  const perm=Array.from({length:T},(_,i)=>i),gr=rnd(11);for(let i=T-1;i>0;i--){const j=gr()*(i+1)|0;[perm[i],perm[j]]=[perm[j],perm[i]]}
  const lastI=1*F*U+(F-4)*U+2,rank=new Array(T);perm.forEach((u,k)=>rank[u]=k);const lr=rank[lastI];rank.forEach((v,u)=>{if(v>lr)rank[u]=v-1});rank[lastI]=T-1;
  L.rank=rank;L.lastI=lastI;
  L.s4=P.map((p,i)=>{if(i<T){const b=i/(F*U)|0,rem=i%(F*U),f=rem/U|0,u=rem%U;return[R.x+b*(bw+g)+u*ucw+ucw/2,base-f*uch-uch/2]}return[R.x+p.r3*R.w,base+6+p.r4*10]});
 }
 /* ---------- 프레임 ---------- */
 function targets(t){
  const out=new Array(N);
  if(scene===0){const C=L.C,RW=L.RW,cx=mob?W*.5:W*.66;
   for(const p of P){const col=p.i%C,row=p.i/C|0,z=row/(RW-1),hw=lerp(mob?W*.9:W*.5,mob?W*.36:W*.24,z),
     by=mob?lerp(H*.52,H*.1,Math.pow(z,.85)):lerp(H*1.04,H*.26,Math.pow(z,.85)),A=lerp(H*(mob?.05:.07),H*.02,z);
    let x=cx+(col/(C-1)-.5)*2*hw,y=by-A*(Math.sin(col*.24+t*.8+row*.35)+.5*Math.sin(col*.1-t*.5+row*.2));
    if(ptr&&!RM){const dx=x-ptr[0],dy=y-ptr[1],d2=dx*dx+dy*dy;y-=Math.exp(-d2/9000)*26}
    const hi=p.r5<.05,s=lerp(2.8,1,z);let a=lerp(.85,.18,z);if(!mob)a*=cl((x-W*.36)/(W*.16));out[p.i]=[x,y,s,s,hi?LB:WH,hi?Math.min(1,a*1.25):a]}}
  else if(scene===1){for(const p of P){const[x,y,k]=L.s1[p.i];const heat=k<0?0:cl((q-[.36,.5,.62][k])/.14);const wob=RM?0:Math.sin(t*1.4+p.r5*6)*1.2;
    out[p.i]=k<0?[x+wob,y,2,2,WH,.32]:[x+wob,y+wob,2.5,2.5,heat>0?BLUE:WH,lerp(.4,1,heat)]}}
  else if(scene===2){for(const p of P){const[x,y,col,v]=L.s2[p.i];if(col<0){out[p.i]=[x,y,1,1,WH,0];continue}
    const f=cl((q-(.08+col*.2))/.12);out[p.i]=[x,y,L.ds,L.ds,v&&f>0?BLUE:WH,v?lerp(.24,1,f):lerp(.08,.16,f)]}}
  else if(scene===3){const x0=R.x,fw=R.w*.8,hh=R.h*.42,cy=R.cy,nx=R.x+R.w*.93,hf=u=>hh*(1-.74*Math.pow(u,.85));
   for(const p of P){const ds=p.r3<.4?1:p.r3<.68?2:p.r3<.87?3:4,sp=.05+.03*p.r4,v=p.r2*2-1,u=(p.r1+(RM?.4:t*sp))%1;
    if(ds<4&&u>ds*.25){const ub=ds*.25,dd=u-ub,x=x0+ub*fw+dd*R.w*.12,y=cy+v*hf(ub)*.9+Math.pow(dd*7,2)*R.h*.06;out[p.i]=[x,y,1.8,1.8,WH,Math.max(0,.45-dd*3.2)];continue}
    let x=x0+u*fw,y=cy+v*hf(u)*.9,col=u>.74?BLUE:WH,a=u>.74?.95:.55;
    if(u>.9){const k=(u-.9)/.1;x=lerp(x,nx,ease(k));y=lerp(y,cy,ease(k));a=.95*(1-k*.4)}
    out[p.i]=[x,y,u>.74?2.4:1.9,u>.74?2.4:1.9,col,a]}}
  else if(scene===4){const U=L.u,sold=soldCount();
   for(const p of P){const[x,y]=L.s4[p.i];if(p.i>=U.T){out[p.i]=[x,y,1.2,1.2,WH,0];continue}
    const rk=L.rank[p.i],isS=rk<sold,fresh=isS&&rk>=sold-10,isLast=p.i===L.lastI;
    let col=isS?(fresh?LB:BLUE):WH,a=isS?.95:.12;if(isLast&&!isS){col=WH;a=.45+.45*Math.abs(Math.sin(t*4))}
    out[p.i]=[x,y,U.w,U.h,col,a]}}
  return out;
 }
 function soldCount(){const T=L.u.T;return q<.8?Math.floor(ease(cl(q/.8))*(T-1)):q<.9?T-1:T}

 function overlay(t){const A=RM?1:cl((performance.now()-tc)/700);if(A<=0)return;c.save();c.globalAlpha=A;
  if(scene===1)ov1(t);if(scene===2)ov2(t);if(scene===3)ov3(t);if(scene===4)ov4(t);c.restore()}
 function label(x,y,txt,size,color,align='left',font=FONT,w=700){c.font=`${w} ${size}px ${font}`;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(txt,x,y)}
 function ov1(t){
  // 분석 칩 4개
  const names=['지역','경쟁','수요','구매력'],th=[.08,.2,.32,.44],cw=mob?84:128,chh=mob?34:52,pos=[[R.x,R.y],[R.x+R.w-cw,R.y],[R.x,R.y+R.h-chh],[R.x+R.w-cw,R.y+R.h-chh]];
  names.forEach((n,k)=>{const[x,y]=pos[k],d=cl((q-th[k])/.08);rr(c,x,y,cw,chh,8);c.fillStyle='rgba(12,16,26,.82)';c.fill();c.strokeStyle=d>0?`rgba(45,91,255,${.4+.6*d})`:'rgba(255,255,255,.14)';c.lineWidth=1;c.stroke();
   label(x+12,y+(mob?17:18),n+' 분석',mob?11:13,d>0?'#fff':'#8a93a3');
   if(!mob){for(let b=0;b<6;b++){const bh=[.4,.7,.5,.9,.6,.8][(b+k)%6]*14*(.3+.7*d);c.fillStyle=d>0?'rgba(125,155,255,.9)':'rgba(255,255,255,.18)';c.fillRect(x+12+b*9,y+chh-10-bh,5,bh)}}
   if(d>0){const cx=x+cw-(mob?14:18),cy=y+(mob?17:18),r=(mob?6:8)*back(d);c.fillStyle='#2d5bff';c.beginPath();c.arc(cx,cy,r,0,6.283);c.fill();c.strokeStyle='#fff';c.lineWidth=1.6;c.beginPath();c.moveTo(cx-r*.4,cy);c.lineTo(cx-r*.1,cy+r*.3);c.lineTo(cx+r*.4,cy-r*.3);c.stroke()}});
  // 수요 밀집 구간 표시
  const k=cl((q-.68)/.18);if(k>0){const[hx,hy]=L.hot[0],rad=R.w*.12*out(k);
   c.strokeStyle='rgba(125,155,255,.9)';c.lineWidth=1.5;c.setLineDash([5,5]);c.beginPath();c.arc(hx,hy,rad,0,6.283);c.stroke();c.setLineDash([]);
   for(let i=0;i<2;i++){const ph=((t*.6+i*.5)%1);c.strokeStyle=`rgba(125,155,255,${.5*(1-ph)*k})`;c.beginPath();c.arc(hx,hy,rad*(1+ph*.6),0,6.283);c.stroke()}
   c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1;c.beginPath();c.moveTo(hx+rad*.7,hy-rad*.7);c.lineTo(hx+rad*1.25,hy-rad*1.25);c.lineTo(hx+rad*1.25+40,hy-rad*1.25);c.stroke();
   c.font=`700 ${mob?12:14}px ${FONT}`;const tw=c.measureText('핵심 수요 발견').width+22,tx=Math.min(hx+rad*1.25+46,W-tw-8),ty=hy-rad*1.25;
   rr(c,tx-6,ty-14,tw,28,14);c.fillStyle='#2d5bff';c.fill();label(tx+5,ty+1,'핵심 수요 발견',mob?12:14,'#fff')}
 }
 function ov2(){const M=L.mx,heads=['타깃','가격','조직','마케팅'],rows=['59㎡','74㎡','84㎡','101㎡'];
  c.strokeStyle='rgba(255,255,255,.08)';c.lineWidth=1;c.beginPath();
  for(let i=0;i<=4;i++){c.moveTo(M.x0+i*M.cw,R.y+M.Hh*.2);c.lineTo(M.x0+i*M.cw,R.y+R.h);c.moveTo(R.x,M.y0+i*M.ch);c.lineTo(R.x+R.w,M.y0+i*M.ch)}c.stroke();
  heads.forEach((h,i)=>{const f=cl((q-(.08+i*.2))/.12),x=M.x0+i*M.cw+M.cw/2;label(x,R.y+M.Hh*.45,h,mob?12:15,f>0?'#fff':'#6b7383','center');
   if(f>0){c.fillStyle='#2d5bff';c.fillRect(x-M.cw*.3,R.y+M.Hh*.85,M.cw*.6*out(f),2)}});
  rows.forEach((r,i)=>label(R.x+4,M.y0+i*M.ch+M.ch/2,r,mob?11:14,'#9aa1ab','left',EN,700));
  const d=cl((q-.9)/.08);if(d>0){c.strokeStyle=`rgba(45,91,255,${.9*d})`;c.lineWidth=1.5;rr(c,M.x0-6,M.y0-6,M.cw*4+12,M.ch*4+12,6);c.stroke();
   c.font=`700 ${mob?11:13}px ${FONT}`;const tw=c.measureText('판매 전략 설계 완료').width+24;const by2=mob?M.y0+M.ch*4+10:M.y0-20;rr(c,M.x0+M.cw*4-tw+6,by2,tw,26,13);c.fillStyle='#2d5bff';c.fill();label(M.x0+M.cw*4-tw+18,by2+14,'판매 전략 설계 완료',mob?11:13,'#fff')}
 }
 function ov3(t){const x0=R.x,fw=R.w*.8,hh=R.h*.42,cy=R.cy,hf=u=>hh*(1-.74*Math.pow(u,.85)),nx=R.x+R.w*.93;
  c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1;[1,-1].forEach(sg=>{c.beginPath();for(let i=0;i<=40;i++){const u=i/40;const x=x0+u*fw,y=cy+sg*hf(u);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()});
  const st=['사전영업','견본주택','청약','계약'],act=Math.min(3,Math.floor(q*4.2));
  st.forEach((s,i)=>{const u=i*.25+.125,x=x0+u*fw;if(i>0){c.setLineDash([3,5]);c.strokeStyle='rgba(255,255,255,.16)';c.beginPath();c.moveTo(x0+i*.25*fw,cy-hh-8);c.lineTo(x0+i*.25*fw,cy+hh+8);c.stroke();c.setLineDash([])}
   const on=i<=act;label(x,cy-hh-(mob?14:22),'0'+(i+1),mob?10:12,on?'#7d9bff':'#4d5565','center',EN,800);label(x,cy-hh-(mob?1:4),s,mob?11:14,on?'#fff':'#6b7383','center')});
  const g=c.createRadialGradient(nx,cy,0,nx,cy,R.w*.09);g.addColorStop(0,'rgba(45,91,255,.6)');g.addColorStop(1,'rgba(45,91,255,0)');c.fillStyle=g;c.beginPath();c.arc(nx,cy,R.w*.09,0,6.283);c.fill();
  const ph=(t*.8)%1;c.strokeStyle=`rgba(125,155,255,${.6*(1-ph)})`;c.lineWidth=1.5;c.beginPath();c.arc(nx,cy,14+ph*30,0,6.283);c.stroke();
  c.fillStyle='#2d5bff';c.beginPath();c.arc(nx,cy,mob?16:22,0,6.283);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
  label(nx,cy+1,'계약',mob?10:13,'#fff','center');
 }
 function ov4(t){const U=L.u,sold=soldCount(),pct=sold/U.T*100,done=cl((q-.9)/.06);
  ['101동','102동','103동'].forEach((d,b)=>label(R.x+b*(U.bw+U.g)+U.bw/2,U.base+(mob?14:20),d,mob?11:13,'#8a93a3','center'));
  c.strokeStyle='rgba(255,255,255,.12)';c.beginPath();c.moveTo(R.x-10,U.base+4);c.lineTo(R.x+R.w+10,U.base+4);c.stroke();
  // 상단 현황
  const yS=R.y+(mob?14:22);label(R.x,yS-(mob?0:4),'계약률',mob?11:13,'#8a93a3');
  c.font=`800 ${mob?24:40}px ${EN}`;c.textAlign='left';c.textBaseline='middle';c.fillStyle='#fff';const ptxt=(pct>=100?'100':pct.toFixed(1))+'%';c.fillText(ptxt,R.x+(mob?44:58),yS+(mob?0:4));
  const rem=U.T-sold;const rx2=R.x+R.w;label(rx2,yS-(mob?0:4),rem>0?'잔여 세대':'잔여 세대 없음',mob?11:13,'#8a93a3','right');
  c.font=`800 ${mob?20:30}px ${EN}`;c.textAlign='right';c.fillStyle=rem===1?'#ffb547':'#fff';c.fillText(rem>0?String(rem):'0',rx2-(mob?62:96),yS+(mob?0:4));
  // 마지막 1세대
  const li=L.lastI,[lx,ly]=L.s4[li];
  if(sold===U.T-1){const pr=(t*1.6)%1;c.strokeStyle=`rgba(255,181,71,${1-pr})`;c.lineWidth=1.5;c.strokeRect(lx-U.w/2-3-pr*8,ly-U.h/2-3-pr*8,U.w+6+pr*16,U.h+6+pr*16);
   c.font=`700 ${mob?11:13}px ${FONT}`;const tw=c.measureText('마지막 1세대').width+20,tx=Math.min(lx+U.w,R.x+R.w-tw),ty=ly-U.h-18;rr(c,tx,ty-12,tw,24,12);c.fillStyle='#ffb547';c.fill();label(tx+10,ty,'마지막 1세대',mob?11:13,'#1a1306')}
  if(done>0){const b=back(done),cx=R.cx,cy=U.top+(U.base-U.top)*.46,w=(mob?150:240)*b,h=(mob?40:60)*b;
   const g=c.createRadialGradient(cx,cy,0,cx,cy,R.w*.5);g.addColorStop(0,`rgba(45,91,255,${.25*done})`);g.addColorStop(1,'rgba(45,91,255,0)');c.fillStyle=g;c.fillRect(R.x,R.y,R.w,R.h);
   for(let i=0;i<2;i++){const ph=((t*.6+i*.5)%1);c.strokeStyle=`rgba(125,155,255,${.45*(1-ph)*done})`;c.lineWidth=1.5;rr(c,cx-w/2-ph*30,cy-h/2-ph*30,w+ph*60,h+ph*60,(h+ph*60)/2);c.stroke()}
   rr(c,cx-w/2,cy-h/2,w,h,h/2);c.fillStyle='#2d5bff';c.fill();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=1.5;c.stroke();
   const r=h*.3,ix=cx-w/2+h*.5;c.fillStyle='#fff';c.beginPath();c.arc(ix,cy,r,0,6.283);c.fill();c.strokeStyle='#2d5bff';c.lineWidth=Math.max(2,r*.28);c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(ix-r*.45,cy);c.lineTo(ix-r*.1,cy+r*.35);c.lineTo(ix+r*.45,cy-r*.35);c.stroke();
   label(ix+r+ (mob?8:12),cy+1,'100% 분양 완료',(mob?14:21)*Math.min(1,b),'#fff','left',FONT,800)}
 }
 /* ---------- 루프 ---------- */
 function setScene(s){if(s!==scene){scene=s;tc=performance.now();o.onScene&&o.onScene(s)}}
 function readScroll(){const r=section.getBoundingClientRect(),tot=r.height-innerHeight,pr=cl(-r.top/Math.max(1,tot)),f=Math.min(pr*5,4.9999);
  setScene(Math.floor(f));q=f-Math.floor(f);if(scene===0)q=cl(q);o.onProgress&&o.onProgress(scene,q,pr)}
 /* 자동 재생: 장면별 시간(초) — 마지막 장면은 완료 후 잠시 머문 뒤 처음으로 */
 const AD=o.auto||null,AS=AD?AD.reduce((a,d,i)=>(a.push((a[i]||0)+d),a),[0]):null,ATOT=AD?AS[AD.length]:0;let t0=performance.now(),pz=0;
 function readClock(now){const el=((now-t0)/1000)%ATOT;let s=0;while(s<AD.length-1&&el>=AS[s+1])s++;
  const d=AD[s],x=(el-AS[s])/d;setScene(s);q=s===AD.length-1?cl(x/.72):cl(x/.9);o.onProgress&&o.onProgress(scene,q,el/ATOT)}
 function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
  if(fixS===null)AD?readClock(now):readScroll();
  const T=targets(t),kb=RM?1:1-Math.pow(1-.11,dt*60),kc=RM?1:1-Math.pow(1-.15,dt*60),since=(now-tc)/1000;
  c.clearRect(0,0,W,H);
  for(const p of P){const tg=T[p.i];if(!tg)continue;const k=since>p.r5*.45?kb:kb*.12;
   p.x+=(tg[0]-p.x)*k;p.y+=(tg[1]-p.y)*k;p.w+=(tg[2]-p.w)*k;p.h+=(tg[3]-p.h)*k;
   p.cr+=(tg[4][0]-p.cr)*kc;p.cg+=(tg[4][1]-p.cg)*kc;p.cb+=(tg[4][2]-p.cb)*kc;p.ca+=(tg[5]-p.ca)*kc;
   if(p.ca<.01)continue;c.fillStyle=`rgba(${p.cr|0},${p.cg|0},${p.cb|0},${p.ca.toFixed(3)})`;
   if(p.w>3.2){rr(c,p.x-p.w/2,p.y-p.h/2,p.w,p.h,Math.min(2,p.w*.15));c.fill()}else c.fillRect(p.x-p.w/2,p.y-p.h/2,p.w,p.h)}
  overlay(t);
 }
 let raf,run=true;const loop=now=>{if(!run)return;frame(now);raf=requestAnimationFrame(loop)};
 layout();let rt;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(layout,120)}).observe(host);
 host.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();ptr=[e.clientX-b.left,e.clientY-b.top]});host.addEventListener('pointerleave',()=>ptr=null);
 if(fixS!==null){setScene(+fixS);q=+(fixQ||.5);o.onProgress&&o.onProgress(scene,q,0);tc=-1e9;
  const T=targets(3);for(const p of P){const tg=T[p.i];p.x=tg[0];p.y=tg[1];p.w=tg[2];p.h=tg[3];[p.cr,p.cg,p.cb]=tg[4];p.ca=tg[5]}}
 new IntersectionObserver(e=>{const was=run;run=e[0].isIntersecting;const n=performance.now();if(!run&&was)pz=n;if(run){if(!was&&pz)t0+=n-pz;last=n;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}}).observe(section);
 document.addEventListener('visibilitychange',()=>{const n=performance.now();if(document.hidden)pz=n;else if(pz){t0+=n-pz;pz=0}});
 raf=requestAnimationFrame(loop);
 return {goto(s){if(AD){t0=performance.now()-AS[s]*1000;return}const r=section.getBoundingClientRect(),top=scrollY+r.top,tot=r.height-innerHeight;scrollTo({top:top+tot*((s+.02)/5),behavior:RM?'auto':'smooth'})}};
}
window.WenewStory={mount};
})();
