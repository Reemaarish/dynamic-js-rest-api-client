const productsEl = document.getElementById("products");
const statusEl = document.getElementById("status");
const searchEl = document.getElementById("search");
const sortEl = document.getElementById("sort");
const categoriesEl = document.getElementById("categories");

let products = [];
let activeCategory = "All";

function renderProducts() {
  const searchText = searchEl.value.toLowerCase();

  let filtered = products.filter(product => {
    const matchesSearch = product.title.toLowerCase().includes(searchText);
    const matchesCategory =
      activeCategory === "All" || product.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  if (sortEl.value === "low") filtered.sort((a, b) => a.price - b.price);
  if (sortEl.value === "high") filtered.sort((a, b) => b.price - a.price);
  if (sortEl.value === "name") filtered.sort((a, b) => a.title.localeCompare(b.title));

  productsEl.innerHTML = filtered.map(product => `
    <article class="product-card">
      <img src="${product.image}" alt="${product.title}">
      <h3>${product.title}</h3>
      <p class="category">${product.category}</p>
      <p class="price">$${product.price.toFixed(2)}</p>
      <button class="cart-button" data-id="${product.id}">Add to cart</button>
    </article>
  `).join("");

  statusEl.textContent = filtered.length
    ? `${filtered.length} products found`
    : "No products found. Try another search.";
}

function renderCategories() {
  const categories = ["All", ...new Set(products.map(product => product.category))];

  categoriesEl.innerHTML = categories.map(category => `
    <button class="category-button ${category === activeCategory ? "active" : ""}"
      data-category="${category}">${category}</button>
  `).join("");
}

async function loadProducts() {
  statusEl.textContent = "Loading products...";

  productsEl.innerHTML = `
    <div class="skeleton"></div>
    <div class="skeleton"></div>
    <div class="skeleton"></div>
  `;

  try {
    const cached = localStorage.getItem("shoplite-products");

    if (cached) {
      products = JSON.parse(cached);
    } else {
      products = await fetchProducts();
      localStorage.setItem("shoplite-products", JSON.stringify(products));
    }

    renderCategories();
    renderProducts();
  } catch (error) {
    statusEl.textContent = "Couldn't load products. Check your connection and refresh.";
    productsEl.innerHTML = "";
  }
}

searchEl.addEventListener("input", renderProducts);
sortEl.addEventListener("change", renderProducts);

categoriesEl.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;
  renderCategories();
  renderProducts();
});

productsEl.addEventListener("click", event => {
  const button = event.target.closest(".cart-button");
  if (!button) return;

  const cart = JSON.parse(localStorage.getItem("shoplite-cart") || "[]");
  cart.push(Number(button.dataset.id));
  localStorage.setItem("shoplite-cart", JSON.stringify(cart));

  button.textContent = "Added!";
});

loadProducts();
