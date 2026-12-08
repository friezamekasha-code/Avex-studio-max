// ===== CONFIGURATION =====
const ADMIN_EMAIL = "avexedit111@gmail.com"; 
const ADMIN_PASSWORD = "Quant27@stro19"; 

const $ = id => document.getElementById(id);
const loginScreen = $("loginScreen");
const dashboard = $("dashboard");

// ===== AUTHENTICATION =====
function loginAdmin() {
  const email = $("adminEmail").value.trim();
  const pass = $("adminPass").value.trim();
  
  if (email === ADMIN_EMAIL && pass === ADMIN_PASSWORD) {
    try { sessionStorage.setItem("avexAdminAuth", "true"); } catch(e) { window.isAdminAuth = true; }
    $("loginError").style.display = "none";
    loginScreen.style.display = "none";
    dashboard.style.display = "flex";
    toast("ACCESS GRANTED.");
    loadDashboard();
  } else {
    $("loginError").style.display = "block";
    toast("ACCESS DENIED.");
  }
}

function logoutAdmin() {
  try { sessionStorage.removeItem("avexAdminAuth"); } catch(e) { window.isAdminAuth = false; }
  location.reload();
}

try {
  if (sessionStorage.getItem("avexAdminAuth") === "true" || window.isAdminAuth === true) {
    loginScreen.style.display = "none";
    dashboard.style.display = "flex";
    loadDashboard();
  }
} catch(e) {}

// ===== DATA STORAGE =====
function getCategories() {
  let cats = null;
  try { cats = JSON.parse(localStorage.getItem("avexCategories")); } catch(e) {}
  if (!cats) {
    cats = [
      {id: "pfp", name: "PFP"},
      {id: "edit", name: "EDIT"},
      {id: "song", name: "SONG"},
      {id: "introoutro", name: "INTRO/OUTRO"},
      {id: "twixtor", name: "TWIXTOR"},
      {id: "ccpack", name: "CC PACK"}
    ];
    try { localStorage.setItem("avexCategories", JSON.stringify(cats)); } catch(e) {}
  }
  return cats;
}

function getProducts() {
  let products = null;
  try { products = JSON.parse(localStorage.getItem("avexProducts")); } catch(e) {}
  if (!products) {
    products = [
      {id:1, name:"Shadow PFP Pack #01", type:"pfp", price:7.99, deliverable: ["Image (JPG/PNG)"], link:"#", featured: true},
      {id:2, name:"Neon PFP #02", type:"pfp", price:3, deliverable: ["Image (JPG/PNG)"], link:"#", featured: false},
      {id:3, name:"AVEX Edit Preset #01", type:"edit", price:5, deliverable: ["Preset File (.xmp)"], link:"#", featured: true},
      {id:4, name:"Midnight Drive", type:"song", price:2, deliverable: ["Audio File (.mp3)"], link:"#", featured: true},
      {id:5, name:"Cinematic Intro/Outro", type:"introoutro", price:8, deliverable: ["Video File (.mp4)"], link:"#", featured: true},
      {id:6, name:"Dark Impact Twixtor", type:"twixtor", price:3, deliverable: ["Video Clip (.mp4)"], link:"#", featured: true},
      {id:7, name:"Velocity CC Pack", type:"ccpack", price:6, deliverable: ["Color Correction Pack"], link:"#", featured: true},
      {id:8, name:"Night Motion CC Pack", type:"ccpack", price:9, deliverable: ["Color Correction Pack"], link:"#", featured: false}
    ];
    try { localStorage.setItem("avexProducts", JSON.stringify(products)); } catch(e) {}
  }
  return products;
}

// ===== DELIVERABLES HELPERS =====
function addDeliverableInput(containerId, value = "") {
  const container = $(containerId);
  const div = document.createElement("div");
  div.className = "deliverable-input-group";
  div.innerHTML = `
    <input type="text" placeholder="e.g. Preset File (.xmp)" value="${value}">
    <button type="button" onclick="this.parentElement.remove()">×</button>
  `;
  container.appendChild(div);
}

function getDeliverables(containerId) {
  const container = $(containerId);
  const inputs = container.querySelectorAll("input");
  const list = [];
  inputs.forEach(input => {
    if (input.value.trim() !== "") list.push(input.value.trim());
  });
  return list;
}

// ===== DASHBOARD LOGIC =====
function loadDashboard() {
  renderCategories();
  renderAdminProducts();
  $("statProducts").innerText = getProducts().length;
  $("statCategories").innerText = getCategories().length;
}

// --- CATEGORIES ---
function renderCategories() {
  const cats = getCategories();
  const container = $("categoryList");
  
  container.innerHTML = cats.map(c => `
    <div class="cat-chip">
      ${c.name.toUpperCase()}
      <button onclick="deleteCategory('${c.id}')" title="Delete Category">×</button>
    </div>
  `).join("");

  $("prodType").innerHTML = cats.map(c => `<option value="${c.id}">${c.name.toUpperCase()}</option>`).join("");
  $("editProdType").innerHTML = cats.map(c => `<option value="${c.id}">${c.name.toUpperCase()}</option>`).join("");
}

function addCategory() {
  const input = $("newCatInput");
  const name = input.value.trim();
  if (!name) return toast("Enter a category name.");

  const id = name.toLowerCase().replace(/\s+/g, '');
  const cats = getCategories();
  
  if (cats.find(c => c.id === id)) return toast("Category already exists!");

  cats.push({ id: id, name: name });
  try { localStorage.setItem("avexCategories", JSON.stringify(cats)); } catch(e) {}
  
  input.value = "";
  loadDashboard();
  toast("CATEGORY ADDED.");
}

function deleteCategory(id) {
  if (getCategories().length <= 1) return toast("You must have at least 1 category.");
  
  const productsToDelete = getProducts().filter(p => p.type === id).length;
  const confirmMsg = productsToDelete > 0 
    ? `Warning: Deleting this category will also permanently delete ${productsToDelete} product(s) inside it. Continue?`
    : "Delete this category?";

  if (!confirm(confirmMsg)) return;

  let cats = getCategories();
  cats = cats.filter(c => c.id !== id);
  try { localStorage.setItem("avexCategories", JSON.stringify(cats)); } catch(e) {}

  let products = getProducts();
  products = products.filter(p => p.type !== id);
  try { localStorage.setItem("avexProducts", JSON.stringify(products)); } catch(e) {}
  
  loadDashboard();
  toast("CATEGORY AND ASSOCIATED PRODUCTS DELETED.");
}

// --- PRODUCTS ---
function renderAdminProducts() {
  const products = getProducts();
  const cats = getCategories();
  const tbody = $("adminProductList");
  
  tbody.innerHTML = products.map(p => {
    const cat = cats.find(c => c.id === p.type) || {name: p.type};
    
    // If this product is featured, style the star button differently
    const starBtn = p.featured 
      ? `<button class="btn-feature active" onclick="toggleFeature(${p.id})">★ FEATURED</button>`
      : `<button class="btn-feature" onclick="toggleFeature(${p.id})">☆ FEATURE</button>`;
    
    return `
      <tr>
        <td>#0${p.id}</td>
        <td style="font-weight:bold;">${p.name}</td>
        <td><span style="color:var(--red); font-size:8px; border:1px solid var(--red); padding:3px 6px; border-radius:10px;">${cat.name.toUpperCase()}</span></td>
        <td>$${parseFloat(p.price).toFixed(2)}</td>
        <td>
          ${starBtn}
          <button class="btn-edit" onclick="openEditModal(${p.id})">EDIT</button>
          <button class="btn-delete" onclick="deleteProduct(${p.id})">DELETE</button>
        </td>
      </tr>
    `;
  }).join("");
}

function toggleFeature(id) {
  let products = getProducts();
  const p = products.find(x => x.id === id);
  if (!p) return;

  // If it's already featured, just unfeature it
  if (p.featured) {
    p.featured = false;
  } else {
    // Unfeature all other products in this category
    products.forEach(prod => {
      if (prod.type === p.type) prod.featured = false;
    });
    // Feature this one
    p.featured = true;
  }

  try { localStorage.setItem("avexProducts", JSON.stringify(products)); } catch(e) {}
  loadDashboard();
  toast(p.featured ? "PRODUCT FEATURED." : "PRODUCT UNFEATURED.");
}

function openAddModal() {
  $("addDeliverablesList").innerHTML = "";
  addDeliverableInput("addDeliverablesList");
  $("prodLink").value = "";
  $("addModal").classList.add("show");
}

function closeModal(id) {
  $(id).classList.remove("show");
}

function addProduct() {
  const name = $("prodName").value.trim();
  const type = $("prodType").value;
  const price = parseFloat($("prodPrice").value);
  const image = $("prodImage").value.trim();
  const desc = $("prodDesc").value.trim();
  const compat = $("prodCompat").value.trim();
  const deliverable = getDeliverables("addDeliverablesList");
  const link = $("prodLink").value.trim();

  if (!name || !price) return toast("Name and Price are required.");

  const products = getProducts();
  const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
  
  // If this is the first product in this category, feature it by default
  const isFirstInCategory = !products.find(p => p.type === type);
  
  const newProduct = { id: newId, name, type, price, image, desc, compat, deliverable, link, featured: isFirstInCategory };
  products.push(newProduct);
  try { localStorage.setItem("avexProducts", JSON.stringify(products)); } catch(e) {}
  
  closeModal("addModal");
  $("prodName").value = ""; $("prodPrice").value = ""; $("prodImage").value = "";
  $("prodDesc").value = ""; $("prodCompat").value = ""; $("prodLink").value = "";

  loadDashboard();
  toast("PRODUCT ADDED.");
}

function deleteProduct(id) {
  if (!confirm("Are you sure you want to delete this product?")) return;
  let products = getProducts();
  products = products.filter(p => p.id !== id);
  try { localStorage.setItem("avexProducts", JSON.stringify(products)); } catch(e) {}
  loadDashboard();
  toast("PRODUCT DELETED.");
}

// --- EDITING LOGIC ---
function openEditModal(id) {
  const products = getProducts();
  const p = products.find(x => x.id === id);
  if (!p) return;

  $("editProdId").value = p.id;
  $("editProdName").value = p.name;
  $("editProdType").value = p.type;
  $("editProdPrice").value = p.price;
  $("editProdImage").value = p.image || "";
  $("editProdDesc").value = p.desc || "";
  $("editProdCompat").value = p.compat || "";
  $("editProdLink").value = p.link || "";

  $("editDeliverablesList").innerHTML = "";
  if (p.deliverable && p.deliverable.length > 0) {
    p.deliverable.forEach(d => addDeliverableInput("editDeliverablesList", d));
  } else {
    addDeliverableInput("editDeliverablesList");
  }

  $("editModal").classList.add("show");
}

function saveEditedProduct() {
  const id = parseInt($("editProdId").value);
  const name = $("editProdName").value.trim();
  const type = $("editProdType").value;
  const price = parseFloat($("editProdPrice").value);
  const image = $("editProdImage").value.trim();
  const desc = $("editProdDesc").value.trim();
  const compat = $("editProdCompat").value.trim();
  const deliverable = getDeliverables("editDeliverablesList");
  const link = $("editProdLink").value.trim();

  if (!name || !price) return toast("Name and Price are required.");

  let products = getProducts();
  const index = products.findIndex(p => p.id === id);
  
  if (index !== -1) {
    // Keep the featured status intact when editing
    const wasFeatured = products[index].featured;
    products[index] = { id, name, type, price, image, desc, compat, deliverable, link, featured: wasFeatured };
    try { localStorage.setItem("avexProducts", JSON.stringify(products)); } catch(e) {}
    
    closeModal("editModal");
    loadDashboard();
    toast("PRODUCT UPDATED.");
  }
}

// ===== TOAST =====
function toast(s) {
  const t = $("toast");
  t.textContent = s;
  t.classList.add("show");
  clearTimeout(window.tt);
  window.tt = setTimeout(() => t.classList.remove("show"), 3000);
}
