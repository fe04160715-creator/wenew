/* WENEW hero film — 분양계약서 작성·서명·날인·키 전달 장면 (SVG, 13초 루프)
   사용: WenewFilm.mount(element, {onCaption(i)})  /  렌더링용: ?t=초 로 특정 시점 고정 */
(function(){
const NS='http://www.w3.org/2000/svg';
const T=13;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const ease=x=>x<.5?4*x*x*x:1-((-2*x+2)**3)/2;
const out=x=>1-(1-x)**3;

const SIG='M0 40 C 10 6, 26 -4, 30 22 S 26 60, 40 40 S 60 2, 70 26 S 74 58, 88 38 C 96 26, 104 18, 110 30 S 116 50, 128 36 C 140 22, 150 30, 156 40 C 166 54, 178 30, 192 26 C 206 22, 214 40, 236 34';

const markup=`
<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="${NS}" aria-hidden="true">
 <defs>
  <radialGradient id="wbg" cx="64%" cy="44%" r="70%"><stop offset="0" stop-color="#2b241c"/><stop offset=".45" stop-color="#15120f"/><stop offset="1" stop-color="#070708"/></radialGradient>
  <linearGradient id="wdesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1511" stop-opacity="0"/><stop offset="1" stop-color="#0d0b09"/></linearGradient>
  <linearGradient id="wpaper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf8f2"/><stop offset="1" stop-color="#ece5d8"/></linearGradient>
  <linearGradient id="wgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dfa6"/><stop offset=".5" stop-color="#c79b4b"/><stop offset="1" stop-color="#8e6a2c"/></linearGradient>
  <linearGradient id="wbarrel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3d44"/><stop offset=".35" stop-color="#121418"/><stop offset="1" stop-color="#050506"/></linearGradient>
  <linearGradient id="wsweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff2d6" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <filter id="wshadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22"/></filter>
  <filter id="wsoft"><feGaussianBlur stdDeviation="2.2"/></filter>
  <filter id="wink"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.5"/><feComposite in="SourceGraphic" operator="in"/></filter>
  <clipPath id="wc0"><rect id="wr0" x="0" y="-30" width="0" height="44"/></clipPath>
  <clipPath id="wc1"><rect id="wr1" x="0" y="-30" width="0" height="44"/></clipPath>
  <clipPath id="wc2"><rect id="wr2" x="0" y="-30" width="0" height="44"/></clipPath>
  <clipPath id="wc3"><rect id="wr3" x="0" y="-30" width="0" height="44"/></clipPath>
 </defs>
 <rect width="1600" height="900" fill="url(#wbg)"/>
 <g opacity=".5">${Array.from({length:9},(_,i)=>`<line x1="${i*200-100}" y1="900" x2="${i*200+300}" y2="0" stroke="#fff" stroke-opacity=".018" stroke-width="60"/>`).join('')}</g>
 <rect y="520" width="1600" height="380" fill="url(#wdesk)"/>
 <g id="wcam">
  <ellipse cx="1130" cy="500" rx="400" ry="430" fill="#ffdca0" opacity=".05"/>
  <g id="wpaperG" transform="translate(1130 470) rotate(-7) scale(.8)">
   <rect x="-270" y="-360" width="560" height="760" fill="#000" opacity=".7" filter="url(#wshadow)" transform="translate(26 34)"/>
   <rect x="-280" y="-380" width="560" height="760" fill="url(#wpaper)"/>
   <rect x="-262" y="-362" width="524" height="724" fill="none" stroke="#c7a866" stroke-width="1.2" opacity=".55"/>
   <text x="0" y="-318" text-anchor="middle" font-family="Archivo,Pretendard,sans-serif" font-size="11" letter-spacing="6" fill="#a8823c">WENEW · PREMIUM RESIDENCE</text>
   <text x="0" y="-272" text-anchor="middle" font-family="'Noto Serif KR',serif" font-weight="700" font-size="36" fill="#1b1d22">아파트 공급계약서</text>
   <line x1="-210" x2="210" y1="-248" y2="-248" stroke="#1b1d22" stroke-width="1.4"/>
   <line x1="-210" x2="210" y1="-243" y2="-243" stroke="#1b1d22" stroke-width=".5"/>
   ${['단 지 명','동 · 호 수','공급면적','계 약 일'].map((l,i)=>`
   <g transform="translate(-210 ${-196+i*52})">
    <rect x="0" y="-26" width="420" height="44" fill="none" stroke="#d6cdbb" stroke-width="1"/>
    <rect x="0" y="-26" width="118" height="44" fill="#efe8da"/>
    <text x="59" y="2" text-anchor="middle" font-family="'Noto Serif KR',serif" font-size="15" fill="#5b5547">${l}</text>
    <g clip-path="url(#wc${i})"><g transform="translate(136 0)"><text x="0" y="3" font-family="'Noto Serif KR',serif" font-weight="600" font-size="17" fill="#1b1d22">${['위뉴 프리미어 레지던스','101동 2301호','전용 84.98㎡','2026년 12월 14일'][i]}</text></g></g>
   </g>`).join('')}
   ${Array.from({length:7},(_,i)=>`<rect x="-210" y="${30+i*20}" width="${[420,396,410,360,418,300,388][i]}" height="5" rx="2.5" fill="#cfc6b4" opacity=".8"/>`).join('')}
   <text x="-210" y="218" font-family="'Noto Serif KR',serif" font-size="13.5" fill="#5b5547">위 계약 내용을 확인하고 계약을 체결합니다.</text>
   <text x="-210" y="296" font-family="'Noto Serif KR',serif" font-size="16" fill="#1b1d22">계 약 자</text>
   <line x1="-120" x2="150" y1="304" y2="304" stroke="#1b1d22" stroke-width="1"/>
   <circle cx="200" cy="292" r="30" fill="none" stroke="#b9a98a" stroke-width="1" stroke-dasharray="3 4"/>
   <text x="200" y="298" text-anchor="middle" font-family="'Noto Serif KR',serif" font-size="15" fill="#b9a98a">(인)</text>
   <path id="wsig" d="${SIG}" transform="translate(-100 258)" fill="none" stroke="#1d2a5c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
   <g id="wseal" transform="translate(200 292)" opacity="0">
    <g filter="url(#wink)">
     <circle r="31" fill="none" stroke="#c2261f" stroke-width="4.5"/>
     <circle r="24" fill="none" stroke="#c2261f" stroke-width="1.5"/>
     <text y="9" text-anchor="middle" font-family="'Noto Serif KR',serif" font-weight="900" font-size="25" fill="#c2261f">印</text>
    </g>
   </g>
   <circle id="wripple" cx="200" cy="292" r="30" fill="none" stroke="#c2261f" stroke-width="2" opacity="0"/>
  </g>
  <g id="wkey" opacity="0">
   <ellipse cx="0" cy="40" rx="120" ry="16" fill="#000" opacity=".55" filter="url(#wshadow)"/>
   <g transform="rotate(-18)">
    <circle cx="-70" cy="0" r="34" fill="none" stroke="url(#wgold)" stroke-width="14"/>
    <rect x="-38" y="-7" width="150" height="14" rx="4" fill="url(#wgold)"/>
    <path d="M78 7 v16 h10 v-10 h10 v14 h10 v-20" fill="url(#wgold)"/>
    <path d="M-104 -6 C -150 -40, -190 -30, -200 0" fill="none" stroke="#8e6a2c" stroke-width="2"/>
    <g transform="translate(-232 18) rotate(14)">
     <rect x="-46" y="-26" width="92" height="52" rx="6" fill="#151a24" stroke="url(#wgold)" stroke-width="1.5"/>
     <circle cx="-34" cy="0" r="4" fill="none" stroke="url(#wgold)" stroke-width="1.5"/>
     <text x="6" y="7" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="700" font-size="18" fill="#e9d29a">2301</text>
    </g>
   </g>
  </g>
  <g id="wpen" opacity="0">
   <g transform="rotate(-38)">
    <ellipse cx="190" cy="34" rx="200" ry="14" fill="#000" opacity=".45" filter="url(#wshadow)"/>
    <path d="M0 0 L34 -9 L34 9 Z" fill="url(#wgold)"/>
    <line x1="4" y1="0" x2="30" y2="0" stroke="#6a4f1e" stroke-width="1"/>
    <rect x="34" y="-11" width="40" height="22" rx="3" fill="#0c0d10"/>
    <rect x="72" y="-13" width="10" height="26" fill="url(#wgold)"/>
    <rect x="82" y="-14" width="300" height="28" rx="12" fill="url(#wbarrel)"/>
    <rect x="200" y="-14" width="8" height="28" fill="url(#wgold)"/>
    <rect x="96" y="-10" width="270" height="4" rx="2" fill="#fff" opacity=".12"/>
   </g>
  </g>
  <rect id="wsweep" x="-600" y="0" width="420" height="900" fill="url(#wsweep)" transform="skewX(-18)"/>
 </g>
 <rect id="wfade" width="1600" height="900" fill="#070708" opacity="1"/>
</svg>`;

function mount(el,opts={}){
 el.innerHTML=markup;
 const svg=el.querySelector('svg');
 const q=id=>svg.getElementById?svg.getElementById(id):svg.querySelector('#'+id);
 const cam=q('wcam'),paperG=q('wpaperG'),sig=q('wsig'),pen=q('wpen'),seal=q('wseal'),rip=q('wripple'),key=q('wkey'),sweep=q('wsweep'),fade=q('wfade');
 const rs=[0,1,2,3].map(i=>q('wr'+i));
 const L=sig.getTotalLength();sig.style.strokeDasharray=L;sig.style.strokeDashoffset=L;
 // signature point → svg coords
 const toSvg=(p)=>{const m=sig.getCTM(),sm=svg.getCTM().inverse();const pt=svg.createSVGPoint();pt.x=p.x;pt.y=p.y;return pt.matrixTransform(m).matrixTransform(sm)};
 let lastCap=-1;
 const fit=()=>{const r=el.getBoundingClientRect(),a=r.width/Math.max(r.height,1);
  if(a<1.25){const w=900*a,cx=1150;svg.setAttribute('viewBox',`${cx-w/2} 0 ${w} 900`);svg.setAttribute('preserveAspectRatio','xMidYMid meet')}
  else {svg.setAttribute('viewBox','0 0 1600 900');svg.setAttribute('preserveAspectRatio','xMidYMid slice')}};
 fit();new ResizeObserver(fit).observe(el);
 function render(t){
  const s=1.07-.07*out(seg(t,0,T));
  cam.setAttribute('transform',`translate(1130 470) scale(${s}) translate(-1130 -470)`);
  paperG.setAttribute('transform',`translate(1130 ${470+Math.sin(t*.6)*3}) rotate(${-7+Math.sin(t*.4)*.4}) scale(.8)`);
  fade.setAttribute('opacity',(1-out(seg(t,0,1.1)))+ease(seg(t,12.1,T)));
  rs.forEach((r,i)=>r.setAttribute('width',300*seg(t,1.1+i*.65,1.7+i*.65)));
  const sp=ease(seg(t,4.5,7.1));sig.style.strokeDashoffset=L*(1-sp);
  const pin=out(seg(t,3.9,4.5)),pout=ease(seg(t,7.2,7.9));
  const tip=toSvg(sig.getPointAtLength(L*sp));
  const dx=(1-pin)*260+pout*320,dy=-(1-pin)*220-pout*260;
  const lift=(t>4.5&&t<7.1)?Math.sin(t*28)*1.2:0;
  pen.setAttribute('opacity',Math.min(pin,1-pout));
  pen.setAttribute('transform',`translate(${tip.x+dx} ${tip.y+dy+lift})`);
  const st=seg(t,7.9,8.35);
  seal.setAttribute('opacity',st>0?Math.min(1,st*2):0);
  seal.setAttribute('transform',`translate(200 292) scale(${1.9-.9*out(st)}) rotate(${-14+14*out(st)})`);
  const rp=seg(t,8.3,9.2);rip.setAttribute('opacity',rp>0&&rp<1?.5*(1-rp):0);rip.setAttribute('r',30+rp*40);
  const k=out(seg(t,8.9,10.2));
  key.setAttribute('opacity',k);
  key.setAttribute('transform',`translate(${1420+(1-k)*300} ${745+(1-k)*80}) scale(.85) rotate(${(1-k)*30})`);
  sweep.setAttribute('x',-600+2600*seg(t,9.8,11.6));
  const cap=t<4.2?0:t<8.7?1:2;
  if(cap!==lastCap){lastCap=cap;opts.onCaption&&opts.onCaption(cap)}
 }
 const fixed=new URLSearchParams(location.search).get('t');
 if(fixed!==null){render(+fixed);return {render}}
 const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(rm){render(11);return {render}}
 let t0=performance.now(),run=true;
 const io=new IntersectionObserver(e=>{run=e[0].isIntersecting;if(run)req()});io.observe(el);
 let raf;const req=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)};
 function loop(now){if(!run)return;render(((now-t0)/1000)%T);raf=requestAnimationFrame(loop)}
 req();
 return {render};
}
window.WenewFilm={mount,duration:T};
})();
