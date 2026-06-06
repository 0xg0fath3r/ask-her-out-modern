// Multi-page flow script
// Page elements
const pages = {
  page1: document.getElementById('page1'),
  page2: document.getElementById('page2'),
  page3: document.getElementById('page3'),
  page4: document.getElementById('page4')
};
// register new pages if present
['page5','page6','page7'].forEach(id => { const el = document.getElementById(id); if (el) pages[id]=el; });

function showPage(id) {
  Object.entries(pages).forEach(([k,p]) => {
    const active = k === id;
    p.classList.toggle('active', active);
    p.setAttribute('aria-hidden', !active);
  });
  const el = pages[id];
  if (el) {
    try{ el.scrollIntoView({behavior:'smooth', block:'center'}); }catch(e){}
    const focusEl = el.querySelector('button, input, [tabindex]');
    if (focusEl) focusEl.focus();
  }
}

// PAGE 1 handlers
const p1Yes = document.getElementById('page1Yes');
const p1No = document.getElementById('page1No');
const p1Buttons = document.getElementById('page1Buttons');

// Show a sweet popup when user clicks Yes on page1, then advance
const sweetPopup = document.getElementById('sweetPopup');
const sweetOk = document.getElementById('sweetOk');

function showSweetPopup(opts={autoAdvance:true,delay:3200}){
  if (!sweetPopup) { if (pages.page2) showPage('page2'); return; }
  sweetPopup.classList.remove('hidden');
  // trap focus simply
  const ok = sweetOk || sweetPopup.querySelector('button');
  if (ok) ok.focus();
  // optionally auto-advance after a delay
  if (opts.autoAdvance){
    setTimeout(()=>{
      if (!sweetPopup.classList.contains('hidden')){
        closeSweetPopup();
        if (pages.page2) showPage('page2');
      }
    }, opts.delay);
  }
}

function closeSweetPopup(){ if (!sweetPopup) return; sweetPopup.classList.add('hidden'); }

p1Yes.addEventListener('click', (e) => { e.preventDefault(); showSweetPopup({autoAdvance:true,delay:3200}); });

// micro interaction: small heart burst when Yes is clicked on page1
p1Yes.addEventListener('click', () => {
  const heart = document.createElement('div');
  heart.className = 'heart-anim show';
  heart.style.position = 'absolute';
  heart.style.left = '50%';
  heart.style.transform = 'translateX(-50%)';
  pages.page1.appendChild(heart);
  setTimeout(()=> heart.remove(), 1200);
});

function evade(btn, container) {
  if (!btn || !container) return;
  const cRect = container.getBoundingClientRect();
  const bRect = btn.getBoundingClientRect();
  const maxX = Math.max(0, cRect.width - bRect.width);
  const maxY = Math.max(0, cRect.height - bRect.height);
  btn.style.position = 'absolute';
  btn.style.left = (Math.random() * maxX) + 'px';
  btn.style.top = (Math.random() * maxY) + 'px';
}

p1No.addEventListener('mouseenter', () => evade(p1No, p1Buttons));
p1No.addEventListener('pointerdown', (e) => { e.preventDefault(); evade(p1No, p1Buttons); });

// Make the Page 1 "No" button permanently evasive (mouse & touch), and unclickable.
function isPointerNearButton(ptrX, ptrY, btn){
  const b = btn.getBoundingClientRect();
  const padding = 36; // how close before it moves
  return (ptrX >= b.left - padding && ptrX <= b.right + padding && ptrY >= b.top - padding && ptrY <= b.bottom + padding);
}

// On pointer move in the container, move the No button whenever pointer is near
if (p1Buttons && p1No){
  p1Buttons.addEventListener('pointermove', (ev) => {
    try{
      const x = ev.clientX, y = ev.clientY;
      if (isPointerNearButton(x,y,p1No)) evade(p1No, p1Buttons);
    }catch(e){}
  });

  // touch handling: use touchmove to detect finger near the button
  p1Buttons.addEventListener('touchmove', (ev) => {
    try{
      const t = ev.touches[0];
      if (!t) return;
      const x = t.clientX, y = t.clientY;
      if (isPointerNearButton(x,y,p1No)) evade(p1No, p1Buttons);
    }catch(e){}
  }, {passive:true});

  // Prevent clicks on the No button — always block and make it move
  p1No.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); evade(p1No, p1Buttons); });

  // Also on focus/keyboard attempt, move it away
  p1No.addEventListener('focus', () => evade(p1No, p1Buttons));
  p1No.setAttribute('aria-disabled','true');
}

// PAGE 2 handlers
const p2Yes = document.getElementById('page2Yes');
const p2No = document.getElementById('page2No');
const p2Buttons = document.getElementById('page2Buttons');
const p2Msg = document.getElementById('page2Message');

p2Yes.addEventListener('click', () => showPage('page3'));

// PAGE 3 -> 4 -> 5 flow: advance to video page after date set

p2No.addEventListener('mouseenter', () => { evade(p2No, p2Buttons); p2Msg.classList.remove('hidden'); p2Msg.innerText = 'Nice try 😏'; });
p2No.addEventListener('pointerdown', (e) => { e.preventDefault(); evade(p2No, p2Buttons); p2Msg.classList.remove('hidden'); p2Msg.innerText = 'You almost got me!'; });

// PAGE 3 form
const dateForm = document.getElementById('dateForm');
const dateInput = document.getElementById('dateInput');
const timeInput = document.getElementById('timeInput');

dateForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const date = dateInput.value;
  const time = timeInput.value;
  const finalText = document.getElementById('finalText');
  finalText.innerText = `See you on ${date} at ${time} — I'm thrilled! ❤️`;
  showPage('page4');
  if (typeof canvasConfetti === 'function') {
    canvasConfetti({ particleCount: 200, spread: 120, origin: { y: 0.6 }, colors: ['#ff82b5','#ffd966','#ffb3c6'] });
  } else if (typeof confetti === 'function') {
    confetti({ particleCount: 200, spread: 120, origin: { y: 0.6 }, colors: ['#ff82b5','#ffd966','#ffb3c6'] });
  }
  // after a short delay, go to the video memory page
  setTimeout(() => { if (pages.page5) showPage('page5'); }, 1800);
});

// keyboard accessibility for the No buttons
try {
  [p1No, p2No].forEach(n => {
    n.addEventListener('keydown', (e) => { if (e.key === 'Enter') evade(n, n.parentElement); });
  });
} catch (err) {
  // ignore if elements are missing in early load
}

// Sweet popup button handler: close and continue to page2
if (typeof sweetOk !== 'undefined' && sweetOk){
  sweetOk.addEventListener('click', ()=>{ closeSweetPopup(); if (pages.page2) showPage('page2'); });
}

// Video placeholders: if user supplies files named crush1.mp4 or crush2.mp4 in Assets, they will play.
function safeId(id){ try{return document.getElementById(id);}catch(e){return null;} }
const v1 = safeId('crushVideo1');
const v2 = safeId('crushVideo2');

// Generate poster images in-browser if no poster file exists
function generatePosterFromVideo(video){
  if (!video) return;
  // skip if poster already provided
  const posterAttr = video.getAttribute('poster');
  if (posterAttr && posterAttr.trim().length) return;
  // attempt capture when metadata is loaded
  function capture(){
    try{
      const canvas = document.createElement('canvas');
      const w = Math.min(640, video.videoWidth || 640);
      const h = Math.min(360, video.videoHeight || 360);
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, w, h);
      const data = canvas.toDataURL('image/jpeg', 0.8);
      video.setAttribute('poster', data);
    }catch(e){}
  }
  if (video.readyState >= 2){
    const time = Math.min(1, Math.max(0.1, (video.duration || 1)/2));
    const handler = ()=>{ capture(); video.removeEventListener('seeked', handler); };
    video.addEventListener('seeked', handler);
    try{ video.currentTime = time; }catch(e){ capture(); }
  } else {
    video.addEventListener('loadeddata', ()=>{ setTimeout(()=> capture(), 250); }, {once:true});
  }
}

// kick off poster generation without writing files to disk
if (v1) generatePosterFromVideo(v1);
if (v2) generatePosterFromVideo(v2);

// Responsive source selection: picks best WebM variant based on viewport width
function selectVariantSuffix(){
  const w = Math.max(window.innerWidth || 0, document.documentElement.clientWidth || 0);
  if (w >= 900) return '720';
  if (w >= 600) return '480';
  return '360';
}

function setResponsiveSource(video){
  if (!video) return;
  const base = video.dataset.base;
  if (!base) return;
  const suffix = selectVariantSuffix();
  const webm = `Assets/${base}_${suffix}.webm`;
  const webmFallback = `Assets/${base}.webm`;
  // prefer the variant; if not present browser will 404-fallback to next source
  const sources = video.querySelectorAll('source');
  if (sources.length > 0){
    sources[0].src = webm;
    // keep MP4 fallback as second source
    video.load();
  }
}

function setupResponsiveVideos(){
  [v1,v2].forEach(v => { if (v) setResponsiveSource(v); });
}

window.addEventListener('resize', () => { clearTimeout(window._rs_t); window._rs_t = setTimeout(setupResponsiveVideos, 250); });
document.addEventListener('DOMContentLoaded', setupResponsiveVideos);

// Play overlay behaviour
document.querySelectorAll('.video-wrap').forEach(wrap => {
  const vid = wrap.querySelector('video');
  const overlay = wrap.querySelector('.play-overlay');
  if (!vid || !overlay) return;
  // hide default controls until user interacts
  vid.controls = true;
  overlay.addEventListener('click', ()=>{
    if (vid.paused){ vid.play(); overlay.classList.add('hidden'); }
    else { vid.pause(); overlay.classList.remove('hidden'); }
  });
  vid.addEventListener('play', ()=> overlay.classList.add('hidden'));
  vid.addEventListener('pause', ()=> overlay.classList.remove('hidden'));
  // initial state: show overlay when paused
  if (!vid.paused) overlay.classList.add('hidden');
});

// Lottie: attempt to load a simple hearts animation if lottie is available
function loadLottie(){
  const wrapper = document.getElementById('lottieWrapper');
  if (!wrapper || !window.lottie) return;
  try{
    lottie.loadAnimation({container:wrapper, renderer:'svg', loop:true, autoplay:true, path:'https://assets2.lottiefiles.com/packages/lf20_jmgekfqg.json'});
  }catch(e){}
}
document.addEventListener('DOMContentLoaded', loadLottie);

// page7 heart-button
const p7Yes = document.getElementById('page7Yes');
const heartAnim = document.querySelector('.heart-anim');
if (p7Yes){
  p7Yes.addEventListener('click', () => {
    if (heartAnim){ heartAnim.classList.add('show'); setTimeout(()=> heartAnim.classList.remove('show'), 1600); }
    if (typeof canvasConfetti === 'function') {
      canvasConfetti({ particleCount: 180, spread: 110, origin: { y: 0.55 }, colors: ['#ff6fa3','#ffd1e0'] });
    } else if (typeof confetti === 'function') {
      confetti({ particleCount: 180, spread: 110, origin: { y: 0.55 }, colors: ['#ff6fa3','#ffd1e0'] });
    }
  });
}

// allow skipping to next pages by clicking video end
if (v1){ v1.addEventListener('ended', () => { if (pages.page6) showPage('page6'); }); }
if (v2){ v2.addEventListener('ended', () => { if (pages.page7) showPage('page7'); }); }
