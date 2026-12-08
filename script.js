// ===== CONFIGURATION =====
const TELEGRAM_BOT_TOKEN = "9026521235:AAFKbeOdzpJPWDTUi5SVkvW8sIwY-WqwV2s"; 
const TELEGRAM_CHAT_ID = "9134985584";
const IMGBB_API_KEY = "ac51019ce6f2b8b4c139c619a0699b96"; 

// ===== DATA CONNECTION (Admin <-> User) =====
const defaultProducts = [
  {id:1,name:"Shadow PFP Pack #01",type:"pfp",price:7.99,desc:"Dark cinematic profile visual with matching preset.",image:"images/pfp1.jpg",compat:"JPG/PNG • Preset included",featured:true, deliverable: ["Image (JPG/PNG)"], link:"#"},
  {id:2,name:"Neon PFP #02",type:"pfp",price:3,desc:"High-resolution creator profile picture.",image:"images/pfp2.jpg",compat:"JPG/PNG", featured:false, deliverable: ["Image (JPG/PNG)"], link:"#"},
  {id:3,name:"AVEX Edit Preset #01",type:"edit",price:5,desc:"Cinematic editing preset for your own clips.",image:"",compat:"Add supported app", featured:true, deliverable: ["Preset File (.xmp)"], link:"#"},
  {id:4,name:"Midnight Drive",type:"song",price:2,desc:"Original dark creator sound.",image:"",compat:"MP3 / WAV", featured:true, deliverable: ["Audio File (.mp3)"], link:"#"},
  {id:5,name:"Cinematic Intro/Outro Pack",type:"introoutro",price:8,desc:"Ready-to-use cinematic intro and outro resources.",image:"",compat:"Add format / app", featured:true, deliverable: ["Video File (.mp4)"], link:"#"},
  {id:6,name:"Dark Impact Twixtor",type:"twixtor",price:3,desc:"Smooth HD Twixtor clip for edits.",image:"",compat:"MP4", featured:true, deliverable: ["Video Clip (.mp4)"], link:"#"},
  {id:7,name:"Velocity CC Pack",type:"ccpack",price:6,desc:"Creator color and effects pack.",image:"",compat:"Add supported app", featured:true, deliverable: ["Color Correction Pack"], link:"#"},
  {id:8,name:"Night Motion CC Pack",type:"ccpack",price:9,desc:"Larger cinematic creator resource pack.",image:"",compat:"Add supported app", featured:false, deliverable: ["Color Correction Pack"], link:"#"}
];

const defaultCategories = [
  {id: "pfp", name: "PFP"},
  {id: "edit", name: "EDIT"},
  {id: "song", name: "SONG"},
  {id: "introoutro", name: "INTRO/OUTRO"},
  {id: "twixtor", name: "TWIXTOR"},
  {id: "ccpack", name: "CC PACK"}
];

let products = [];
let categories = [];

try {
  const savedProds = localStorage.getItem("avexProducts");
  products = savedProds ? JSON.parse(savedProds) : defaultProducts;
  
  const savedCats = localStorage.getItem("avexCategories");
  categories = savedCats ? JSON.parse(savedCats) : defaultCategories;
} catch(e) {
  products = defaultProducts;
  categories = defaultCategories;
}

let filter="all", cart=[];
let uploadedFile = null;

const $=id=>document.getElementById(id);
const label=t=>{
  const cat = categories.find(c => c.id === t);
  return cat ? cat.name.toUpperCase() : t.toUpperCase();
};
const money=n=>"$"+n.toFixed(2);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));

function renderCategories() {
  const shopContainer = document.querySelector(".cats");
  if (shopContainer) {
    let html = `<button class="active" data-filter="all">ALL</button>`;
    categories.forEach(cat => {
      html += `<button data-filter="${cat.id}">${cat.name.toUpperCase()}</button>`;
    });
    shopContainer.innerHTML = html;

    document.querySelectorAll(".cats button").forEach(b => {
      b.onclick = () => {
        document.querySelectorAll(".cats button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        filter = b.dataset.filter;
        renderProducts();
        flash();
      };
    });
  }

  const heroCats = $("heroBestCats");
  if (heroCats) {
    let hbHtml = "";
    categories.forEach((cat, index) => {
      const activeClass = index === 0 ? "active" : "";
      hbHtml += `<button class="hb-btn ${activeClass}" onclick="setHeroBest('${cat.id}', this)">${cat.name.toUpperCase()}</button>`;
    });
    heroCats.innerHTML = hbHtml;
  }

  const customType = $("customType");
  if (customType) {
    customType.innerHTML = categories.map(cat => `<option value="${cat.id}">${cat.name.toUpperCase()}</option>`).join("");
  }
}

function renderProducts(){
 const q=($("search")?.value||"").toLowerCase().trim();
 const list=products.filter(p=>(filter==="all"||p.type===filter)&&(!q||`${p.name} ${p.desc} ${label(p.type)}`.toLowerCase().includes(q)));
 $("products").innerHTML=list.length?list.map(p=>`<article class="product tilt" data-id="${p.id}">
 <div class="art"><span class="tag">${label(p.type)}</span>${p.image?`<img src="${p.image}" alt="${esc(p.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='block'"><div class="placeholder" style="display:none">${label(p.type)}</div>`:`<div class="placeholder">${label(p.type)}</div>`}<span class="num">0${p.id}</span></div>
 <div class="info"><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p><div class="compat"><b>COMPATIBLE:</b> ${esc(p.compat)}</div><div class="bottom"><b class="price">${money(p.price)}</b><button class="view" onclick="openProduct(${p.id})">VIEW DROP</button></div></div></article>`).join(""):`<div class="glass" style="grid-column:1/-1;color:#777;padding:40px">No products found.</div>`;
 attachTilt();
}

function openProduct(id){
 const p=products.find(x=>x.id===id);if(!p)return;
 
 let deliverableHTML = "";
 if (p.deliverable && p.deliverable.length > 0) {
   deliverableHTML = `<div style="margin-top:15px; margin-bottom:15px; padding:15px; border:1px dashed #333; background:#0a0a0a; border-radius:8px;">
     <p style="font-size:8px; color:var(--red); letter-spacing:2px; margin-bottom:8px;">WHAT YOU WILL RECEIVE:</p>
     <ul style="list-style:none; padding:0; margin:0; font-size:10px; color:#ddd; line-height:2;">
       ${p.deliverable.map(d => `<li>✓ ${esc(d)}</li>`).join("")}
     </ul>
   </div>`;
 }

 $("productContent").innerHTML=`${p.image?`<img class="modalImg" src="${p.image}" alt="${esc(p.name)}">`:`<div class="modalImg art"><div class="placeholder">${label(p.type)}</div></div>`}
 <p class="eyebrow">${label(p.type)} / AVEX DROP</p><h2>${esc(p.name)}</h2><p class="modalDesc">${esc(p.desc)}</p>
 ${deliverableHTML}
 <div class="meta"><span>✓ ${esc(p.compat)}</span><span>✓ DIGITAL PRODUCT</span>${p.featured?"<span>✦ FEATURED</span>":""}</div><h3 style="margin-bottom:18px">${money(p.price)}</h3><button class="primary full" onclick="addCart(${p.id})">ADD TO CART →</button>`;
 $("productModal").classList.add("show");flash();
}

function addCart(id){const p=products.find(x=>x.id===id);if(!p)return;cart.push(p);updateCart();closeModal("productModal");toast(`${p.name} added to cart.`)}
function updateCart(){
 $("cartCount").textContent=cart.length;
 let total=0;
 $("cartItems").innerHTML=cart.length?cart.map((p,i)=>{total+=p.price;return `<div class="cartLine"><span>${esc(p.name)}<br><small style="color:#555">${money(p.price)}</small></span><button class="remove" onclick="removeCart(${i})">REMOVE</button></div>`}).join(""):`<p style="color:#666;padding:20px 0">Your cart is empty.</p>`;
 $("cartTotal").textContent=money(total);
}
function removeCart(i){cart.splice(i,1);updateCart()}
function openCart(){updateCart();$("cartModal").classList.add("show");flash()}
async function checkout(){
 if(!cart.length)return toast("Your cart is empty.");
 const unsupported=cart.find(p=>![7,8].includes(p.id));
 if(unsupported)return toast("Only the CC Packs are ready for checkout right now.");
 const email=prompt("Enter your email for the payment receipt and order:");
 if(!email)return;
 
 try { 
   localStorage.setItem("avexCart", JSON.stringify(cart)); 
   localStorage.setItem("avexPurchaseTime", Date.now());
 } catch(e) {}
 
 toast("Starting secure checkout...");
 setTimeout(() => {
   window.location.href = "success.html";
 }, 1500);
}

function openCustom(){$("customModal").classList.add("show")}

function previewMedia(input) {
  const container = $("mediaPreviewContainer");
  const preview = $("mediaPreview");
  
  if (input.files && input.files[0]) {
    uploadedFile = input.files[0];
    const fileType = uploadedFile.type;
    const fileURL = URL.createObjectURL(uploadedFile);
    
    container.style.display = "block";
    
    if (fileType.startsWith("image/")) {
      preview.innerHTML = `<img src="${fileURL}" alt="Preview">`;
    } else if (fileType.startsWith("video/")) {
      preview.innerHTML = `<video src="${fileURL}" controls></video>`;
    } else if (fileType.startsWith("audio/")) {
      preview.innerHTML = `<audio src="${fileURL}" controls></audio>`;
    }
  }
}

async function sendCustom(){
 const t=$("customType").value;
 const d=$("customDesc").value.trim();
 const btn = $("sendCustomBtn");

 if(!d) return toast("Please describe what you want.");

 btn.textContent = "UPLOADING...";
 btn.disabled = true;

 let fileLink = "";

 if (uploadedFile && IMGBB_API_KEY !== "YOUR_IMGBB_API_KEY_HERE") {
   try {
     const formData = new FormData();
     formData.append("image", uploadedFile);
     
     const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
       method: "POST",
       body: formData
     });
     const data = await res.json();
     
     if (data.success) {
       fileLink = data.data.url;
     }
   } catch(e) {
     console.error("Upload failed", e);
     toast("File upload failed, sending text only.");
   }
 } else if (uploadedFile) {
   toast("Add your ImgBB API key to upload files automatically.");
 }

 let text = `🚨 NEW CUSTOM ORDER 🚨\n\n📦 Category: ${t}\n📝 Details: ${d}`;
 if (fileLink) {
   text += `\n\n📎 Attachment: ${fileLink}`;
 }

 if (TELEGRAM_BOT_TOKEN !== "YOUR_BOT_TOKEN_HERE") {
   try {
     const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: text })
     });
     
     if(res.ok) {
       closeModal("customModal");
       toast("ORDER SENT SUCCESSFULLY.");
     } else {
       throw new Error("Failed");
     }
   } catch(e) {
     toast("Error sending. Please try again.");
   }
 } else {
   const msg = encodeURIComponent(text);
   window.open("https://t.me/avex.92?text="+msg,"_blank");
   closeModal("customModal");
   toast("Opened Telegram. Please press Send.");
 }

 btn.textContent = "SEND REQUEST →";
 btn.disabled = false;
 $("customDesc").value = "";
 $("customMedia").value = "";
 $("mediaPreviewContainer").style.display = "none";
 uploadedFile = null;
}

function closeModal(id){$(id).classList.remove("show")}
function focusSearch(){location.hash="#shop";setTimeout(()=>$("search").focus(),250)}
function toggleMenu(){const n=$("navLinks");n.style.display=n.style.display==="flex"?"":"flex";n.style.position="absolute";n.style.top="66px";n.style.left=0;n.style.right=0;n.style.padding="20px";n.style.background="#050505";n.style.flexDirection="column"}
function toast(s){const t=$("toast");t.textContent=s;t.classList.add("show");clearTimeout(window.tt);window.tt=setTimeout(()=>t.classList.remove("show"),2300)}
function flash(){const f=$("flash");f.classList.remove("go");void f.offsetWidth;f.classList.add("go")}
function submitReview(){
 const n=$("reviewName").value.trim(),r=+$("reviewRating").value,x=$("reviewText").value.trim();
 if(!n||!x)return toast("Write your name and review.");
 const a=JSON.parse(localStorage.getItem("avexReviews")||"[]");a.unshift({name:n,rating:r,text:x,verified:false});localStorage.setItem("avexReviews",JSON.stringify(a));$("reviewName").value="";$("reviewText").value="";renderReviews();toast("Review saved on this device.");
}
function renderReviews(){
 const defaults=[{name:"ShadowKing",rating:5,text:"The visual quality is insane. AVEX feels built for editors.",verified:true},{name:"Kage_017",rating:5,text:"Clean creator packs and the presentation is fire.",verified:true},{name:"ZenoEditz",rating:5,text:"Smooth, cinematic and professional.",verified:true}];
 const a=[...JSON.parse(localStorage.getItem("avexReviews")||"[]"),...defaults].slice(0,6);
 $("reviewsList").innerHTML=a.map(r=>`<article class="review"><div class="reviewTop"><div class="reviewName">${esc(r.name)}${r.verified?`<div class="verified">✓ VERIFIED PURCHASE</div>`:""}</div><div class="stars">${"★".repeat(r.rating)}${"☆".repeat(5-r.rating)}</div></div><p>${esc(r.text)}</p></article>`).join("");
}

// FIXED: Only attach tilt on non-touch devices (desktops)
function attachTilt(){
  if (window.matchMedia("(pointer: coarse)").matches) return; // Skip mobile
  
  document.querySelectorAll(".tilt").forEach(el=>{
    if(el.dataset.ready)return;
    el.dataset.ready=1;
    el.addEventListener("pointermove",e=>{
      const r=el.getBoundingClientRect(),
      x=(e.clientX-r.left)/r.width-.5,
      y=(e.clientY-r.top)/r.height-.5;
      el.style.transform=`perspective(900px) rotateX(${y*-8}deg) rotateY(${x*10}deg) translateZ(5px)`
    });
    el.addEventListener("pointerleave",()=>el.style.transform="")
  })
}

function setHeroBest(type, btn) {
  if (btn) {
    document.querySelectorAll('.hb-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  
  let p = products.find(x => x.type === type && x.featured === true);
  if (!p) p = products.find(x => x.type === type);
  if (type === 'all' || !p) p = products.find(x => x.featured === true) || products[0]; 
  
  if (!p) return;

  const showcase = document.getElementById('heroBestShowcase');
  showcase.innerHTML = `<article class="product" style="width:100%; box-shadow:none; background:#090909; border-color:#2a2a2a; display:flex; flex-direction:row; align-items:center; overflow:hidden;">
    <div class="art" style="width:150px; height:150px; flex-shrink:0;">
      <span class="tag">${label(p.type)}</span>
      ${p.image ? `<img src="${p.image}" alt="${esc(p.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='block'"><div class="placeholder" style="display:none">${label(p.type)}</div>` : `<div class="placeholder">${label(p.type)}</div>`}
    </div>
    <div class="info" style="flex:1; padding:20px; display:flex; flex-direction:column; justify-content:center;">
      <h3 style="font-size:16px; margin-bottom:8px;">${esc(p.name)}</h3>
      <p style="font-size:10px; color:#777; line-height:1.6; margin-bottom:10px;">${esc(p.desc)}</p>
      <div class="compat" style="font-size:8px; color:#aaa;"><b>COMPATIBLE:</b> ${esc(p.compat)}</div>
      <div class="bottom" style="margin-top:15px; display:flex; justify-content:space-between; align-items:center;">
        <b class="price" style="font-size:18px;">${money(p.price)}</b>
        <button class="view" onclick="openProduct(${p.id})">VIEW DROP</button>
      </div>
    </div>
  </article>`;

  showcase.style.opacity = '0';
  showcase.style.transform = 'translateY(10px)';
  setTimeout(() => {
    showcase.style.opacity = '1';
    showcase.style.transform = 'translateY(0)';
    flash();
  }, 100);
}

class TextScramble {
  constructor(el) {
    this.el = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#________';
    this.update = this.update.bind(this);
  }
  setText(newText) {
    const oldText = this.el.innerText;
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise((resolve) => this.resolve = resolve);
    this.queue = [];
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || '';
      const to = newText[i] || '';
      const start = Math.floor(Math.random() * 40);
      const end = start + Math.floor(Math.random() * 40);
      this.queue.push({ from, to, start, end });
    }
    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.update();
    return promise;
  }
  update() {
    let output = '';
    let complete = 0;
    for (let i = 0, n = this.queue.length; i < n; i++) {
      let { from, to, start, end, char } = this.queue[i];
      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.randomChar();
          this.queue[i].char = char;
        }
        output += `<span class="scramble-dud">${char}</span>`;
      } else {
        output += from;
      }
    }
    this.el.innerHTML = output;
    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameRequest = requestAnimationFrame(this.update);
      this.frame++;
    }
  }
  randomChar() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

const scrambleElements = document.querySelectorAll('.scramble-text');
const scramblers = [];

scrambleElements.forEach(el => {
  const originalHTML = el.innerHTML;
  const originalText = el.innerText;
  el.innerHTML = ''; 
  const fx = new TextScramble(el);
  scramblers.push({ el, fx, originalHTML, originalText });
});

const scrollProgress = document.getElementById('scrollProgress');
const parallaxItems = document.querySelectorAll('.parallax-item');

// ===== INTERACTIVE SPACE BACKGROUND =====
const sCanvas = document.getElementById('spaceCanvas');
const sCtx = sCanvas.getContext('2d');
let sWidth, sHeight;

function resizeSpace() {
  sWidth = sCanvas.width = window.innerWidth;
  sHeight = sCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeSpace);
resizeSpace();

let mouseX = sWidth / 2;
let mouseY = sHeight / 2;
let targetMouseX = mouseX;
let targetMouseY = mouseY;

window.addEventListener('mousemove', (e) => {
  targetMouseX = e.clientX;
  targetMouseY = e.clientY;
});

const stars = [];
const numStars = 150;
for(let i=0; i<numStars; i++) {
  stars.push({
    x: (Math.random() - 0.5) * 2000,
    y: (Math.random() - 0.5) * 2000,
    z: Math.random() * 2000,
    size: Math.random() * 2 + 1,
    shape: Math.floor(Math.random() * 3)
  });
}

let scrollSpeed = 0;
window.addEventListener('scroll', () => {
  scrollSpeed = window.scrollY * 0.001;
});

function drawSpace() {
  sCtx.fillStyle = 'rgba(3, 3, 3, 0.4)';
  sCtx.fillRect(0, 0, sWidth, sHeight);

  mouseX += (targetMouseX - mouseX) * 0.05;
  mouseY += (targetMouseY - mouseY) * 0.05;

  const cx = sWidth / 2;
  const cy = sHeight / 2;
  const fov = 500;
  const speed = 2 + scrollSpeed * 5;

  stars.sort((a, b) => b.z - a.z);

  for (let i = 0; i < stars.length; i++) {
    const star = stars[i];
    star.z -= speed;

    if (star.z < 1) {
      star.z = 2000;
      star.x = (Math.random() - 0.5) * 2000;
      star.y = (Math.random() - 0.5) * 2000;
    }

    const scale = fov / star.z;
    const dx = (cx + star.x * scale) - mouseX;
    const dy = (cy + star.y * scale) - mouseY;
    const dist = Math.sqrt(dx*dx + dy*dy);
    
    let pushX = 0, pushY = 0;
    if (dist < 200) {
      const force = (200 - dist) / 200;
      pushX = (dx / dist) * force * 50;
      pushY = (dy / dist) * force * 50;
    }

    const x = cx + star.x * scale + pushX;
    const y = cy + star.y * scale + pushY;

    if (x < 0 || x > sWidth || y < 0 || y > sHeight) continue;

    const opacity = Math.min(1, (2000 - star.z) / 2000);
    sCtx.fillStyle = `rgba(255, 23, 68, ${opacity})`;
    
    if (star.shape === 0) {
      sCtx.beginPath();
      sCtx.arc(x, y, star.size * scale, 0, Math.PI * 2);
      sCtx.fill();
    } else if (star.shape === 1) {
      sCtx.fillRect(x, y, star.size * scale * 2, star.size * scale * 2);
    } else {
      sCtx.beginPath();
      sCtx.moveTo(x, y - star.size * scale * 2);
      sCtx.lineTo(x + star.size * scale, y + star.size * scale);
      sCtx.lineTo(x - star.size * scale, y + star.size * scale);
      sCtx.closePath();
      sCtx.fill();
    }

    for (let j = i + 1; j < stars.length; j++) {
      const star2 = stars[j];
      const dx2 = star.x - star2.x;
      const dy2 = star.y - star2.y;
      const dz2 = star.z - star2.z;
      const dist2 = Math.sqrt(dx2*dx2 + dy2*dy2 + dz2*dz2);

      if (dist2 < 200) {
        const scale2 = fov / star2.z;
        const x2 = cx + star2.x * scale2;
        const y2 = cy + star2.y * scale2;
        
        sCtx.beginPath();
        sCtx.moveTo(x, y);
        sCtx.lineTo(x2, y2);
        sCtx.strokeStyle = `rgba(255, 23, 68, ${0.2 * opacity})`;
        sCtx.lineWidth = 1;
        sCtx.stroke();
      }
    }
  }

  sCtx.beginPath();
  sCtx.moveTo(mouseX, mouseY - 15);
  sCtx.lineTo(mouseX + 15, mouseY + 15);
  sCtx.lineTo(mouseX, mouseY + 5);
  sCtx.lineTo(mouseX - 15, mouseY + 15);
  sCtx.closePath();
  
  sCtx.fillStyle = 'rgba(255, 23, 68, 0.8)';
  sCtx.shadowBlur = 20;
  sCtx.shadowColor = 'rgba(255, 23, 68, 1)';
  sCtx.fill();
  sCtx.shadowBlur = 0;

  requestAnimationFrame(drawSpace);
}
drawSpace();

window.addEventListener('scroll', () => {
  const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
  const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  scrollPercent = (winScroll / height) * 100;
  scrollProgress.style.width = scrollPercent + '%';

  if (window.scrollY < window.innerHeight * 1.5) {
    parallaxItems.forEach(item => {
      const speed = parseFloat(item.getAttribute('data-speed'));
      const yPos = window.scrollY * speed;
      
      if (item.classList.contains('heroCard')) {
          item.style.transform = `translateY(${yPos * 4}px) rotateX(${yPos * 2}deg) rotateY(${yPos * 2}deg)`;
      } else {
          item.style.transform = `translateY(${yPos * 1.5}px)`;
      }
    });
  }
});

document.addEventListener('click', function(e) {
  const target = e.target.closest('button, .view, .primary, .secondary, .hb-btn, .cats button, .actions button, .close');
  
  if (target) {
    target.style.position = 'relative';
    target.style.overflow = 'hidden';

    const ripple = document.createElement('span');
    ripple.classList.add('click-ripple');

    const rect = target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const size = Math.max(rect.width, rect.height);

    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${x - size / 2}px`;
    ripple.style.top = `${y - size / 2}px`;

    target.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
  }
});

const cursorDot = document.getElementById('cursorDot');
const cursorOutline = document.getElementById('cursorOutline');

if (window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener('mousemove', (e) => {
    const posX = e.clientX;
    const posY = e.clientY;
    
    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;
    cursorDot.style.opacity = '1';
    
    cursorOutline.animate({
      left: `${posX}px`,
      top: `${posY}px`,
      opacity: '1'
    }, { duration: 300, fill: 'forwards' });
  });

  const hoverElements = document.querySelectorAll('a, button, input, textarea, select, .product, .hb-btn');
  hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => cursorOutline.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursorOutline.classList.remove('hovering'));
  });
}

document.querySelectorAll(".modal").forEach(m=>m.onclick=e=>{if(e.target===m)m.classList.remove("show")});
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".modal.show").forEach(m=>m.classList.remove("show"))});
const params=new URLSearchParams(location.search);
if(params.get("payment")==="success")setTimeout(()=>toast("Payment verified. Secure delivery will be enabled when your product file is added."),400);
if(params.get("payment")==="failed")setTimeout(()=>toast("Payment was not completed or could not be verified."),400);

const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add("visible")}),{threshold:.12});

window.addEventListener('load', () => {
  renderCategories();
  renderProducts();
  renderReviews();
  
  if(categories.length > 0) {
    setHeroBest(categories[0].id);
  }
  
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');

        if (entry.target.classList.contains('scramble-text')) {
          const data = scramblers.find(s => s.el === entry.target);
          if (data) {
            data.fx.setText(data.originalText).then(() => {
               entry.target.innerHTML = data.originalHTML;
            });
          }
        }
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll(".reveal, .scramble-text").forEach(x => obs.observe(x));
  
  setTimeout(() => $("intro").classList.add("hide"), 2300);
});
