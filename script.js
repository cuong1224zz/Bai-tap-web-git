let cart = JSON.parse(localStorage.getItem("artCart") || "[]");
function formatMoney(value) {
  return value.toLocaleString("vi-VN") + " đ";
}
function addToCart(button) {
  const name = button.dataset.name;
  const price = Number(button.dataset.price);
  const product = cart.find((item) => item.name === name);
  if (product) {
    product.quantity++;
  } else {
    cart.push({
      name: name,
      price: price,
      quantity: 1,
    });
  }
  renderCart();
}
function renderCart() {
  localStorage.setItem("artCart", JSON.stringify(cart));
  const cartCount = document.getElementById("cart-count");
  const cartItems = document.getElementById("cartItems");
  if (!cartCount || !cartItems) return;
  let total = 0;
  let quantity = 0;
  cartItems.innerHTML = "";
  if (cart.length === 0) {
    cartItems.textContent = "Giỏ hàng đang trống";
  }
  cart.forEach((item, index) => {
    total += item.price * item.quantity;
    quantity += item.quantity;
    const row = document.createElement("div");
    row.className = "d-flex justify-content-between align-items-center flex-wrap gap-2 border-bottom py-3";
    row.innerHTML = `
            <div>
                <strong class="item-name"></strong>
                <p class="text-danger mb-0">
                    ${formatMoney(item.price)}
                </p>
            </div>
            <div class="d-flex align-items-center gap-2">
                <button class="btn btn-outline-secondary btn-sm"
                        onclick="decreaseQuantity(${index})">
                    -
                </button>
                <span>${item.quantity}</span>
                <button class="btn btn-outline-secondary btn-sm"
                        onclick="increaseQuantity(${index})">
                    +
                </button>
                <button class="btn btn-outline-danger btn-sm"
                        onclick="removeProduct(${index})">
                    Xóa
                </button>

            </div>
        `;
    row.querySelector(".item-name").textContent = item.name;
    cartItems.appendChild(row);
  });
  const totalText = document.createElement("h5");
  totalText.className = "text-end mt-3";
  totalText.textContent = "Tổng tiền: " + formatMoney(total);
  cartItems.appendChild(totalText);
  cartCount.textContent = quantity;
  document.getElementById("clearCart").disabled = cart.length === 0;
}
function increaseQuantity(index) {
  cart[index].quantity++;
  renderCart();
}
function decreaseQuantity(index) {
  if (cart[index].quantity > 1) {
    cart[index].quantity--;
  }
  renderCart();
}
function removeProduct(index) {
  cart.splice(index, 1);
  renderCart();
}
const clearCart = document.getElementById("clearCart");
if (clearCart) {
  clearCart.addEventListener("click", function () {
    cart = [];
    renderCart();
  });
}
renderCart();
const productModal = document.getElementById("productModal");
if (productModal) {
  productModal.addEventListener("show.bs.modal", function (event) {
    const button = event.relatedTarget;
    if (!button) return;
    const name = button.dataset.name;
    const image = button.dataset.image;
    const description = button.dataset.description;
    document.getElementById("modalTitle").textContent = name;
    document.getElementById("modalImage").src = image;
    document.getElementById("modalImage").alt = name;
    document.getElementById("modalDescription").textContent = description;
  });
}
const search = document.getElementById("search");
if (search) {
  search.addEventListener("input", function () {
    const keyword = search.value.toLowerCase().trim();
    const products = document.querySelectorAll(".product-item");
    products.forEach(function (product) {
      const name = product.dataset.name.toLowerCase();
      if (name.includes(keyword)) {
        product.classList.remove("d-none");
      } else {
        product.classList.add("d-none");
      }
    });
  });
}
const addressForm = document.getElementById("addressForm");
if (addressForm) {
  addressForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const city = document.getElementById("city").value;
    const address = document.getElementById("address").value.trim();
    if (address === "") {
      alert("Vui lòng nhập địa chỉ.");
      return;
    }
    sessionStorage.setItem("artAddress", address + ", " + city);
    alert("Đã lưu địa chỉ nhận hàng");
    const modal = bootstrap.Modal.getInstance(
      document.getElementById("addressModal"),
    );
    modal.hide();
  });
}
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("message");
    if (name === "") {
      message.textContent = "Vui lòng nhập họ và tên";
      return;
    }
    if (password.length < 6) {
      message.textContent = "Mật khẩu phải có ít nhất 6 ký tự";
      return;
    }
    if (password !== confirmPassword) {
      message.textContent = "Mật khẩu nhập lại không khớp";
      return;
    }
    let accounts = JSON.parse(localStorage.getItem("accounts") || "[]");
    const existingAccount = accounts.find((account) => account.email === email);
    if (existingAccount) {
      message.textContent = "Email này đã được đăng ký";
      return;
    }
    accounts.push({
      name: name,
      email: email,
    });
    localStorage.setItem("accounts", JSON.stringify(accounts));
    alert("Đăng ký thành công");
    window.location.href = "login.html";
  });
}
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  const savedEmail = localStorage.getItem("rememberEmail");
  if (savedEmail) {
    document.getElementById("email").value = savedEmail;
    document.getElementById("remember").checked = true;
  }
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const message = document.getElementById("message");
    const remember = document.getElementById("remember");
    const accounts = JSON.parse(localStorage.getItem("accounts") || "[]");
    const account = accounts.find((item) => item.email === email);
    if (!account) {
      message.textContent = "Email chưa được đăng ký";
      return;
    }
    if (remember.checked) {
      localStorage.setItem("rememberEmail", email);
    } else {
      localStorage.removeItem("rememberEmail");
    }
    sessionStorage.setItem("artUser", account.name);
    alert("Đăng nhập mô phỏng thành công");
    window.location.href = "index.html";
  });
}
const accountName = document.getElementById("accountName");
const logout = document.getElementById("logout");
const user = sessionStorage.getItem("artUser");
if (user && accountName && logout) {
  accountName.textContent = "Xin chào, " + user;
  logout.classList.remove("d-none");
}
if (logout) {
  logout.addEventListener("click", function () {
    sessionStorage.removeItem("artUser");
    window.location.href = "login.html";
  });
}

// ==========================================
// PHẦN 7, 8, 9: DASHBOARD / MANAGE / CREATE-EDIT
// ==========================================
const ART_PRODUCTS_KEY = "artProducts";

function getCurrentUser() {
  const currentName = sessionStorage.getItem("artUser");
  if (!currentName) return null;
  const accounts = JSON.parse(localStorage.getItem("accounts") || "[]");
  const matched = accounts.find((acc) => acc.name === currentName);
  const email = matched ? matched.email : "";
  const uid = email ? "user_" + btoa(unescape(encodeURIComponent(email))).replace(/=+$/, "") : currentName;
  return {
    uid: uid,
    name: currentName,
    email: email || "Chưa cập nhật",
  };
}

function getAllArtProducts() {
  return JSON.parse(localStorage.getItem(ART_PRODUCTS_KEY) || "[]");
}

function saveAllArtProducts(items) {
  localStorage.setItem(ART_PRODUCTS_KEY, JSON.stringify(items));
}

function isAuthProtectedPage() {
  return Boolean(
    document.getElementById("profileName") ||
      document.getElementById("manageList") ||
      document.getElementById("itemForm"),
  );
}

// --- Phần 7: dashboard.html (Route Guard + Thông tin tài khoản + Thống kê) ---
function initDashboard() {
  const profileNameEl = document.getElementById("profileName");
  const profileEmailEl = document.getElementById("profileEmail");
  const profileUidEl = document.getElementById("profileUid");
  const totalProductsEl = document.getElementById("totalProducts");
  const totalValueEl = document.getElementById("totalValue");
  const recentActivityEl = document.getElementById("recentActivity");
  const dashboardMessageEl = document.getElementById("dashboardMessage");

  if (!profileNameEl && !totalProductsEl && !totalValueEl) return;

  const currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.href = "login.html";
    return;
  }

  try {
    if (profileNameEl) profileNameEl.textContent = currentUser.name;
    if (profileEmailEl) profileEmailEl.textContent = currentUser.email;
    if (profileUidEl) profileUidEl.textContent = currentUser.uid;

    const myProducts = getAllArtProducts().filter(
      (item) => item.userId === currentUser.uid,
    );
    const totalValue = myProducts.reduce(
      (sum, item) => sum + Number(item.price || 0),
      0,
    );

    if (totalProductsEl) totalProductsEl.textContent = myProducts.length;
    if (totalValueEl) totalValueEl.textContent = formatMoney(totalValue);

    if (recentActivityEl) {
      if (myProducts.length === 0) {
        recentActivityEl.textContent = "Chưa có dữ liệu hoạt động.";
      } else {
        const latest = myProducts[myProducts.length - 1];
        const actionLabel = latest.updatedAt ? "Cập nhật" : "Thêm mới";
        const timeStr = new Date(
          latest.updatedAt || latest.createdAt || Date.now(),
        ).toLocaleString("vi-VN");
        recentActivityEl.textContent = `${actionLabel} "${latest.name}" lúc ${timeStr}.`;
      }
    }
  } catch (err) {
    if (dashboardMessageEl) {
      dashboardMessageEl.className = "mt-3 text-danger";
      dashboardMessageEl.textContent = "Không thể tải dữ liệu tài khoản.";
    }
  }
}

// --- Phần 8: manage.html (Danh sách cá nhân + Tìm kiếm + Xóa có xác nhận) ---
let manageKeyword = "";

function deleteArtProduct(id) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.href = "login.html";
    return;
  }

  const confirmed = confirm("Bạn có chắc chắn muốn xóa sản phẩm này không?");
  if (!confirmed) return;

  const all = getAllArtProducts();
  const next = all.filter(
    (item) => !(String(item.id) === String(id) && item.userId === currentUser.uid),
  );
  saveAllArtProducts(next);

  const manageMessageEl = document.getElementById("manageMessage");
  if (manageMessageEl) {
    manageMessageEl.className = "mb-0 text-success";
    manageMessageEl.textContent = "Đã xóa sản phẩm thành công.";
  }
  renderManageList();
}

function renderManageList() {
  const tbody = document.getElementById("manageList");
  const manageMessageEl = document.getElementById("manageMessage");
  if (!tbody) return;

  const currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.href = "login.html";
    return;
  }

  const myProducts = getAllArtProducts().filter(
    (item) => item.userId === currentUser.uid,
  );
  const filtered = manageKeyword
    ? myProducts.filter(
        (item) =>
          (item.name || "").toLowerCase().includes(manageKeyword) ||
          (item.category || "").toLowerCase().includes(manageKeyword),
      )
    : myProducts;

  tbody.innerHTML = "";
  if (filtered.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="5" class="text-center text-secondary py-4">${
      myProducts.length === 0
        ? "Bạn chưa có sản phẩm nào."
        : "Không tìm thấy sản phẩm phù hợp."
    }</td>`;
    tbody.appendChild(tr);
    return;
  }

  filtered.forEach((item) => {
    const tr = document.createElement("tr");
    const imgSrc = item.image || "images/logo.png";
    tr.innerHTML = `
      <td style="width:90px">
        <img src="" alt="" class="img-thumbnail" style="width:72px;height:54px;object-fit:cover">
      </td>
      <td class="fw-semibold item-name"></td>
      <td class="item-category"></td>
      <td>${formatMoney(Number(item.price || 0))}</td>
      <td>
        <div class="d-flex gap-2 flex-wrap">
          <a href="create-edit.html?id=${encodeURIComponent(item.id)}" class="btn btn-sm btn-outline-primary">Sửa</a>
          <button type="button" class="btn btn-sm btn-outline-danger" onclick="deleteArtProduct('${item.id}')">Xóa</button>
        </div>
      </td>
    `;
    const imgEl = tr.querySelector("img");
    imgEl.src = imgSrc;
    imgEl.alt = item.name || "Sản phẩm";
    tr.querySelector(".item-name").textContent = item.name || "";
    tr.querySelector(".item-category").textContent = item.category || "";
    tbody.appendChild(tr);
  });

  if (manageMessageEl && !manageMessageEl.textContent) {
    manageMessageEl.textContent = "";
  }
}

const manageSearch = document.getElementById("manageSearch");
if (manageSearch) {
  manageSearch.addEventListener("input", function () {
    manageKeyword = manageSearch.value.trim().toLowerCase();
    renderManageList();
  });
}

// --- Phần 9: create-edit.html (Thêm mới / Cập nhật qua ?id=...) ---
function initCreateEdit() {
  const form = document.getElementById("itemForm");
  if (!form) return;

  const currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.href = "login.html";
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const editId = params.get("id");

  const pageTitleEl = document.getElementById("pageTitle");
  const nameInput = document.getElementById("itemName");
  const priceInput = document.getElementById("itemPrice");
  const categoryInput = document.getElementById("itemCategory");
  const imageInput = document.getElementById("itemImage");
  const descInput = document.getElementById("itemDescription");

  const nameErr = document.getElementById("itemNameError");
  const priceErr = document.getElementById("itemPriceError");
  const categoryErr = document.getElementById("itemCategoryError");
  const formMsg = document.getElementById("formMessage");

  const allItems = getAllArtProducts();
  const editingItem = editId
    ? allItems.find(
        (item) => String(item.id) === String(editId) && item.userId === currentUser.uid,
      )
    : null;

  if (pageTitleEl) {
    pageTitleEl.textContent = editingItem
      ? "Chỉnh sửa sản phẩm"
      : "Thêm sản phẩm mới";
  }

  if (editingItem) {
    if (nameInput) nameInput.value = editingItem.name || "";
    if (priceInput) priceInput.value = editingItem.price ?? "";
    if (categoryInput) categoryInput.value = editingItem.category || "";
    if (imageInput) imageInput.value = editingItem.image || "";
    if (descInput) descInput.value = editingItem.description || "";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (nameErr) nameErr.textContent = "";
    if (priceErr) priceErr.textContent = "";
    if (categoryErr) categoryErr.textContent = "";
    if (formMsg) {
      formMsg.className = "mt-3 mb-0";
      formMsg.textContent = "";
    }

    const name = nameInput ? nameInput.value.trim() : "";
    const priceRaw = priceInput ? priceInput.value.trim() : "";
    const price = Number(priceRaw);
    const category = categoryInput ? categoryInput.value.trim() : "";
    const image = imageInput ? imageInput.value.trim() : "";
    const description = descInput ? descInput.value.trim() : "";

    let hasError = false;
    if (!name) {
      if (nameErr) nameErr.textContent = "Vui lòng nhập tên sản phẩm.";
      hasError = true;
    }
    if (priceRaw === "" || Number.isNaN(price) || price < 0) {
      if (priceErr) priceErr.textContent = "Vui lòng nhập giá bán hợp lệ (>= 0).";
      hasError = true;
    }
    if (!category) {
      if (categoryErr) categoryErr.textContent = "Vui lòng chọn danh mục.";
      hasError = true;
    }
    if (hasError) return;

    const latest = getAllArtProducts();
    if (editingItem) {
      const idx = latest.findIndex(
        (item) => String(item.id) === String(editingItem.id),
      );
      if (idx !== -1) {
        latest[idx] = {
          ...latest[idx],
          name,
          price,
          category,
          image,
          description,
          updatedAt: new Date().toISOString(),
        };
      }
      saveAllArtProducts(latest);
      if (formMsg) {
        formMsg.className = "mt-3 mb-0 text-success";
        formMsg.textContent = "Đã cập nhật sản phẩm. Đang chuyển hướng...";
      }
    } else {
      latest.push({
        id: "prod_" + Date.now(),
        userId: currentUser.uid,
        name,
        price,
        category,
        image,
        description,
        createdAt: new Date().toISOString(),
      });
      saveAllArtProducts(latest);
      if (formMsg) {
        formMsg.className = "mt-3 mb-0 text-success";
        formMsg.textContent = "Đã thêm sản phẩm mới. Đang chuyển hướng...";
      }
    }

    setTimeout(function () {
      window.location.href = "manage.html";
    }, 400);
  });
}

if (isAuthProtectedPage() && !getCurrentUser()) {
  window.location.href = "login.html";
} else {
  initDashboard();
  renderManageList();
  initCreateEdit();
}