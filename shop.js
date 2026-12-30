/* shop.js - Thành viên 2: explore / detail / favorites / cart
   Dữ liệu sản phẩm lấy bằng fetch() từ products.json (có thể đổi sang API/Firestore
   chỉ bằng cách sửa hàm getProducts). */

const CART_KEY = "artCart"; // dùng chung khóa với script.js của trang chủ

/* ---------- Tiện ích ---------- */
function formatMoney(v) {
  return Number(v).toLocaleString("vi-VN") + " đ";
}
function esc(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}
function readJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch (e) {
    return fallback;
  }
}
function showToast(text) {
  let box = document.getElementById("toastBox");
  if (!box) {
    box = document.createElement("div");
    box.id = "toastBox";
    box.className = "toast-container position-fixed bottom-0 end-0 p-3";
    document.body.appendChild(box);
  }
  const t = document.createElement("div");
  t.className = "toast align-items-center text-bg-dark border-0 show";
  t.innerHTML = '<div class="d-flex"><div class="toast-body"></div></div>';
  t.querySelector(".toast-body").textContent = text;
  box.appendChild(t);
  setTimeout(() => t.remove(), 2000);
}

/* ---------- Dữ liệu sản phẩm (async/await + try/catch) ---------- */
let productCache = null;
async function getProducts() {
  if (productCache) return productCache;
  const res = await fetch("products.json");
  if (!res.ok) throw new Error("HTTP " + res.status);
  productCache = await res.json();
  return productCache;
}

/* ---------- Người dùng / Yêu thích / Giỏ hàng ---------- */
function currentUser() {
  return sessionStorage.getItem("artUser");
}
function favKey() {
  return "favorites_" + (currentUser() || "guest");
}
function getFavorites() {
  return readJSON(favKey(), []);
}
function isFavorite(id) {
  return getFavorites().includes(id);
}
function toggleFavorite(id) {
  let favs = getFavorites();
  if (favs.includes(id)) {
    favs = favs.filter((x) => x !== id);
    showToast("Đã bỏ khỏi yêu thích");
  } else {
    favs.push(id);
    showToast("Đã thêm vào yêu thích");
  }
  localStorage.setItem(favKey(), JSON.stringify(favs));
  return favs.includes(id);
}
function getCart() {
  return readJSON(CART_KEY, []);
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}
function addProductToCart(product) {
  const cart = getCart();
  const item = cart.find((i) => i.name === product.name);
  if (item) item.quantity++;
  else cart.push({ name: product.name, price: product.price, quantity: 1 });
  saveCart(cart);
  showToast('Đã thêm "' + product.name + '" vào giỏ');
}
function updateCartBadge() {
  const el = document.getElementById("cart-count");
  if (el) el.textContent = getCart().reduce((s, i) => s + i.quantity, 0);
}

/* ---------- Thanh điều hướng dùng chung ---------- */
function renderNavbar(active) {
  const holder = document.getElementById("navbar");
  if (!holder) return;
  const link = (href, text, key) =>
    `<li class="nav-item"><a class="nav-link ${active === key ? "active" : ""}" href="${href}">${text}</a></li>`;
  const user = currentUser();
  const authArea = user
    ? `<span class="text-white me-2">Xin chào, ${esc(user)}</span>
       <button id="navLogout" class="btn btn-outline-light btn-sm me-2">Đăng xuất</button>`
    : `<a class="btn btn-outline-light btn-sm me-2" href="login.html">Đăng nhập</a>`;
  holder.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
      <div class="container">
        <a class="navbar-brand" href="index.html"><img src="images/logo.png" width="35" alt="Logo"></a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="nav">
          <ul class="navbar-nav me-auto gap-lg-3">
            ${link("index.html", "Trang chủ", "home")}
            ${link("explore.html", "Khám phá", "explore")}
            ${link("favorites.html", "Yêu thích", "favorites")}
          </ul>
          ${authArea}
          <a class="btn btn-outline-light" href="cart.html">Giỏ hàng
            <span id="cart-count" class="badge bg-danger">0</span></a>
        </div>
      </div>
    </nav>`;
  const out = document.getElementById("navLogout");
  if (out) {
    out.addEventListener("click", () => {
      sessionStorage.removeItem("artUser");
      window.location.href = "login.html";
    });
  }
  updateCartBadge();
}

/* ---------- Thẻ sản phẩm dùng chung ---------- */
function productCard(p) {
  const fav = isFavorite(p.id);
  const old = p.oldPrice
    ? `<del class="text-secondary me-2">${formatMoney(p.oldPrice)}</del>`
    : "";
  return `
  <div class="col">
    <article class="card h-100 border-0 shadow-sm position-relative">
      ${p.badge ? `<span class="badge bg-danger position-absolute top-0 start-0 m-3">${esc(p.badge)}</span>` : ""}
      <button class="btn btn-light btn-sm position-absolute top-0 end-0 m-2 rounded-circle fav-btn ${fav ? "text-danger" : ""}"
              data-id="${esc(p.id)}" aria-label="Yêu thích">${fav ? "♥" : "♡"}</button>
      <a href="detail.html?id=${encodeURIComponent(p.id)}">
        <img src="${esc(p.image)}" class="card-img-top product-img" alt="${esc(p.name)}">
      </a>
      <div class="card-body d-flex flex-column">
        <p class="text-secondary small mb-1">${esc(p.category.toUpperCase())} · ${esc(p.id)}</p>
        <h3 class="fs-5">${esc(p.name)}</h3>
        <p>${old}<span class="text-danger fw-bold">${formatMoney(p.price)}</span></p>
        <div class="d-flex gap-2 mt-auto">
          <button class="btn btn-danger flex-grow-1 add-btn" data-id="${esc(p.id)}">Thêm vào giỏ</button>
          <a class="btn btn-outline-danger" href="detail.html?id=${encodeURIComponent(p.id)}">Chi tiết</a>
        </div>
      </div>
    </article>
  </div>`;
}
/* Gắn sự kiện cho các nút trong 1 vùng chứa (event delegation) */
function bindCardActions(container, products, onFavChange) {
  container.addEventListener("click", (e) => {
    const fav = e.target.closest(".fav-btn");
    const add = e.target.closest(".add-btn");
    if (fav) {
      const on = toggleFavorite(fav.dataset.id);
      fav.textContent = on ? "♥" : "♡";
      fav.classList.toggle("text-danger", on);
      if (onFavChange) onFavChange();
    }
    if (add) {
      const list = typeof products === "function" ? products() : products;
      const p = list.find((x) => x.id === add.dataset.id);
      if (p) addProductToCart(p);
    }
  });
}

/* ============ TRANG KHÁM PHÁ (explore.html) ============ */
async function initExplore() {
  renderNavbar("explore");
  const grid = document.getElementById("grid");
  const state = document.getElementById("state");
  const q = document.getElementById("q");
  const cat = document.getElementById("category");
  const sort = document.getElementById("sort");
  const count = document.getElementById("resultCount");
  let products = [];

  const setState = (html) => {
    state.innerHTML = html;
    state.classList.toggle("d-none", !html);
  };

  function render() {
    const kw = q.value.toLowerCase().trim();
    let list = products.filter(
      (p) =>
        (cat.value === "all" || p.category === cat.value) &&
        (p.name.toLowerCase().includes(kw) || p.id.toLowerCase().includes(kw)),
    );
    if (sort.value === "asc") list.sort((a, b) => a.price - b.price);
    if (sort.value === "desc") list.sort((a, b) => b.price - a.price);
    if (sort.value === "name")
      list.sort((a, b) => a.name.localeCompare(b.name));
    count.textContent = list.length + " tác phẩm";
    grid.innerHTML = list.map(productCard).join("");
    setState(
      list.length === 0
        ? '<div class="alert alert-warning">Không tìm thấy tranh phù hợp.</div>'
        : "",
    );
  }

  async function load() {
    grid.innerHTML = "";
    setState(
      '<div class="text-center py-5"><div class="spinner-border text-danger"></div><p class="mt-2">Đang tải...</p></div>',
    );
    try {
      products = await getProducts();
      const cats = [...new Set(products.map((p) => p.category))];
      cat.innerHTML =
        '<option value="all">Tất cả danh mục</option>' +
        cats
          .map((c) => `<option value="${esc(c)}">${esc(c)}</option>`)
          .join("");
      render();
    } catch (err) {
      console.error(err);
      setState(
        '<div class="alert alert-danger">Không tải được dữ liệu. <button id="retry" class="btn btn-sm btn-danger ms-2">Thử lại</button></div>',
      );
      document.getElementById("retry").addEventListener("click", load);
    }
  }

  [q, cat, sort].forEach((el) => el.addEventListener("input", render));
  bindCardActions(grid, () => products);
  await load();
}

/* ============ TRANG CHI TIẾT (detail.html) ============ */
async function initDetail() {
  renderNavbar("explore");
  const box = document.getElementById("detail");
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    box.innerHTML =
      '<div class="alert alert-warning">Thiếu mã sản phẩm. <a href="explore.html">Quay lại danh sách</a></div>';
    return;
  }
  box.innerHTML =
    '<div class="text-center py-5"><div class="spinner-border text-danger"></div></div>';
  let p;
  try {
    const products = await getProducts();
    p = products.find((x) => x.id === id);
  } catch (err) {
    console.error(err);
    box.innerHTML =
      '<div class="alert alert-danger">Không tải được dữ liệu. Vui lòng thử lại sau.</div>';
    return;
  }
  if (!p) {
    box.innerHTML =
      '<div class="alert alert-warning">Không tìm thấy tranh có mã "' +
      esc(id) +
      '". <a href="explore.html">Quay lại danh sách</a></div>';
    return;
  }
  document.title = p.name + " - Art Shop";
  const old = p.oldPrice
    ? `<del class="text-secondary me-2">${formatMoney(p.oldPrice)}</del>`
    : "";
  box.innerHTML = `
    <nav aria-label="breadcrumb"><ol class="breadcrumb">
      <li class="breadcrumb-item"><a href="index.html">Trang chủ</a></li>
      <li class="breadcrumb-item"><a href="explore.html">Khám phá</a></li>
      <li class="breadcrumb-item active">${esc(p.name)}</li></ol></nav>
    <div class="row g-4">
      <div class="col-md-6"><img src="${esc(p.image)}" class="img-fluid rounded shadow-sm bg-white w-100" alt="${esc(p.name)}"></div>
      <div class="col-md-6">
        <p class="text-secondary small mb-1">${esc(p.category.toUpperCase())} · ${esc(p.id)}</p>
        <h1 class="fs-3 fw-bold">${esc(p.name)}</h1>
        <p id="ratingSummary" class="text-warning mb-2"></p>
        <p class="fs-4">${old}<span class="text-danger fw-bold">${formatMoney(p.price)}</span></p>
        <p>${esc(p.description)}</p>
        <ul class="list-unstyled text-secondary">
          <li>Kích thước: ${esc(p.size || "Đang cập nhật")}</li>
          <li>Danh mục: ${esc(p.category)}</li>
        </ul>
        <div class="d-flex gap-2">
          <button id="addCart" class="btn btn-danger">Thêm vào giỏ</button>
          <button id="favBtn" class="btn btn-outline-danger"></button>
        </div>
      </div>
    </div>
    <hr class="my-5">
    <section class="row g-4">
      <div class="col-md-5">
        <h2 class="fs-5 fw-bold">Gửi đánh giá</h2>
        <form id="reviewForm" novalidate>
          <div class="mb-3"><label class="form-label" for="rName">Tên của bạn</label>
            <input id="rName" class="form-control" maxlength="40"></div>
          <div class="mb-3"><label class="form-label" for="rStar">Số sao</label>
            <select id="rStar" class="form-select">
              <option value="5">5 - Tuyệt vời</option><option value="4">4 - Tốt</option>
              <option value="3">3 - Bình thường</option><option value="2">2 - Kém</option>
              <option value="1">1 - Rất kém</option></select></div>
          <div class="mb-3"><label class="form-label" for="rText">Bình luận</label>
            <textarea id="rText" class="form-control" rows="3" maxlength="500"></textarea></div>
          <button class="btn btn-danger" type="submit">Gửi đánh giá</button>
          <p id="rMsg" class="text-danger mt-2 mb-0" role="status"></p>
        </form>
      </div>
      <div class="col-md-7">
        <h2 class="fs-5 fw-bold">Đánh giá của khách hàng</h2>
        <div id="reviewList"></div>
      </div>
    </section>`;

  const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
  const rKey = "reviews_" + p.id;

  function renderReviews() {
    const list = readJSON(rKey, []);
    const holder = document.getElementById("reviewList");
    if (list.length === 0) {
      holder.innerHTML =
        '<p class="text-secondary">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>';
      document.getElementById("ratingSummary").textContent = "Chưa có đánh giá";
      document.getElementById("ratingSummary").className =
        "text-secondary mb-2";
      return;
    }
    const avg = list.reduce((s, r) => s + r.stars, 0) / list.length;
    const sum = document.getElementById("ratingSummary");
    sum.className = "text-warning mb-2";
    sum.textContent =
      stars(Math.round(avg)) +
      " " +
      avg.toFixed(1) +
      " (" +
      list.length +
      " đánh giá)";
    holder.innerHTML = list
      .slice()
      .reverse()
      .map(
        (r) => `
      <div class="border-bottom py-3">
        <strong>${esc(r.name)}</strong> <span class="text-warning">${stars(r.stars)}</span>
        <small class="text-secondary ms-2">${esc(r.date)}</small>
        <p class="mb-0">${esc(r.text)}</p>
      </div>`,
      )
      .join("");
  }
  function syncFav() {
    const on = isFavorite(p.id);
    document.getElementById("favBtn").textContent = on
      ? "♥ Đã yêu thích"
      : "♡ Yêu thích";
  }

  document.getElementById("rName").value = currentUser() || "";
  document
    .getElementById("addCart")
    .addEventListener("click", () => addProductToCart(p));
  document.getElementById("favBtn").addEventListener("click", () => {
    toggleFavorite(p.id);
    syncFav();
  });
  document.getElementById("reviewForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("rName").value.trim();
    const text = document.getElementById("rText").value.trim();
    const msg = document.getElementById("rMsg");
    if (!name) {
      msg.textContent = "Vui lòng nhập tên";
      return;
    }
    if (text.length < 5) {
      msg.textContent = "Bình luận cần ít nhất 5 ký tự";
      return;
    }
    const list = readJSON(rKey, []);
    list.push({
      name,
      text,
      stars: Number(document.getElementById("rStar").value),
      date: new Date().toLocaleDateString("vi-VN"),
    });
    localStorage.setItem(rKey, JSON.stringify(list));
    document.getElementById("rText").value = "";
    msg.textContent = "";
    showToast("Cảm ơn bạn đã đánh giá!");
    renderReviews();
  });
  syncFav();
  renderReviews();
}

/* ============ TRANG YÊU THÍCH (favorites.html) ============ */
async function initFavorites() {
  renderNavbar("favorites");
  const grid = document.getElementById("grid");
  const state = document.getElementById("state");
  let products = [];
  function render() {
    const favs = getFavorites();
    const list = products.filter((p) => favs.includes(p.id));
    grid.innerHTML = list.map(productCard).join("");
    state.innerHTML =
      list.length === 0
        ? '<div class="alert alert-info">Bạn chưa lưu bức tranh nào. <a href="explore.html">Khám phá ngay</a></div>'
        : "";
  }
  try {
    products = await getProducts();
    render();
    // bỏ yêu thích -> cập nhật lại danh sách ngay
    grid.addEventListener("click", (e) => {
      if (e.target.closest(".fav-btn")) setTimeout(render, 0);
    });
    bindCardActions(grid, products);
  } catch (err) {
    console.error(err);
    state.innerHTML =
      '<div class="alert alert-danger">Không tải được dữ liệu.</div>';
  }
}

/* ============ TRANG GIỎ HÀNG (cart.html) ============ */
function initCart() {
  renderNavbar("cart");
  const holder = document.getElementById("cartList");
  function render() {
    const cart = getCart();
    if (cart.length === 0) {
      holder.innerHTML =
        '<div class="alert alert-info">Giỏ hàng đang trống. <a href="explore.html">Tiếp tục mua sắm</a></div>';
      updateCartBadge();
      return;
    }
    let total = 0;
    const rows = cart
      .map((it, i) => {
        total += it.price * it.quantity;
        return `<tr>
        <td>${esc(it.name)}</td>
        <td class="text-end">${formatMoney(it.price)}</td>
        <td class="text-center">
          <button class="btn btn-outline-secondary btn-sm" data-act="dec" data-i="${i}">-</button>
          <span class="mx-2">${it.quantity}</span>
          <button class="btn btn-outline-secondary btn-sm" data-act="inc" data-i="${i}">+</button></td>
        <td class="text-end">${formatMoney(it.price * it.quantity)}</td>
        <td class="text-end"><button class="btn btn-outline-danger btn-sm" data-act="del" data-i="${i}">Xóa</button></td>
      </tr>`;
      })
      .join("");
    holder.innerHTML = `
      <div class="table-responsive bg-white rounded shadow-sm">
        <table class="table align-middle mb-0">
          <thead><tr><th>Tranh</th><th class="text-end">Đơn giá</th><th class="text-center">Số lượng</th>
            <th class="text-end">Thành tiền</th><th></th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      <div class="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
        <button class="btn btn-outline-danger" data-act="clear">Xóa toàn bộ</button>
        <h4 class="mb-0">Tổng tiền: <span class="text-danger">${formatMoney(total)}</span></h4>
      </div>`;
    updateCartBadge();
  }
  holder.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]");
    if (!b) return;
    const cart = getCart();
    const i = Number(b.dataset.i);
    if (b.dataset.act === "inc") cart[i].quantity++;
    if (b.dataset.act === "dec" && cart[i].quantity > 1) cart[i].quantity--;
    if (b.dataset.act === "del") cart.splice(i, 1);
    if (b.dataset.act === "clear") {
      if (!confirm("Xóa toàn bộ giỏ hàng?")) return;
      cart.length = 0;
    }
    saveCart(cart);
    render();
  });
  render();
}
