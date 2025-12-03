// ---- Data ----
const products = [
  { id: "p1", name: "Classic T-Shirt", price: 499, desc: "100% cotton, everyday fit", imgText: "T-Shirt" },
  { id: "p2", name: "Denim Jeans", price: 1499, desc: "Slim fit, mid-rise", imgText: "Jeans" },
  { id: "p3", name: "Sneakers", price: 2499, desc: "Breathable mesh, cushioned sole", imgText: "Sneakers" },
  { id: "p4", name: "Backpack", price: 1299, desc: "20L, water-resistant", imgText: "Backpack" },
  { id: "p5", name: "Wireless Earbuds", price: 1999, desc: "BT 5.3, 24h battery", imgText: "Earbuds" }
];

const TAX_RATE = 0.05; // 5%

// ---- State ----
const cart = loadCart();

// ---- DOM ----
const productGrid = document.getElementById("product-grid");
const cartItems = document.getElementById("cart-items");
const subtotalEl = document.getElementById("subtotal");
const taxEl = document.getElementById("tax");
const totalEl = document.getElementById("total");
const cartCountEl = document.getElementById("cart-count");
const checkoutBtn = document.getElementById("checkout-btn");
const clearCartBtn = document.getElementById("clear-cart-btn");

const productsView = document.getElementById("products-view");
const cartView = document.getElementById("cart-view");
const checkoutView = document.getElementById("checkout-view");
document.getElementById("view-products").addEventListener("click", (e) => {
  e.preventDefault(); showView("products");
});
document.getElementById("view-cart").addEventListener("click", (e) => {
  e.preventDefault(); showView("cart");
});
document.getElementById("year").textContent = new Date().getFullYear();

// ---- Render Products ----
function renderProducts() {
  productGrid.innerHTML = "";
  products.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="img">${p.imgText}</div>
      <div class="content">
        <div class="name">${p.name}</div>
        <div class="muted">${p.desc}</div>
        <div class="price">₹${formatINR(p.price)}</div>
        <button class="btn primary" data-id="${p.id}">Add to cart</button>
      </div>
    `;
    productGrid.appendChild(card);
  });

  productGrid.querySelectorAll("button[data-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      addToCart(btn.dataset.id);
    });
  });
}

// ---- Cart Logic ----
function addToCart(productId) {
  const item = cart.find(i => i.id === productId);
  if (item) item.qty += 1;
  else cart.push({ id: productId, qty: 1 });
  saveCart();
  renderCart();
  updateCartCount();
  showView("cart");
}

function updateQty(productId, qty) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty = Math.max(1, qty);
  saveCart();
  renderCart();
  updateCartCount();
}

function removeItem(productId) {
  const idx = cart.findIndex(i => i.id === productId);
  if (idx !== -1) cart.splice(idx, 1);
  saveCart();
  renderCart();
  updateCartCount();
}

function clearCart() {
  cart.splice(0, cart.length);
  saveCart();
  renderCart();
  updateCartCount();
}

// ---- Render Cart ----
function renderCart() {
  cartItems.innerHTML = "";
  if (cart.length === 0) {
    cartItems.innerHTML = `<p class="muted">Your cart is empty.</p>`;
  } else {
    cart.forEach(ci => {
      const p = products.find(x => x.id === ci.id);
      const lineTotal = p.price * ci.qty;
      const el = document.createElement("div");
      el.className = "cart-item";
      el.innerHTML = `
        <div>
          <div><strong>${p.name}</strong></div>
          <div class="muted">₹${formatINR(p.price)} each</div>
        </div>
        <div class="qty">
          <button class="btn" data-action="dec" data-id="${p.id}">-</button>
          <input type="number" min="1" value="${ci.qty}" data-id="${p.id}">
          <button class="btn" data-action="inc" data-id="${p.id}">+</button>
        </div>
        <div>
          <div><strong>₹${formatINR(lineTotal)}</strong></div>
          <button class="btn danger" data-action="remove" data-id="${p.id}">Remove</button>
        </div>
      `;
      cartItems.appendChild(el);
    });
  }

  cartItems.querySelectorAll("button[data-action]").forEach(btn => {
    const id = btn.dataset.id;
    btn.addEventListener("click", () => {
      const action = btn.dataset.action;
      const item = cart.find(i => i.id === id);
      if (!item) return;
      if (action === "dec") updateQty(id, item.qty - 1);
      if (action === "inc") updateQty(id, item.qty + 1);
      if (action === "remove") removeItem(id);
    });
  });

  cartItems.querySelectorAll("input[type='number']").forEach(inp => {
    inp.addEventListener("change", () => {
      const id = inp.dataset.id;
      const val = parseInt(inp.value || "1", 10);
      updateQty(id, val);
    });
  });

  const subtotal = cart.reduce((sum, ci) => {
    const p = products.find(x => x.id === ci.id);
    return sum + p.price * ci.qty;
  }, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax;

  subtotalEl.textContent = `₹${formatINR(subtotal)}`;
  taxEl.textContent = `₹${formatINR(tax)}`;
  totalEl.textContent = `₹${formatINR(total)}`;
}

function updateCartCount() {
  const count = cart.reduce((sum, ci) => sum + ci.qty, 0);
  cartCountEl.textContent = count;
}

// ---- Checkout ----
checkoutBtn.addEventListener("click", () => showView("checkout"));
clearCartBtn.addEventListener("click", clearCart);

document.getElementById("back-to-cart").addEventListener("click", () => showView("cart"));
document.getElementById("checkout-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const address = document.getElementById("address").value.trim();

  if (!name || !email || !address) return;

  const order = {
    id: "ORD-" + Date.now(),
    items: cart.map(ci => ({ ...ci })),
    amount: totalEl.textContent,
    customer: { name, email, address },
    createdAt: new Date().toISOString()
  };

  localStorage.setItem("lastOrder", JSON.stringify(order));
  clearCart();

  const status = document.getElementById("order-status");
  status.classList.remove("hidden");
  status.textContent = `Order placed! Your order ID is ${order.id}.`;
});

// ---- Utilities ----
function formatINR(n) {
  return (n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}
function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch {
    return [];
  }
}
function showView(name) {
  [productsView, cartView, checkoutView].forEach(v => v.classList.add("hidden"));
  if (name === "products") productsView.classList.remove("hidden");
  if (name === "cart") cartView.classList.remove("hidden");
  if (name === "checkout") checkoutView.classList.remove("hidden");
}

// ---- Init ----
renderProducts();
renderCart();
updateCartCount();
showView("products");