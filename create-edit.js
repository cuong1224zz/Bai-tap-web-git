import { db, guard, navbar } from "./firebase.js";
import { $ } from "./common.js";
import {
  collection,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
await navbar();
const user = await guard();
if (user) {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const form = $("itemForm");
  try {
    if (id) {
      const snap = await getDoc(doc(db, "products", id));
      if (!snap.exists() || snap.data().userId !== user.uid) {
        throw new Error("Không có quyền sửa sản phẩm");
      }
      const item = snap.data();
      $("pageTitle").textContent = "Chỉnh sửa sản phẩm";
      $("name").value = item.name;
      $("price").value = item.price;
      $("category").value = item.category;
      $("image").value = item.image || "";
      $("description").value = item.description || "";
    }
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const name = $("name").value.trim();
      const price = Number($("price").value);
      const category = $("category").value;
      const image = $("image").value.trim();
      const description = $("description").value.trim();
      if (name === "") {
        $("message").textContent = "Vui lòng nhập tên sản phẩm";
        return;
      }
      if ($("price").value === "" || !Number.isFinite(price) || price < 0) {
        $("message").textContent = "Giá bán không hợp lệ";
        return;
      }
      if (category === "") {
        $("message").textContent = "Vui lòng chọn danh mục";
        return;
      }
      if (!form.checkValidity()) {
        $("message").textContent = "Vui lòng kiểm tra thông tin";
        return;
      }
      const data = {
        name: name,
        price: price,
        category: category,
        image: image || "images/logo.png",
        description: description,
        userId: user.uid,
        updatedAt: serverTimestamp(),
      };
      try {
        if (id) {
          await updateDoc(doc(db, "products", id), data);
          alert("Cập nhật sản phẩm thành công");
        } else {
          await addDoc(collection(db, "products"), {
            ...data,
            createdAt: serverTimestamp(),
          });

          alert("Thêm sản phẩm thành công");
        }
        window.location.href = "manage.html";
      } catch (e) {
        $("message").textContent = e.message;
      }
    });
  } catch (e) {
    $("message").textContent = e.message;
    form.querySelector("button").disabled = true;
  }
}