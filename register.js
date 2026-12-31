import { auth, db, navbar, configured, errorText } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  doc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
navbar();
const form = document.getElementById("registerForm");
form.addEventListener("submit", async function (event) {
  event.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;
  const agree = document.getElementById("agree").checked;
  const message = document.getElementById("message");
  if (name === "") {
    message.textContent = "Vui lòng nhập họ và tên";
    return;
  }
  if (!document.getElementById("email").checkValidity()) {
    message.textContent = "Email không hợp lệ";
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
  if (!agree) {
    message.textContent = "Vui lòng đồng ý điều khoản";
    return;
  }
  if (!configured) {
    message.textContent = "Chưa cấu hình Firebase";
    return;
  }
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, {
      displayName: name,
    });
    await setDoc(doc(db, "users", result.user.uid), {
      name: name,
      email: email,
    });
    await signOut(auth);
    alert("Đăng ký thành công");
    window.location.href = "login.html";
  } catch (e) {
    message.textContent = errorText(e);
  }
});