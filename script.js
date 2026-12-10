import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
const app = window.firebaseApp;
const db = getFirestore(app);

const defaultCategories = [
  {id: "pfp", name: "PFP"}, {id: "edit", name: "EDIT"}, {id: "song", name: "SONG"},
  {id: "introoutro", name: "INTRO/OUTRO"}, {id: "twixtor", name: "TWIXTOR"}, {id: "ccpack", name: "CC PACK"}
];

let products = [];
let categories = [];
let filter="all", cart=[];
let uploadedFile = null;

const $=id=>document.getElementById(id);
const label=t=>{ const cat = categories.find(c => c.id === t); return cat ? cat.name.toUpperCase() : t.toUpperCase(); };
const money=n=>"$"+n.toFixed(2);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));

// Fetch from Firebase
async function loadData() {
  try {
    const catSnap = await getDocs(collection(db, "categories"));
    categories = catSnap.docs.map(doc => doc.data());
    if(categories.length === 0) categories = defaultCategories;

    const prodSnap = await getDocs(collection(db, "products"));
    products = prodSnap.docs.map(doc => doc.data());
    products.sort((a, b) => parseInt(a.id) - parseInt(b.id)); // Sort by ID
  } catch(e) {
    console.error("Firebase Error:", e);
  }
}

function renderCategories() {
  const shopContainer = document.querySelector(".cats");
  if (shopContainer) {
    let html = `<button class="active" data-filter="all">ALL</button>`;
    categories.forEach(cat => { html += `<button data-filter="${cat.id}">${cat.name.toUpperCase()}</button>`; });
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
  if (customType) { customType.innerHTML = categories.map(cat => `<option value="${cat.id}">${cat.name.toUpperCase()}</option>`).join(""); }
}

function renderProducts(){
 const q=($("search")?.value||"").toLowerCase().trim();
 const list=products.filter(p=>(filter==="all"||p.type===filter)&&(!q||`${p.name} ${p.desc} ${label(p.type)}`.toLowerCase().includes(q)));
 $("products").innerHTML=list.length?list.map(p=>`<article class="product tilt" data-id="${p.id}">
 <div class="art"><span class="tag">${label(p.type)}</span>${p.image?`<img src="${p.image}" alt="${esc(p.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='block'"><div class="placeholder" style="display:none">${label(p.type)}</div>`:`<div class="placeholder">${label(p.type)}</div>`}<span class="num">0${p.id}</span></div>
 <div class="info"><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p><div class="compat"><b>COMPATIBLE:</b> ${esc(p.compat)}</div><div class="bottom"><b class="price">${money(p.price)}</b><button class="view" onclick="openProduct('${p.id}')">VIEW DROP</button></div></div></article>`).join(""):`<div class="glass" style="grid-column:1/-1;color:#777;padding:40px">No products found.</div>`;
 attachTilt();
}

function openProduct(id){
 const p=products.find(x=>x.id===id);if(!p)return;
 let deliverableHTML = "";
 if (p.deliverable && p.deliverable.length > 0) {
   deliverableHTML = `<div style="margin-top:15px; margin-bottom:15px; padding:15px; border:1px dashed #333; background:#0a0a0a; border-radius:8px;"><p style="font-size:8px; color:var(--red); letter-spacing:2px; margin-bottom:8px;">WHAT YOU WILL RECEIVE:</p><ul style="list-style:none; padding:0; margin:0; font-size:10px; color:#ddd; line-height:2;">${p.deliverable.map(d => `<li>✓ ${esc(d)}</li>`).join("")}</ul></div>`;
 }
 $("productContent").innerHTML=`${p.image?`<img class="modalImg" src="${p.image}" alt="${esc(p.name)}">`:`<div class="modalImg art"><div class="placeholder">${label(p.type)}</div></div>`}
 <p class="eyebrow">${label(p.type)} / AVEX DROP</p><h2>${esc(p.name)}</h2><p class="modalDesc">${esc(p.desc)}</p>
 ${deliverableHTML}
 <div class="meta"><span>✓ ${esc(p.compat)}</span><span>✓ DIGITAL PRODUCT</span>${p.featured?"<span>✦ FEATURED</span>":""}</div><h3 style="margin-bottom:18px">${money(p.price)}</h3><button class="primary full" onclick="addCart('${p.id}')">ADD TO CART →</button>`;
 $("productModal").classList.add("show");flash();
}
window.openProduct = openProduct;

// (Keep the rest of your checkout, custom form, and text scramble animations exactly the same as before)
