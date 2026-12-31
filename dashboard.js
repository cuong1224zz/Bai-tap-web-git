import { db, guard, navbar } from "./firebase.js";
import { $, money, esc } from "./common.js";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { updateProfile } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
await navbar();
const user = await guard();
if (user) {
  try {
    $("profile").innerHTML = `
      <p><strong>Email:</strong> ${esc(user.email)}</p>
      <p><strong>UID:</strong> ${esc(user.uid)}</p>
    `;
    $("name").value = user.displayName || "";
    const snap = await getDocs(
      query(collection(db, "products"), where("userId", "==", user.uid)),
    );

    let total = 0;
    snap.forEach(function (d) {
      total += Number(d.data().price);
    });
    $("stats").innerHTML = `
      <div class="row g-3">
        <div class="col-sm-6">
          <div class="card shadow-sm p-3">
            <p>Sản phẩm đã đăng</p>
            <h3>${snap.size}</h3>
          </div>
        </div>
        <div class="col-sm-6">
          <div class="card shadow-sm p-3">
            <p>Tổng giá trị sản phẩm</p>
            <h3>${money(total)}</h3>
          </div>
        </div>
      </div>
    `;
    $("profileForm").onsubmit = async function (event) {
      event.preventDefault();
      const name = $("name").value.trim();
      if (name === "") {
        $("message").textContent = "Vui lòng nhập họ tên";
        return;
      }
      try {
        await updateProfile(user, {
          displayName: name,
        });
        await setDoc(
          doc(db, "users", user.uid),
          {
            name: name,
            email: user.email,
          },
          { merge: true },
        );
        $("message").textContent = "Đã cập nhật hồ sơ";
      } catch (e) {
        $("message").textContent = e.message;
      }
    };
  } catch (e) {
    $("message").textContent = e.message;
  }
}
