/* Videos en carrusel 3D (Henry eligió la opción C, 02/11/2026). Lee los videos de las <figure class="vcard"> de index.html:
   para cambiar un video se sigue editando esa lista. Si este archivo no carga, se ve la cuadrícula de siempre. */
(()=>{
const box=document.getElementById("videos"),grid=box&&box.querySelector(".video-grid");if(!grid)return;
const V=[...grid.querySelectorAll(".vcard")].map(f=>({src:f.querySelector("[data-video]").dataset.video,poster:f.querySelector("video").dataset.poster||f.querySelector("video").getAttribute("poster"),t:(f.querySelector("figcaption")||{}).textContent||""}));
const c=document.createElement("div");c.className="v3d";
c.innerHTML='<div class="stage">'+V.map((v,i)=>`<button type="button" class="it" data-i="${i}" aria-label="Ver video: ${v.t}"><video data-s="${v.src}" data-poster="${v.poster}" muted playsinline loop preload="none" aria-hidden="true"></video><span class="tt">${v.t}</span></button>`).join("")+
 '</div><div class="nav"><button type="button" data-d="-1" aria-label="Video anterior">‹</button><button type="button" data-d="1" aria-label="Video siguiente">›</button></div>';
grid.after(c);box.classList.add("con-3d");
const its=[...c.querySelectorAll(".it")],reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
let cI=0,cT=null,vis=false;
const lay=()=>{const n=V.length,cw=its[0].offsetWidth,sw=c.querySelector(".stage").offsetWidth,w=Math.max(cw*.62,(sw/2-cw*.5)/2.6);its.forEach((el,i)=>{let d=i-cI;if(d>n/2)d-=n;if(d<-n/2)d+=n;const ad=Math.abs(d);
 el.style.transform=`translateX(${d*w}px) translateZ(${-ad*90}px) rotateY(${-d*20}deg)`;el.style.zIndex=10-ad;el.style.opacity=ad>3?0:1;el.classList.toggle("on",!ad);el.tabIndex=ad?-1:0;
 const v=el.querySelector("video");if(!v)return;if(!ad&&vis&&!reduce){if(!v.getAttribute("src"))v.src=v.dataset.s;v.play().catch(()=>{})}else v.pause()})};
const go=d=>{cI=(cI+d+V.length)%V.length;lay()};
const auto=()=>{clearInterval(cT);if(vis&&!reduce)cT=setInterval(()=>go(1),7000)};
/* video en grande: se pasa el MISMO video del carrusel (ya cargado) al recuadro, con sonido y controles; así arranca al toque y no se descarga dos veces */
const dlg=document.getElementById("videoFull"),fv=document.getElementById("fullVid");
/* video en grande: al terminar pasa solo al siguiente y así en bucle (Henry, 23/11/2026) */
let enG=null;
const onEnd=()=>{if(!enG)return;const i=its.indexOf(enG.el),nx=its[(i+1)%its.length];dejaG();cI=its.indexOf(nx);lay();show(nx)};
const dejaG=()=>{if(!enG)return;const{v,el}=enG;v.removeEventListener("ended",onEnd);v.muted=true;v.controls=false;v.loop=true;el.prepend(v);enG=null};
const show=el=>{const v=el.querySelector("video");if(!v)return;if(!v.getAttribute("src"))v.src=v.dataset.s;
 fv.hidden=true;dlg.prepend(v);v.muted=false;v.controls=true;v.loop=false;v.currentTime=0;enG={v,el};v.addEventListener("ended",onEnd);
 v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})})};
const full=el=>{if(!dlg.showModal)return;clearInterval(cT);show(el);dlg.showModal()};
dlg.addEventListener("close",()=>{dejaG();fv.hidden=false;lay();auto()});
/* flechas laterales transparentes sobre el carrusel (Henry, 18/11/2026): el cliente pasa los videos a su gusto */
const lados=document.createElement("div");lados.className="lados";lados.innerHTML='<button type="button" data-d="-1" aria-label="Video anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg></button><button type="button" data-d="1" aria-label="Video siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button>';c.append(lados);
lados.addEventListener("click",e=>{const x=e.target.closest("[data-d]");if(x){e.stopPropagation();go(+x.dataset.d);auto()}});
const nav=c.querySelector(".nav");nav.addEventListener("click",e=>{const x=e.target.closest("[data-d]");if(x){go(+x.dataset.d);auto()}});
/* las flechas van junto al título, a la derecha (sobre el carrusel tapaban los videos) */
const h2=box.querySelector("h2");if(h2){box.append(nav);const alinea=()=>box.style.setProperty("--nav-y",Math.max(0,h2.offsetTop+h2.offsetHeight/2-24)+"px");alinea();addEventListener("resize",alinea);addEventListener("load",alinea)}
c.querySelector(".stage").addEventListener("click",e=>{const x=e.target.closest(".it");if(!x)return;const i=+x.dataset.i;cI=i;lay();full(x)});
let sx=null;const st=c.querySelector(".stage");
st.addEventListener("touchstart",e=>sx=e.touches[0].clientX,{passive:true});
st.addEventListener("touchend",e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40){go(dx<0?1:-1);auto()}sx=null});
c.addEventListener("keydown",e=>{if(e.key==="ArrowRight"){go(1);auto()}if(e.key==="ArrowLeft"){go(-1);auto()}});
new IntersectionObserver(es=>{vis=es[0].isIntersecting;lay();auto()},{threshold:.3}).observe(c);
addEventListener("resize",lay);lay();
/* las portadas se bajan cuando falta poco para llegar a Videos (23/12/2026, carga más rápida) */
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){its.forEach(el=>{const v=el.querySelector("video");if(v)v.poster=v.dataset.poster});o.disconnect()}},{rootMargin:"1500px 0px"}).observe(c);
/* botón Videos: deja título, carrusel y flechas centrados en lo que se ve DEBAJO de la barra fija (--tb) */
document.querySelectorAll('a[href="#pedido"]').forEach(a=>a.addEventListener("click",e=>{e.preventDefault();
 const tb=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tb"))||0;
 const top=box.querySelector("h2").getBoundingClientRect().top,bot=c.querySelector(".stage").getBoundingClientRect().bottom,h=bot-top;
 const y=scrollY+top-tb-Math.max(8,(innerHeight-tb-h)/2);
 scrollTo({top:y,behavior:reduce?"auto":"smooth"});history.replaceState(null,"","#pedido")}));
})();
