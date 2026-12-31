import { auth, navbar, configured, errorText } from "./firebase.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
navbar();
const form = document.getElementById("loginForm");
form.addEventListener("submit", async function (event) {
  event.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("message");
  if (!form.checkValidity()) {
    message.textContent = "Kiểm tra lại email và mật khẩu";
    return;
  }
  if (!configured) {
    message.textContent = "Chưa cấu hình Firebase";
    return;
  }
  try {
    await signInWithEmailAndPassword(auth, email, password);
    alert("Đăng nhập thành công");
    window.location.href = "index.html";
  } catch (e) {
    message.textContent = errorText(e);
  }
});