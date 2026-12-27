{
const $=i=>document.getElementById(i),F=window.Fisika,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const id=(v,d)=>v.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
if(!reduce)document.documentElement.classList.add('motion');
/* nama per huruf dan kalimat per kata */
$('n').innerHTML=[...$('n').textContent].map((c,i)=>'<span aria-hidden="true" style="--n:'+i+'">'+c+'</span>').join('');
$('say').innerHTML=$('say').textContent.split(' ').map(w=>'<span>'+w+'</span>').join(' ');
const words=[...$('say').children];
/* menu */
const top=$('top'),mb=$('mb'),nav=$('nav');
const menu=o=>{top.classList.toggle('open',o);mb.setAttribute('aria-expanded',String(o));mb.textContent=o?'Tutup':'Menu';document.body.style.overflow=o?'hidden':'';};
mb.addEventListener('click',()=>menu(!top.classList.contains('open')));
nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&top.classList.contains('open')){menu(false);mb.focus();}});
matchMedia('(min-width:901px)').addEventListener('change',()=>menu(false));
/* efek gulir */
const jobs=[...document.querySelectorAll('.job')],slides=[...document.querySelectorAll('.sl')];let cur=0,tick=false;
function scroll(){tick=false;const vh=innerHeight;top.classList.toggle('solid',scrollY>vh*.55);
  const r=$('say').getBoundingClientRect(),p=reduce?1:Math.max(0,Math.min(1,(vh*.88-r.top)/(r.height+vh*.25)));words.forEach((w,i)=>w.classList.toggle('l',i<Math.round(p*words.length)));
  let b=0,bd=1e9;jobs.forEach((j,i)=>{const q=j.getBoundingClientRect(),d=Math.abs(q.top+q.height/2-vh/2);if(d<bd){bd=d;b=i;}});
  if(b!==cur){cur=b;slides.forEach((s,i)=>s.classList.toggle('on',i<=cur));}}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(scroll);}},{passive:true});scroll();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('v');io.unobserve(e.target);}}),{threshold:.15});document.querySelectorAll('.io').forEach(e=>io.observe(e));
const links=[...nav.querySelectorAll('a')],spy=new IntersectionObserver(es=>es.forEach(e=>{const l=links.find(a=>a.hash==='#'+e.target.id);if(l)e.isIntersecting?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current');}),{rootMargin:'-45% 0px -50% 0px'});
links.forEach(a=>spy.observe(document.querySelector(a.hash)));
/* tunneling */
const c=$('tun'),g=c.getContext('2d'),r=$('tebal');let W=0,H=0,k=1,t=0,last=0,paused=reduce,seen=false;
function draw(){g.setTransform(k,0,0,k,0,0);F.tunnel(g,W,H,t,+r.value);}
function size(){W=c.clientWidth;H=c.clientHeight;k=Math.min(2,devicePixelRatio||1);c.width=Math.round(W*k);c.height=Math.round(H*k);draw();scroll();}
function read(){const a=+r.value,p=F.transmit(a)*100;$('tn').textContent=id(a,1)+' Å';$('pl').textContent=id(p,p<.1?3:p<10?2:1)+'%';r.setAttribute('aria-valuetext',id(a,1)+' angstrom, peluang menembus '+id(p,2)+' persen');draw();}
r.addEventListener('input',read);addEventListener('resize',size);size();read();document.fonts?.ready.then(size);
let run=0;function frame(ts){if(paused||!seen){run=0;return;}t+=Math.min(.05,(ts-last)/1000||0);last=ts;draw();run=requestAnimationFrame(frame);}
const go=()=>{if(!run&&seen&&!paused){last=performance.now();run=requestAnimationFrame(frame);}};
const tio=new IntersectionObserver(es=>{seen=es[es.length-1].isIntersecting;go();});tio.observe(c);
const lab=()=>{$('ps').textContent=paused?'Jalankan gerak':'Jeda gerak';};lab();$('ps').addEventListener('click',()=>{paused=!paused;lab();go();});
/* entanglement: keadaan singlet, sumbu ukur sama */
let up=0,n=0,busy=false;
$('uk').addEventListener('click',()=>{if(busy)return;const q=$('pair'),[A,B]=q.querySelectorAll('svg');
  const show=()=>{const u=Math.random()<.5;n++;if(u)up++;q.classList.add('done');A.style.transform=u?'':'rotate(180deg)';B.style.transform=u?'rotate(180deg)':'';$('la').textContent=u?'atas':'bawah';$('lb').textContent=u?'pasti bawah':'pasti atas';$('ty').textContent='Kiri atas '+up+' dari '+n+', berlawanan '+n+' dari '+n;$('uk').textContent='Ukur pasangan baru';busy=false;};
  if(q.classList.contains('done')&&!reduce){busy=true;q.classList.remove('done');A.style.transform=B.style.transform='';$('la').textContent=$('lb').textContent='belum diukur';setTimeout(show,450);}else show();});
$('copy').addEventListener('click',async()=>{const s=$('status');try{await navigator.clipboard.writeText('fadeltjs02@gmail.com');s.textContent='Alamat email sudah disalin.';}catch(_){s.textContent='Browser menolak menyalin otomatis. Salin manual: fadeltjs02@gmail.com';}});
/* CV PDF: in the Claude viewer a plain download link does nothing, so save through the downloads capability; elsewhere the plain link works. */
(async()=>{
  const links=[...document.querySelectorAll('a[href="CV-Fakhrarasya-NFB.pdf"]')];
  if(!links.length||!window.claude||typeof window.claude.use!=='function')return;
  const dl=await window.claude.use('downloads');
  if(!dl){links.forEach(a=>{(a.closest('li')||a).hidden=true;});return;}
  let blob=null;
  fetch('CV-Fakhrarasya-NFB.pdf').then(r=>r.ok?r.blob():null).then(b=>{blob=b;}).catch(()=>{});
  const say=t=>{const st=$('status');if(st)st.textContent=t;};
  links.forEach(a=>a.addEventListener('click',async e=>{
    e.preventDefault();
    try{
      const data=blob||await fetch('CV-Fakhrarasya-NFB.pdf').then(r=>{if(!r.ok)throw 0;return r.blob();});
      await dl.save({filename:'CV-Fakhrarasya-NFB.pdf',data});
      say('CV (PDF) sudah diunduh.');
    }catch(err){
      if(err&&err.code==='declined')return;
      if(err&&err.code==='rate_limited'){say('Tunggu sebentar, lalu coba lagi.');return;}
      say('PDF tidak bisa diunduh di tampilan ini. Buka "Lihat CV" lalu cetak sebagai PDF.');
    }
  }));
})();
}
