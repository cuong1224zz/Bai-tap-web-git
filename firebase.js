import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const firebaseConfig = {
  apiKey: "AIzaSyDJetufU7FYvQ86fRyCXHzjspbw06y_oUg",
  authDomain: "art-shop-2f95d.firebaseapp.com",
  projectId: "art-shop-2f95d",
  storageBucket: "art-shop-2f95d.firebasestorage.app",
  messagingSenderId: "427914427402",
  appId: "1:427914427402:web:ca147f54fd30e768b573f3"
};
export const configured = firebaseConfig.apiKey !== "YOUR_API_KEY";
const app = configured ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
export function currentUser() {
  if (!auth) return Promise.resolve(null);
  return new Promise(function (resolve) {
    const stop = onAuthStateChanged(auth, function (user) {
      stop();
      resolve(user);
    });
  });
}
export async function guard() {
  if (!configured) {
    alert("Cần cấu hình Firebase trước.");
    return null;
  }
  const user = await currentUser();
  if (!user) {
    window.location.href = "login.html";
  }

  return user;
}
export async function navbar() {
  const box = document.getElementById("navbar");
  box.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
      <div class="container">
        <a class="navbar-brand" href="index.html">
          <img src="images/logo.png" width="35" alt="Logo">
        </a>
        <button class="navbar-toggler"
                data-bs-toggle="collapse"
                data-bs-target="#nav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="nav">
          <div class="navbar-nav me-auto">
            <a class="nav-link" href="index.html">Trang chủ</a>
            <a class="nav-link" href="explore.html">Khám phá</a>
            <a class="nav-link" href="favorites.html">Yêu thích</a>
            <a class="nav-link text-warning" href="cart.html">
              Giỏ hàng <span id="cart-count class="badge bg-danger""></span>
            </a>
          </div>
          <div id="authArea" class="navbar-nav"></div>
        </div>
      </div>
    </nav>
  `;
  const area = document.getElementById("authArea");
  function render(user) {
    if (user) {
      area.innerHTML = `
        <a class="nav-link" href="dashboard.html">Tài khoản</a>
        <a class="nav-link" href="manage.html">Quản lý</a>
        <button id="logout" class="btn btn-outline-light">
          Đăng xuất
        </button>
      `;
      document.getElementById("logout").onclick = async function () {
        await signOut(auth);
        window.location.href = "index.html";
      };
    } else {
      area.innerHTML = `
        <a class="nav-link" href="login.html">Đăng nhập</a>
        <a class="nav-link" href="register.html">Đăng ký</a>
      `;
    }
  }
  if (auth) {
    onAuthStateChanged(auth, render);
  } else {
    render(null);
  }
}
export function errorText(e) {
  const errors = {
    "auth/invalid-credential": "Email hoặc mật khẩu không đúng",
    "auth/email-already-in-use": "Email đã được đăng ký",
    "auth/invalid-email": "Email không hợp lệ",
    "auth/weak-password": "Mật khẩu quá ngắn",
    "auth/network-request-failed": "Lỗi kết nối mạng",
  };
  return errors[e.code] || "Không thực hiện được: " + e.message;
}