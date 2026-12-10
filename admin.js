// ===== CONFIGURATION =====
const ADMIN_EMAIL = "avexedit111@gmail.com"; 
const ADMIN_PASSWORD = "Quant25@stro13"; 

import { getFirestore, collection, getDocs, doc, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const app = window.firebaseApp;
const db = getFirestore(app);

const $ = id => document.getElementById(id);
const loginScreen = $("loginScreen");
const dashboard = $("dashboard");

let globalProducts = [];
let globalCategories = [];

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
window.loginAdmin = loginAdmin;

function logoutAdmin() {
  try { sessionStorage.removeItem("avexAdminAuth"); } catch(e) { window.isAdminAuth = false; }
  location.reload();
}
window.logoutAdmin = logoutAdmin;

try {
  if (sessionStorage.getItem("avexAdminAuth") === "true" || window.isAdminAuth === true) {
    loginScreen.style.display = "none";
    dashboard.style.display = "flex";
    loadDashboard();
  }
} catch(e) {}

// ===== FIREBASE DATA FETCHING =====
async function fetchData() {
  try {
    const catSnapshot = await getDocs(collection(db, "categories"));
    globalCategories = catSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // If no categories exist in Firebase, create defaults
    if (globalCategories.length === 0) {
      globalCategories = [
        {id: "pfp", name: "PFP"}, {id: "edit", name: "EDIT"}, {id: "song", name: "SONG"},
        {id: "introoutro", name: "INTRO/OUTRO"}, {id: "twixtor", name: "TWIXTOR"}, {id: "ccpack", name: "CC PACK"}
      ];
      for (let cat of globalCategories) { await setDoc(doc(db, "categories", cat.id), cat); }
    }

    const prodSnapshot = await getDocs(collection(db, "products"));
    globalProducts = prodSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    globalProducts.sort((a, b) => parseInt(a.id) - parseInt(b.id));
  } catch (e) {
    console.error("Firebase error:", e);
    toast("Error connecting to database.");
  }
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
window.addDeliverableInput = addDeliverableInput;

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
async function loadDashboard() {
  await fetchData();
  renderCategories();
  renderAdminProducts();
  $("statProducts").innerText = globalProducts.length;
  $("statCategories").innerText = globalCategories.length;
}

// --- CATEGORIES ---
function renderCategories() {
  const container = $("categoryList");
  container.innerHTML = globalCategories.map(c => `
    <div class="cat-chip">
      ${c.name.toUpperCase()}
      <button onclick="deleteCategory('${c.id}')" title="Delete Category">×</button>
    </div>
  `).join("");

  // Populate dropdowns only if categories exist
  if (globalCategories.length > 0) {
    $("prodType").innerHTML = globalCategories.map(c => `<option value="${c.id}">${c.name.toUpperCase()}</option>`).join("");
    $("editProdType").innerHTML = globalCategories.map(c => `<option value="${c.id}">${c.name.toUpperCase()}</option>`).join("");
  } else {
    $("prodType").innerHTML = `<option value="">Loading...</option>`;
    $("editProdType").innerHTML = `<option value="">Loading...</option>`;
  }
}

async function addCategory() {
  const input = $("newCatInput");
  const name = input.value.trim();
  if (!name) return toast("Enter a category name.");

  const id = name.toLowerCase().replace(/\s+/g, '');
  if (globalCategories.find(c => c.id === id)) return toast("Category already exists!");

  try {
    await setDoc(doc(db, "categories", id), { id: id, name: name });
    input.value = "";
    loadDashboard();
    toast("CATEGORY ADDED TO CLOUD.");
  } catch(e) {
    toast("Error saving category.");
  }
}
window.addCategory = addCategory;

async function deleteCategory(id) {
  if (globalCategories.length <= 1) return toast("You must have at least 1 category.");
  const productsToDelete = globalProducts.filter(p => p.type === id).length;
  const confirmMsg = productsToDelete > 0 
    ? `Warning: Deleting this category will also permanently delete ${productsToDelete} product(s) from the cloud. Continue?`
    : "Delete this category?";
  if (!confirm(confirmMsg)) return;

  try {
    await deleteDoc(doc(db, "categories", id));
    for (let p of globalProducts.filter(p => p.type === id)) {
      await deleteDoc(doc(db, "products", p.id.toString()));
    }
    loadDashboard();
    toast("CATEGORY AND PRODUCTS DELETED FROM CLOUD.");
  } catch(e) {
    toast("Error deleting.");
  }
}
window.deleteCategory = deleteCategory;

// --- PRODUCTS ---
function renderAdminProducts() {
  const tbody = $("adminProductList");
  tbody.innerHTML = globalProducts.map(p => {
    const cat = globalCategories.find(c => c.id === p.type) || {name: p.type};
    const starBtn = p.featured 
      ? `<button class="btn-feature active" onclick="toggleFeature('${p.id}')">★ FEATURED</button>`
      : `<button class="btn-feature" onclick="toggleFeature('${p.id}')">☆ FEATURE</button>`;
    
    return `
      <tr>
        <td>#${p.id}</td>
        <td style="font-weight:bold;">${p.name}</td>
        <td><span style="color:var(--red); font-size:8px; border:1px solid var(--red); padding:3px 6px; border-radius:10px;">${cat.name.toUpperCase()}</span></td>
        <td>$${parseFloat(p.price).toFixed(2)}</td>
        <td>
          ${starBtn}
          <button class="btn-edit" onclick="openEditModal('${p.id}')">EDIT</button>
          <button class="btn-delete" onclick="deleteProduct('${p.id}')">DELETE</button>
        </td>
      </tr>
    `;
  }).join("");
}

async function toggleFeature(id) {
  let p = globalProducts.find(x => x.id === id);
  if (!p) return;
  const newFeatureStatus = !p.featured;

  try {
    if (newFeatureStatus) {
      for (let prod of globalProducts.filter(x => x.type === p.type)) {
        await setDoc(doc(db, "products", prod.id.toString()), { ...prod, featured: false });
      }
    }
    await setDoc(doc(db, "products", p.id.toString()), { ...p, featured: newFeatureStatus });
    loadDashboard();
    toast(newFeatureStatus ? "PRODUCT FEATURED." : "PRODUCT UNFEATURED.");
  } catch(e) {
    toast("Error updating.");
  }
}
window.toggleFeature = toggleFeature;

async function openAddModal() {
  // Force a fresh fetch of categories right before opening so the dropdown is definitely populated
  const catSnapshot = await getDocs(collection(db, "categories"));
  globalCategories = catSnapshot.docs.map(doc => doc.data());
  
  $("prodType").innerHTML = globalCategories.map(c => `<option value="${c.id}">${c.name.toUpperCase()}</option>`).join("");
  $("addDeliverablesList").innerHTML = "";
  addDeliverableInput("addDeliverablesList");
  $("prodLink").value = "";
  $("addModal").classList.add("show");
}
window.openAddModal = openAddModal;

function closeModal(id) {
  $(id).classList.remove("show");
}
window.closeModal = closeModal;

async function addProduct() {
  const name = $("prodName").value.trim();
  const type = $("prodType").value;
  const price = parseFloat($("prodPrice").value);
  const image = $("prodImage").value.trim();
  const desc = $("prodDesc").value.trim();
  const compat = $("prodCompat").value.trim();
  const deliverable = getDeliverables("addDeliverablesList");
  const link = $("prodLink").value.trim();

  if (!name || !price || !type) return toast("Name, Price, and Category are required.");

  const newId = Date.now().toString(); 
  const isFirstInCategory = !globalProducts.find(p => p.type === type);
  
  const newProduct = { id: newId, name, type, price, image, desc, compat, deliverable, link, featured: isFirstInCategory };
  
  try {
    await setDoc(doc(db, "products", newId), newProduct);
    closeModal("addModal");
    $("prodName").value = ""; $("prodPrice").value = ""; $("prodImage").value = "";
    $("prodDesc").value = ""; $("prodCompat").value = ""; $("prodLink").value = "";
    loadDashboard();
    toast("PRODUCT SAVED TO CLOUD.");
  } catch(e) {
    toast("Error saving product.");
  }
}
window.addProduct = addProduct;

async function deleteProduct(id) {
  if (!confirm("Are you sure you want to delete this product from the cloud?")) return;
  try {
    await deleteDoc(doc(db, "products", id.toString()));
    loadDashboard();
    toast("PRODUCT DELETED FROM CLOUD.");
  } catch(e) {
    toast("Error deleting product.");
  }
}
window.deleteProduct = deleteProduct;

// --- EDITING LOGIC ---
async function openEditModal(id) {
  // Fetch categories just in case
  const catSnapshot = await getDocs(collection(db, "categories"));
  globalCategories = catSnapshot.docs.map(doc => doc.data());
  
  const p = globalProducts.find(x => x.id === id);
  if (!p) return;

  $("editProdType").innerHTML = globalCategories.map(c => `<option value="${c.id}">${c.name.toUpperCase()}</option>`).join("");
  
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
window.openEditModal = openEditModal;

async function saveEditedProduct() {
  const id = $("editProdId").value;
  const name = $("editProdName").value.trim();
  const type = $("editProdType").value;
  const price = parseFloat($("editProdPrice").value);
  const image = $("editProdImage").value.trim();
  const desc = $("editProdDesc").value.trim();
  const compat = $("editProdCompat").value.trim();
  const deliverable = getDeliverables("editDeliverablesList");
  const link = $("editProdLink").value.trim();

  if (!name || !price || !type) return toast("Name, Price, and Category are required.");

  const existing = globalProducts.find(p => p.id === id);
  const wasFeatured = existing ? existing.featured : false;
  
  try {
    await setDoc(doc(db, "products", id), { id, name, type, price, image, desc, compat, deliverable, link, featured: wasFeatured });
    closeModal("editModal");
    loadDashboard();
    toast("PRODUCT UPDATED IN CLOUD.");
  } catch(e) {
    toast("Error updating product.");
  }
}
window.saveEditedProduct = saveEditedProduct;

// ===== TOAST =====
function toast(s) {
  const t = $("toast");
  t.textContent = s;
  t.classList.add("show");
  clearTimeout(window.tt);
  window.tt = setTimeout(() => t.classList.remove("show"), 3000);
}
