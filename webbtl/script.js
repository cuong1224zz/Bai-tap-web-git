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