/* Always start at the top on load/refresh (no restored scroll position, no leftover #section hash). */
if('scrollRestoration' in history){history.scrollRestoration='manual'}
if(location.hash){history.replaceState(null,'',location.pathname+location.search)}
window.scrollTo(0,0);
// ============================================================
// THE GOLDEN CIRCLE — SITE CONFIGURATION
// Edit the products below to add real prices, images and links.
// ============================================================
const products = [
  {
    name: "Golden Starter Kit",
    catKey: "cat_trading",
    descKey: "p1_d",
    price: "FREE",
    priceKey: "price_free",
    image: "assets/products/starter-kit.webp",
    link: "https://goldenboyy.gumroad.com/l/xvexk"
  },
  {
    name: "Golden Masterclass",
    catKey: "cat_trading",
    descKey: "p2_d",
    price: "250€",
    image: "assets/products/masterclass.webp",
    link: "https://goldenboyy.gumroad.com/l/nwidl"
  },
  {
    name: "AI Prompt Collection",
    catKey: "cat_ai",
    descKey: "p3_d",
    price: "19.99€",
    image: "assets/products/ai-prompts.webp",
    link: "https://goldenboyy.gumroad.com/l/wfoepq"
  },
  {
    name: "Golden Highlight Packs",
    catKey: "cat_design",
    descKey: "p4_d",
    price: "4.99€",
    image: "assets/products/highlights.webp",
    link: "https://goldenboyy.gumroad.com/l/vqoem"
  }
];

// ============================================================
// LANGUAGE (EN / SR), strings live in i18n.js
// ============================================================
const LANG_KEY = "goldencircle-lang";
let currentLang = "en";
const t = (key) => (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;

function getInitialLang() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (fromUrl && I18N[fromUrl.toLowerCase()]) return fromUrl.toLowerCase();
  } catch (e) { /* ignore */ }
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved && I18N[saved]) return saved;
  } catch (e) { /* storage can be blocked */ }
  return "en";
}

const grid = document.getElementById("product-grid");
const toast = document.querySelector(".toast");
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const isUsableLink = (url) => /^https:\/\//i.test(url) && !url.includes("YOUR_PRODUCT_LINK_HERE");

function renderProducts() {
  if (!grid) return;
  grid.innerHTML = products.map((product) => {
    const safeName = escapeHTML(product.name);
    const safeImage = escapeHTML(product.image);
    const safeCategory = escapeHTML(t(product.catKey));
    const safeDescription = escapeHTML(t(product.descKey));
    const safePrice = escapeHTML(product.priceKey ? t(product.priceKey) : product.price);
    const link = isUsableLink(product.link)
      ? `<a class="product-link" href="${escapeHTML(product.link)}" target="_blank" rel="noopener noreferrer">${escapeHTML(t("view_product"))}</a>`
      : `<span class="product-link product-link-disabled" aria-label="${escapeHTML(t("link_missing"))}">${escapeHTML(t("coming_soon"))}</span>`;

    return `
      <article class="product-card reveal visible">
        <div class="product-media">
          <img src="${safeImage}" alt="${safeName}" loading="lazy" />
        </div>
        <div class="product-info">
          <p class="eyebrow">${safeCategory}</p>
          <h3>${safeName}</h3>
          <p>${safeDescription}</p>
          <div class="product-meta">
            <span class="product-price">${safePrice}</span>
            ${link}
          </div>
        </div>
      </article>`;
  }).join("");

  grid.querySelectorAll(".product-media img").forEach((img) => {
    img.addEventListener("error", () => {
      img.hidden = true;
      img.parentElement.classList.add("product-media-missing");
      img.parentElement.setAttribute("aria-label", `${t("img_missing")}: ${img.alt}`);
    }, { once: true });
  });
}
// (products are rendered by applyLang below)

// Scroll reveal, with a fallback for browsers without IntersectionObserver.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((element) => observer.observe(element));
} else {
  revealItems.forEach((element) => element.classList.add("visible"));
}

// Mobile navigation
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
function closeNavigation() {
  nav?.classList.remove("open");
  toggle?.setAttribute("aria-expanded", "false");
  toggle?.setAttribute("aria-label", t("nav_open"));
}
toggle?.addEventListener("click", () => {
  if (!nav) return;
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? t("nav_close") : t("nav_open"));
});
nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNavigation));
window.addEventListener("resize", () => {
  if (window.innerWidth > 650) closeNavigation();
}, { passive: true });

// Desktop cursor light
const glow = document.querySelector(".cursor-glow");
if (glow && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  window.addEventListener("pointermove", (event) => {
    if (window.innerWidth <= 650) return;
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

// Placeholder Discord link handling
const discordLink = document.querySelector('[data-placeholder="discord"]');
let toastTimeout;
discordLink?.addEventListener("click", (event) => {
  if (discordLink.getAttribute("href") === "#") {
    event.preventDefault();
    if (!toast) return;
    toast.classList.add("show");
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 3200);
  }
});

function setYear() {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
}

const APP_URL = "https://golden-circle-liard.vercel.app/";
function setAccessLink() {
  // Aplikacija je otvorena: korisnik sam pravi nalog, dugme vodi direktno u app (ranije mejl zahtev)
  const btn = document.getElementById("access-btn");
  if (btn) btn.href = APP_URL;
}

function applyLang(lang, save = true) {
  if (!I18N[lang]) lang = "en";
  currentLang = lang;
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    el.dataset.i18nAttr.split(";").forEach((pair) => {
      const [attr, key] = pair.split(":");
      if (attr && key) el.setAttribute(attr.trim(), t(key.trim()));
    });
  });
  document.title = t("meta_title");
  const setMeta = (selector, value) => { const m = document.querySelector(selector); if (m) m.setAttribute("content", value); };
  setMeta('meta[name="description"]', t("meta_desc"));
  setMeta('meta[property="og:title"]', t("og_title"));
  setMeta('meta[property="og:description"]', t("og_desc"));
  

document.querySelectorAll(".lang-btn").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang)));
  toggle?.setAttribute("aria-label", nav?.classList.contains("open") ? t("nav_close") : t("nav_open"));
  renderProducts();
  setYear();
  setAccessLink();
  if (save) { try { window.localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ } }
}

/* ===== App lock until January 1 (00:00 Belgrade) ===== */
const APP_UNLOCK = window.APP_UNLOCK || Date.UTC(2026,11,31,23,0,0);
const appLocked = () => Date.now() < APP_UNLOCK;
(function(){
  const rows=[...document.querySelectorAll('a.app-link')];
  rows.forEach(a=>{a.dataset.href=a.getAttribute('href');});
  const h=document.getElementById('app-h'), pp=document.getElementById('app-p');
  function setState(locked){
    document.documentElement.classList.toggle('app-locked',locked);
    rows.forEach(a=>{ if(locked){a.setAttribute('href','#app-access');a.removeAttribute('target');}
      else {a.setAttribute('href',a.dataset.href);a.setAttribute('target','_blank');} });
    if(h) h.setAttribute('data-i18n-html', locked?'app_h_lock':'app_h');
    if(pp) pp.setAttribute('data-i18n', locked?'app_p_lock':'app_p');
  }
  setState(appLocked());
  if(!appLocked()) return;
  const pad=n=>String(n).padStart(2,'0');
  let timer;
  function tick(){
    const d=Math.max(0,APP_UNLOCK-Date.now()), s=Math.floor(d/1000);
    const v={d:Math.floor(s/86400),h:Math.floor(s%86400/3600),m:Math.floor(s%3600/60),s:s%60};
    document.querySelectorAll('[data-cd]').forEach(e=>{e.textContent=pad(v[e.dataset.cd]);});
    if(d<=0){ clearInterval(timer); setState(false); if(typeof applyLang==='function') applyLang(currentLang,false); if(window.__refreshPath) window.__refreshPath(); }
  }
  tick(); timer=setInterval(tick,1000);
})();

document.querySelectorAll(".lang-btn").forEach((btn) => btn.addEventListener("click", () => applyLang(btn.dataset.lang)));
applyLang(getInitialLang(), false);

/* Crown / brand click: scroll all the way to the top (the #top anchor is the fixed header, so it did nothing). */
document.querySelectorAll('a.brand[href="#top"]').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault();
  window.scrollTo({top:0,behavior:'smooth'});
  const nav=document.getElementById('main-navigation'); if(nav) nav.classList.remove('open');
}));

/* Scroll motion: gold progress line, soft image parallax, staggered reveals. */
(function(){
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if(reduce) return;
  const bar=document.createElement('div'); bar.className='scroll-progress'; bar.setAttribute('aria-hidden','true'); document.body.appendChild(bar);
  const imgs=fine?[...document.querySelectorAll('.hero-image-wrap>img,.about-image img')]:[];
  let ticking=false;
  function update(){
    ticking=false;
    const max=document.documentElement.scrollHeight-innerHeight;
    bar.style.transform='scaleX('+(max>0?Math.min(scrollY/max,1):0)+')';
    imgs.forEach(img=>{
      const r=img.parentElement.getBoundingClientRect();
      if(r.bottom<0||r.top>innerHeight) return;
      const center=r.top+r.height/2-innerHeight/2;
      img.style.setProperty('--py',(center*-0.06).toFixed(1)+'px');
    });
  }
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(update)}},{passive:true});
  addEventListener('resize',update); update();
  // stagger siblings inside grids/lists, then clear the delay so hover stays instant
  document.querySelectorAll('.reveal').forEach(el=>{
    const sibs=[...el.parentElement.children].filter(c=>c.classList.contains('reveal'));
    const i=sibs.indexOf(el);
    if(i>0 && !el.classList.contains('visible')){
      el.style.transitionDelay=Math.min(i,fine?5:3)*(fine?90:60)+'ms';
      setTimeout(()=>{el.style.transitionDelay=''},2500+i*90);
    }
  });
})();


/* Circle diagram: run animations only while visible. Count-up for the member number. */
(function(){
  if(!('IntersectionObserver' in window)) return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dia=document.querySelector('.circle-diagram');
  if(dia){ new IntersectionObserver(es=>es.forEach(e=>dia.classList.toggle('in-view',e.isIntersecting))).observe(dia); }
  const num=document.querySelector('[data-count]');
  if(num && !reduce){
    const target=+num.dataset.count, suffix=num.dataset.suffix||'';
    let done=false;
    new IntersectionObserver((es,o)=>{ if(done||!es[0].isIntersecting) return; done=true; o.disconnect();
      const t0=performance.now(), dur=1300;
      (function tick(t){ const p=Math.min((t-t0)/dur,1), v=Math.round(target*(1-Math.pow(1-p,3))); num.textContent=v+suffix; if(p<1) requestAnimationFrame(tick); })(t0);
    },{threshold:.6}).observe(num);
    num.textContent='0'+suffix;
  }
})();

/* ===== V2: smart navigation + guided flow ===== */
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const IG="https://instagram.com/onegoldenboyy", LAB="https://productlab-three.vercel.app/";
  const scrollToId=id=>{const el=document.getElementById(id); if(el) el.scrollIntoView({behavior:'smooth',block:'start'});};

  /* 1. active nav link per section */
  const map={philosophy:'#philosophy',build:'#build','trading-tools':'#app-access',shop:'#shop',community:'#community',about:'#about'};
  const links=$$('.nav a');
  const setActive=id=>links.forEach(a=>a.classList.toggle('active',map[id]===a.getAttribute('href')));
  if('IntersectionObserver' in window){
    const vis={};
    const io=new IntersectionObserver(es=>{
      es.forEach(e=>{vis[e.target.id]=e.isIntersecting?e.intersectionRatio:0});
      const best=Object.keys(vis).sort((a,b)=>vis[b]-vis[a])[0];
      setActive(best&&vis[best]>0?best:'');
    },{rootMargin:'-30% 0px -50% 0px',threshold:[0,.1,.5,1]});
    Object.keys(map).forEach(id=>{const el=document.getElementById(id); if(el) io.observe(el);});
  }

  /* 2. path picker */
  const paths={
    trading:{n:1,a:['#app-access',null],b:['https://goldenboyy.gumroad.com/l/xvexk',null]},
    ai:{n:2,a:['#shop',null],b:[LAB,null]},
    brand:{n:3,a:[LAB,null],b:['#shop',null]},
    people:{n:4,a:['#philosophy',null],b:[IG,null]}
  };
  const res=$('#path-result');
  function showPath(key){
    const p=paths[key]; if(!res||!p) return;
    $$('.path-opt').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.path===key)));
    const link=(h,cls,txt)=>/^https?:/.test(h)?`<a class="${cls}" href="${h}" target="_blank" rel="noopener">${txt}</a>`:`<a class="${cls}" href="${h}">${txt}</a>`;
    res.innerHTML=`<h3>${t('st_r'+p.n+'_h')}</h3><p>${t('st_r'+p.n+'_p')}</p><div class="path-actions">${link(p.a[0],'btn btn-gold',t('st_r'+p.n+'_a'+((p.n===1&&appLocked())?'_lock':'')))}${link(p.b[0],'text-link',t('st_r'+p.n+'_b'))}</div>`;
    res.classList.remove('fresh'); void res.offsetWidth; res.classList.add('fresh');
    res.dataset.path=key;
  }
  $$('.path-opt').forEach(b=>b.addEventListener('click',()=>showPath(b.dataset.path)));
  window.__refreshPath=()=>{ if(res&&res.dataset.path) showPath(res.dataset.path); };

  /* 3. next-step chip */
  const chip=$('#next-chip'), chipLabel=$('#next-label');
  const order=[['top',null,'nx_hero','start'],['start','start','nx_start','philosophy'],['philosophy','philosophy','nx_philosophy','build'],['build','build','nx_build','trading-tools'],['trading-tools','trading-tools','nx_trading','shop'],['shop','shop','nx_shop','community'],['community','community','nx_community','about'],['about','about','nx_about','app-access']];
  let nextTarget='start';
  function updateChip(){
    if(!chip) return;
    const y=window.scrollY, vh=window.innerHeight;
    if(y<vh*0.35){chip.classList.remove('show');return;}
    const mid=y+vh*0.4; let cur=null;
    order.forEach(o=>{ if(!o[1]) return; const el=document.getElementById(o[1]); if(el && el.offsetTop<=mid) cur=o; });
    if(!cur){chip.classList.remove('show');return;}
    const atEnd=(window.innerHeight+y)>=document.documentElement.scrollHeight-40;
    if(atEnd){nextTarget='__top';chipLabel.textContent=t('nx_cta');}
    else {nextTarget=cur[3];chipLabel.textContent=t(cur[2]);}
    chip.classList.add('show');
  }
  chip&&chip.addEventListener('click',()=>{ if(nextTarget==='__top') window.scrollTo({top:0,behavior:'smooth'}); else scrollToId(nextTarget); });
  window.addEventListener('scroll',()=>{ if(!updateChip.t) updateChip.t=requestAnimationFrame(()=>{updateChip.t=0;updateChip();}); },{passive:true});
  window.__refreshChip=updateChip; updateChip();

  /* 4. quick-jump palette */
  const box=$('#cmdk'), input=$('#cmdk-input'), list=$('#cmdk-list'), openBtn=$('#cmdk-open'), kbd=$('#cmdk-kbd');
  if(kbd&&/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent)) kbd.textContent='⌘ K';
  const items=()=>[
    ['q_philosophy','#philosophy','nav'],['q_build','#build','nav'],['q_systems','#trading-tools','nav'],['q_shop','#shop','nav'],['q_community','#community','nav'],['q_about','#about','nav'],
    ['q_access','#app-access','App'],
    ...(appLocked()?[['q_journal','#app-access','App'],['q_risk','#app-access','App'],['q_process','#app-access','App']]:[['q_journal',APP_URL+'#trading','App'],['q_risk',APP_URL+'#trading','App'],['q_process',APP_URL+'#disciplina','App']]),
    ['q_lab',LAB,'Link'],['q_discord','https://discord.gg/uK7sNY3RsX','Link'],['q_ig',IG,'Link'],['q_top','#top','nav']
  ].map(([k,h,tag])=>({label:t(k),href:h,tag})).concat(products.map(p=>({label:p.name,href:p.link,tag:'Shop'})));
  let shown=[], sel=0;
  function render(q){
    const s=(q||'').trim().toLowerCase();
    shown=items().filter(i=>!s||i.label.toLowerCase().includes(s));
    sel=0;
    list.innerHTML=shown.length?shown.map((i,n)=>`<li role="option" data-n="${n}" aria-selected="${n===0}">${escapeHTML(i.label)}<small>${escapeHTML(i.tag)}</small></li>`).join(''):`<li>${escapeHTML(t('cmdk_none'))}</li>`;
  }
  function mark(){ $$('#cmdk-list li').forEach((li,n)=>li.setAttribute('aria-selected',String(n===sel))); const a=$$('#cmdk-list li')[sel]; a&&a.scrollIntoView({block:'nearest'}); }
  function go(i){
    if(!i) return; close();
    if(i.href==='#top') return window.scrollTo({top:0,behavior:'smooth'});
    if(i.href.startsWith('#')) return scrollToId(i.href.slice(1));
    window.open(i.href,'_blank','noopener');
  }
  let lastFocus=null;
  function open(){ if(!box) return; lastFocus=document.activeElement; box.hidden=false; input.value=''; render(''); input.focus(); }
  function close(){ if(!box||box.hidden) return; box.hidden=true; lastFocus&&lastFocus.focus&&lastFocus.focus(); }
  openBtn&&openBtn.addEventListener('click',open);
  input&&input.addEventListener('input',()=>render(input.value));
  box&&box.addEventListener('click',e=>{ if(e.target===box) close(); const li=e.target.closest('li[data-n]'); if(li) go(shown[+li.dataset.n]); });
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){ e.preventDefault(); box.hidden?open():close(); return; }
    if(!box||box.hidden) return;
    if(e.key==='Escape'){ close(); }
    else if(e.key==='ArrowDown'){ e.preventDefault(); sel=Math.min(sel+1,shown.length-1); mark(); }
    else if(e.key==='ArrowUp'){ e.preventDefault(); sel=Math.max(sel-1,0); mark(); }
    else if(e.key==='Enter'){ e.preventDefault(); go(shown[sel]); }
  });

  /* keep dynamic text in sync with language */
  document.querySelectorAll('.lang-btn').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>{window.__refreshPath();window.__refreshChip();},0)));
})();
