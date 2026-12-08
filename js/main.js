// ---- EDIT THESE ----
const EVENT_DATE = "2027-02-28T09:00:00+05:30"; // fest start
const UNSTOP_LINKS = [ // order: Starry Vincent, Stochastic, A-Star, Schwarze Glocke
  "https://unstop.com/", "https://unstop.com/", "https://unstop.com/", "https://unstop.com/"
];
// --------------------
document.querySelectorAll("[data-unstop]").forEach((a, i) => {
  a.href = UNSTOP_LINKS[i] || "#"; a.target = "_blank"; a.rel = "noopener";
});

const pad = n => String(n).padStart(2, "0");
const ids = ["d", "h", "m", "s"].map(id => document.getElementById(id));
function tick() {
  const t = Math.max(0, new Date(EVENT_DATE) - Date.now()) / 1000;
  const v = [Math.floor(t / 86400), Math.floor(t % 86400 / 3600), Math.floor(t % 3600 / 60), Math.floor(t % 60)];
  v.forEach((n, i) => ids[i].textContent = pad(n));
}
tick(); setInterval(tick, 1000);

const nav = document.getElementById("nav"), burger = document.getElementById("burger");
addEventListener("scroll", () => nav.classList.toggle("solid", scrollY > 40), { passive: true });
burger.onclick = () => { const o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
document.querySelectorAll("#menu a").forEach(a => a.onclick = () => nav.classList.remove("open"));

const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .15 });
document.querySelectorAll(".rv").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + "ms"; io.observe(el); });


/* ---- scroll: progress, active section, tint, ornaments, heading reveal ---- */
const bar=document.getElementById("bar"),tint=document.getElementById("tint");
const links=[...document.querySelectorAll("#menu a")];
const secs=[...document.querySelectorAll("main section, footer")];
const TINT={about:"#2f8a3c",events:"#1f6f7a",schedule:"#3b7a2a",sponsors:"#8a6a1a",contact:"#0d4a22"};
const group=id=>id&&id.startsWith("ev-")?"events":id;
document.querySelectorAll(".wrap").forEach((s,i)=>{
  if(i>0){const o=document.createElement("div");o.className="orn rv";o.setAttribute("aria-hidden","true");o.innerHTML="<i></i><b>\u2726</b><i></i>";s.before(o);io.observe(o);}
  const h=s.querySelector("h2");if(h){h.classList.add("rvh");io.observe(h);}
});
let cur="",tick2=false;
function onScroll(){
  tick2=false;
  const max=document.documentElement.scrollHeight-innerHeight;
  bar.style.transform="scaleX("+(max>0?scrollY/max:0)+")";
  document.documentElement.style.setProperty("--sy",scrollY);
  const mid=innerHeight*.4;let g="";
  secs.forEach(s=>{const r=s.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid)g=group(s.id);});
  if(g!==cur){cur=g;links.forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+g));tint.style.background=TINT[g]||"#1b6b30";}
}
addEventListener("scroll",()=>{if(!tick2){tick2=true;requestAnimationFrame(onScroll);}},{passive:true});onScroll();

/* ---- magic cursor: stardust trail + click bursts ---- */
(function(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const cv=document.getElementById("magic"),cx=cv.getContext("2d");
  let W,H,ps=[],rings=[],run=false,lx=-99,ly=-99;
  const dpr=Math.min(devicePixelRatio||1,2);
  function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);}
  size();addEventListener("resize",size);
  const COL=["246,232,189","217,180,90","157,255,122","255,255,255"];
  function star(x,y,r,rot){cx.beginPath();for(let i=0;i<8;i++){const a=rot+i*Math.PI/4,d=i%2?r*.28:r;cx.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);}cx.closePath();cx.fill();}
  function add(x,y,burst){
    const c=COL[Math.random()*COL.length|0],a=Math.random()*6.283,v=burst?2+Math.random()*4.5:.3+Math.random()*.9;
    ps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(burst?0:.4),r:burst?3+Math.random()*5:2+Math.random()*3.5,l:1,d:burst?.016+Math.random()*.014:.022+Math.random()*.02,c,rot:Math.random()*6,s:(Math.random()-.5)*.2});
  }
  function loop(){
    cx.clearRect(0,0,W,H);cx.globalCompositeOperation="lighter";
    ps=ps.filter(p=>p.l>0);
    for(const p of ps){p.x+=p.vx;p.y+=p.vy;p.vx*=.97;p.vy=p.vy*.97+.02;p.l-=p.d;p.rot+=p.s;cx.fillStyle="rgba("+p.c+","+Math.max(p.l,0)+")";star(p.x,p.y,p.r*(.5+p.l*.6),p.rot);}
    rings=rings.filter(r=>r.l>0);
    for(const r of rings){r.l-=.025;r.r+=(r.max-r.r)*.12;cx.strokeStyle="rgba(217,180,90,"+Math.max(r.l,0)+")";cx.lineWidth=2.5*r.l+.5;cx.beginPath();cx.arc(r.x,r.y,r.r,0,6.283);cx.stroke();
      cx.setLineDash([4,8]);cx.beginPath();cx.arc(r.x,r.y,r.r*.7,r.l*6,r.l*6+6.283);cx.stroke();cx.setLineDash([]);}
    cx.globalCompositeOperation="source-over";
    if(ps.length||rings.length)requestAnimationFrame(loop);else run=false;
  }
  const go=()=>{if(!run){run=true;requestAnimationFrame(loop);}};
  addEventListener("pointermove",e=>{
    if(e.pointerType==="touch")return;
    const d=Math.hypot(e.clientX-lx,e.clientY-ly);if(d<6)return;lx=e.clientX;ly=e.clientY;
    add(lx,ly,false);if(d>25)add(lx,ly,false);go();
  },{passive:true});
  addEventListener("pointerdown",e=>{
    for(let i=0;i<34;i++)add(e.clientX,e.clientY,true);
    rings.push({x:e.clientX,y:e.clientY,r:6,max:70,l:1});go();
  },{passive:true});
})();
