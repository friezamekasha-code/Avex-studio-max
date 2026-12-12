const $ = id => document.getElementById(id);

// Expiration Time (24 hours in milliseconds)
const EXPIRATION_TIME = 24 * 60 * 60 * 1000;

window.addEventListener("load", () => {
  let purchasedItems = [];
  let purchaseTime = 0;
  
  try {
    purchasedItems = JSON.parse(localStorage.getItem("avexCart")) || [];
    // Get the time they "purchased" (or set it now if it doesn't exist)
    purchaseTime = parseInt(localStorage.getItem("avexPurchaseTime")) || Date.now();
    localStorage.setItem("avexPurchaseTime", purchaseTime);
  } catch (e) {}
  
  const list = $("deliveryList");
  const timerBox = $("timerBox");
  const expiredMsg = $("expiredMsg");
  const countdownEl = $("countdown");
  
  if (purchasedItems.length === 0) {
    list.innerHTML = `<p style="color:#ff1744; font-size:12px;">No purchase data found. If you already paid, please contact support.</p>`;
    timerBox.style.display = "none";
    return;
  }
  
  // Check if already expired on load
  const timePassed = Date.now() - purchaseTime;
  if (timePassed > EXPIRATION_TIME) {
    timerBox.style.display = "none";
    list.style.display = "none";
    expiredMsg.style.display = "block";
    return;
  }
  
  // Render Download Buttons
  list.innerHTML = purchasedItems.map(p => {
    const link = p.link || "#";
    return `
      <div class="delivery-item">
        <div>
          <h3>${p.name}</h3>
          <small>What you receive: ${p.deliverable ? p.deliverable.join(", ") : "Digital File"}</small>
        </div>
        <a href="${link}" target="_blank" class="download-btn">DOWNLOAD NOW ↓</a>
      </div>
    `;
  }).join("");
  
  // Start the Countdown Timer
  function updateTimer() {
    const now = Date.now();
    const timePassed = now - purchaseTime;
    const timeLeft = EXPIRATION_TIME - timePassed;
    
    if (timeLeft <= 0) {
      timerBox.style.display = "none";
      list.style.display = "none";
      expiredMsg.style.display = "block";
      localStorage.removeItem("avexCart"); // Clean up
      return;
    }
    
    // Calculate hours, minutes, seconds
    const hours = Math.floor(timeLeft / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
    
    countdownEl.textContent =
      `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    requestAnimationFrame(updateTimer);
  }
  
  updateTimer();
  
  // Clear cart so they don't buy again (optional, but good practice)
  // localStorage.removeItem("avexCart"); // Keep this commented if you want them to refresh and see the page again
});
