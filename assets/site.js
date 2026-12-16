/* WENEW 공통 스크립트: 헤더·메가메뉴·전체메뉴·탭·스크롤 리빌·카운터 */
{
document.documentElement.classList.add('js');
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
window.W={$,$$,RM,num:n=>n.toLocaleString('ko-KR'),esc:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))};

/* reveal + counters */
const io=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;const t=en.target;t.classList.add('in');
 if(t.dataset.count!==undefined&&!RM)count(t);io.unobserve(t)}),{threshold:.05,rootMargin:'0px 0px 0px 0px'});
function reveal(){$$('.rv:not(.in),[data-count]:not(.in)').forEach(el=>io.observe(el))}
function count(el){const v=+el.dataset.count,from=+(el.dataset.from||0),st=performance.now(),d=1600,raw=el.dataset.raw!==undefined;
 const f=t=>{const k=Math.min((t-st)/d,1),e=1-(1-k)**3,n=Math.round(from+(v-from)*e);el.textContent=raw?n:W.num(n);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
window.W.reveal=reveal;reveal();
/* header */
const hd=$('#hd');let lastY=scrollY;
const onScroll=()=>{const y=scrollY;hd.classList.toggle('solid',y>60);const hide=y>lastY&&y>500&&!document.body.classList.contains('menu-open')&&!hd.classList.contains('mega');hd.classList.toggle('hide',hide);document.body.classList.toggle('hd-on',!hide&&y>0);lastY=y};
addEventListener('scroll',onScroll,{passive:true});onScroll();
/* mega menu */
const gnb=$('.gnb');
if(gnb){const subs=$$('.sub',gnb);const mh=()=>Math.max(...subs.map(s=>s.scrollHeight))+30;
 gnb.addEventListener('mouseenter',()=>{hd.style.setProperty('--mh',mh()+'px');hd.classList.add('mega')});
 hd.addEventListener('mouseleave',()=>hd.classList.remove('mega'));
 gnb.addEventListener('focusin',()=>{hd.style.setProperty('--mh',mh()+'px');hd.classList.add('mega')});
 hd.addEventListener('focusout',e=>{if(!hd.contains(e.relatedTarget))hd.classList.remove('mega')})}
/* full menu */
const burger=$('#burger'),menu=$('#menu');
const setMenu=o=>{document.body.classList.toggle('menu-open',o);burger.setAttribute('aria-expanded',o);menu.setAttribute('aria-hidden',!o)};
burger.addEventListener('click',()=>setMenu(!document.body.classList.contains('menu-open')));
menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'){setMenu(false);hd.classList.remove('mega')}});

/* sub tabs (hash routing: #greeting 등) */
const tabs=$$('.tabs a.t'),panels=$$('.panel');
if(tabs.length){
 const show=(id,scroll)=>{if(!panels.some(p=>p.id==='p-'+id))id=panels[0].id.slice(2);
  panels.forEach(p=>p.hidden=p.id!=='p-'+id);
  tabs.forEach(t=>{if(t.hash==='#'+id)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current')});
  const cur=tabs.find(t=>t.hash==='#'+id);if(cur){const tb=cur.parentElement;tb.scrollTo({left:cur.offsetLeft-tb.clientWidth/2+cur.offsetWidth/2,behavior:'auto'})}
  const bc=document.getElementById('bcCur');if(bc&&cur)bc.textContent=cur.textContent;
  document.title=(cur?cur.textContent+' | ':'')+document.body.dataset.title;
  if(scroll){const top=$('.tabs').offsetTop;if(scrollY>top)scrollTo({top:top-1,behavior:'auto'})}
  reveal();document.dispatchEvent(new CustomEvent('panel',{detail:id}))};
 addEventListener('hashchange',()=>show(location.hash.slice(1),true));
 show(location.hash.slice(1),false);
}


}
