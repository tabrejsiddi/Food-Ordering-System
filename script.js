const JSON_URL =
  "https://storage.googleapis.com/acciojob-open-file-collections/appsmith-uploads/bb3807e9b0bc49958d39563eb1759406.json";

let menuItems = [];

const foodGridHome = document.getElementById("food-grid-home");
const foodGridMenu = document.getElementById("food-grid-menu");
const pageHome = document.getElementById("page-home");
const pageMenu = document.getElementById("page-menu");
const navLinks = document.querySelectorAll(".nav-link");
const searchInput = document.getElementById("search-input");
const orderOverlay = document.getElementById("order-overlay");
const orderDetails = document.getElementById("order-details");
const orderedItemsEl = document.getElementById("ordered-items");
const orderStatusText = document.getElementById("order-status-text");
const spinnerEl = document.getElementById("spinner");
const heroBanner = document.getElementById("hero-banner");
const orderNowBtn = document.getElementById("btn-order-now");

const stepOrder = document.getElementById("step-order");
const stepPrep = document.getElementById("step-prep");
const stepPay = document.getElementById("step-pay");
const stepDone = document.getElementById("step-done");
const line1 = document.getElementById("line-1");
const line2 = document.getElementById("line-2");
const line3 = document.getElementById("line-3");

function switchPage(page) {
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  navLinks.forEach((l) => l.classList.remove("active"));

  if (page === "menu") {
    pageMenu.classList.add("active");
  } else {
    pageHome.classList.add("active");
    document.getElementById("nav-home").classList.add("active");
  }
}

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const page = link.dataset.page;
    switchPage(page);
  });
});

heroBanner.addEventListener("click", () => switchPage("menu"));
orderNowBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  switchPage("menu");
});

searchInput.addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase().trim();
  filterCards(query);
});

function filterCards(query) {
  const allCards = document.querySelectorAll(".food-card");
  allCards.forEach((card) => {
    const name = card.dataset.name.toLowerCase();
    card.style.display = name.includes(query) ? "" : "none";
  });
}

function showSkeletons(container, count = 6) {
  let html = "";
  for (let i = 0; i < count; i++) {
    html += `
      <div class="skeleton-card">
        <div class="skeleton-img"></div>
        <div class="skeleton-text"></div>
        <div class="skeleton-text short"></div>
      </div>`;
  }
  container.innerHTML = html;
}

async function getMenu() {

  showSkeletons(foodGridHome, 3);
  showSkeletons(foodGridMenu, 6);

  try {
    const response = await fetch(JSON_URL);
    if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
    menuItems = await response.json();

    renderFoodCards(foodGridHome, menuItems.slice(0, 3));

    renderFoodCards(foodGridMenu, menuItems);
  } catch (error) {
    console.error("Failed to fetch menu:", error);
    foodGridHome.innerHTML = `<p style="color: var(--red); padding: 20px;">Failed to load menu. Please try again later.</p>`;
    foodGridMenu.innerHTML = `<p style="color: var(--red); padding: 20px;">Failed to load menu. Please try again later.</p>`;
  }
}

function renderFoodCards(container, items) {
  container.innerHTML = items
    .map(
      (item) => `
    <div class="food-card" data-name="${item.name}" data-id="${item.id}">
      <div class="food-card-img">
        <img src="${item.imgSrc}" alt="${item.name}" loading="lazy">
      </div>
      <div class="food-card-body">
        <div>
          <p class="food-card-name">${item.name}</p>
          <p class="food-card-price">$${item.price.toFixed(2)}/-</p>
        </div>
        <button class="food-card-add" title="Order ${item.name}" onclick="startOrderFlow()">+</button>
      </div>
    </div>`
    )
    .join("");
}

function TakeOrder() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        if (menuItems.length === 0) {
          reject("No menu items available to order.");
          return;
        }

        const shuffled = [...menuItems].sort(() => 0.5 - Math.random());
        const selectedItems = shuffled.slice(0, 3);

        const order = {
          items: selectedItems,
          total: selectedItems.reduce((sum, item) => sum + item.price, 0),
          order_time: new Date().toLocaleTimeString(),
        };

        resolve(order);
      } catch (err) {
        reject("Error taking order: " + err.message);
      }
    }, 2500);
  });
}

function orderPrep() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve({ order_status: true, paid: false });
      } catch (err) {
        reject("Error preparing order: " + err.message);
      }
    }, 1500);
  });
}

function payOrder() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve({ order_status: true, paid: true });
      } catch (err) {
        reject("Error processing payment: " + err.message);
      }
    }, 1000);
  });
}

function thankyouFnc() {
 
  spinnerEl.classList.add("hidden");
  orderStatusText.textContent = "Order Complete!";
  orderStatusText.style.color = "#4caf50";

  const thankYouDiv = document.createElement("div");
  thankYouDiv.classList.add("thankyou-message");
  thankYouDiv.innerHTML = `
    <div class="checkmark"><i class="fas fa-check-circle"></i></div>
    <h3>Thank You!</h3>
    <p>Thank you for eating with us today!</p>
  `;
  orderDetails.appendChild(thankYouDiv);

  setTimeout(() => {
    alert("Thank you for eating with us today!");
  }, 800);

  setTimeout(() => {
    closeOrderOverlay();
  }, 5000);
}

async function startOrderFlow() {
  
  resetOrderModal();
  orderOverlay.classList.add("show");

  try {
   
    stepOrder.classList.add("active");
    orderStatusText.textContent = "Taking your order...";

    const order = await TakeOrder();

    stepOrder.classList.remove("active");
    stepOrder.classList.add("completed");
    line1.classList.add("filled");

    displayOrderedItems(order.items);

    stepPrep.classList.add("active");
    orderStatusText.textContent = "Chef is preparing your food...";

    const prepResult = await orderPrep();
    console.log("Prep result:", prepResult);

    stepPrep.classList.remove("active");
    stepPrep.classList.add("completed");
    line2.classList.add("filled");

    stepPay.classList.add("active");
    orderStatusText.textContent = "Processing payment...";

    const payResult = await payOrder();
    console.log("Payment result:", payResult);

    stepPay.classList.remove("active");
    stepPay.classList.add("completed");
    line3.classList.add("filled");

    stepDone.classList.add("completed");

    if (payResult.paid === true) {
      thankyouFnc();
    }
  } catch (error) {
    console.error("Order flow error:", error);
    spinnerEl.classList.add("hidden");
    orderStatusText.textContent = `Error: ${error}`;
    orderStatusText.style.color = "#f44336";
  }
}

function displayOrderedItems(items) {
  orderedItemsEl.innerHTML = items
    .map(
      (item, i) => `
    <div class="ordered-item" style="animation-delay: ${i * 0.15}s">
      <img src="${item.imgSrc}" alt="${item.name}">
      <p>${item.name}</p>
      <span>$${item.price.toFixed(2)}/-</span>
    </div>`
    )
    .join("");
}
function resetOrderModal() {
  [stepOrder, stepPrep, stepPay, stepDone].forEach((step) => {
    step.classList.remove("completed", "active");
  });
  [line1, line2, line3].forEach((line) => {
    line.classList.remove("filled");
  });

  spinnerEl.classList.remove("hidden");
  orderStatusText.textContent = "Taking your order...";
  orderStatusText.style.color = "";
  orderedItemsEl.innerHTML = "";

  const existingThankYou = orderDetails.querySelector(".thankyou-message");
  if (existingThankYou) existingThankYou.remove();
}
function closeOrderOverlay() {
  orderOverlay.classList.remove("show");
}

orderOverlay.addEventListener("click", (e) => {
  if (e.target === orderOverlay) {
    closeOrderOverlay();
  }
});
window.addEventListener("load", () => {
  getMenu();
});
