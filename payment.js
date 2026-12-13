const $ = id => document.getElementById(id);

// Show Telebirr Details
function showTelebirr() {
  $("telebirr-details").style.display = "block";
  $("intl-card").style.opacity = "0.5"; // Dim the other option
  $("intl-card").style.pointerEvents = "none";
  toast("Please complete the Telebirr payment.");
}
window.showTelebirr = showTelebirr;

// NEW: Copy Phone Number Function
function copyPhoneNumber() {
  const phone = $("telebirr-phone").innerText;
  navigator.clipboard.writeText(phone).then(() => {
    toast("PHONE NUMBER COPIED!");
  }).catch(() => {
    toast("Failed to copy. Please select manually.");
  });
}
window.copyPhoneNumber = copyPhoneNumber;

// Verify Telebirr Payment (Manual for now)
function verifyTelebirr() {
  const ref = $("telebirrRef").value.trim();
  if (!ref) return toast("Please enter your Transaction ID.");
  
  toast("Verification in progress...");
  
  localStorage.setItem("avexPaymentRef", ref);
  
  setTimeout(() => {
    window.location.href = "success.html";
  }, 1500);
}
window.verifyTelebirr = verifyTelebirr;

// International Payment (Payoneer/Stripe placeholder)
function payInternational() {
  toast("Connecting to Payoneer...");
  setTimeout(() => {
    window.location.href = "success.html";
  }, 1500);
}
window.payInternational = payInternational;

// Toast function
function toast(s) {
  const t = $("toast");
  if(!t) return;
  t.textContent = s;
  t.classList.add("show");
  clearTimeout(window.tt);
  window.tt = setTimeout(() => t.classList.remove("show"), 3000);
}
