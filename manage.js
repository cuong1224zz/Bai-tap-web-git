import { db, guard, navbar } from "./firebase.js";
import { $, money, esc } from "./common.js";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  deleteDoc,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
await navbar();
const user = await guard();
if (user) {
  let list = [];
  async function load() {
    try {
      const snap = await getDocs(
        query(collection(db, "products"), where("userId", "==", user.uid)),
      );
      list = snap.docs.map(function (d) {
        return {
          ...d.data(),
          id: d.id,
        };
      });
      render();
    } catch (e) {
      $("message").textContent = e.message;
    }
  }
  function render() {
    const keyword = $("manageSearch").value.toLowerCase().trim();
    const result = list.filter(function (p) {
      return p.name.toLowerCase().includes(keyword);
    });
    $("manageList").innerHTML =
      result
        .map(function (p) {
          return `
        <tr>
          <td>
            <img src="${esc(p.image || "images/logo.png")}"
                 width="70"
                 class="rounded"
                 alt="${esc(p.name)}">
          </td>
          <td>${esc(p.name)}</td>
          <td>${esc(p.category)}</td>
          <td>${money(p.price)}</td>
          <td>
            <a href="create-edit.html?id=${encodeURIComponent(p.id)}"
               class="btn btn-sm btn-outline-primary">
              Sửa
            </a>
            <button class="btn btn-sm btn-outline-danger"
                    data-id="${esc(p.id)}">
              Xóa
            </button>
          </td>
        </tr>
      `;
        })
        .join("") ||
      `
      <tr>
        <td colspan="5" class="text-center">
          Không có sản phẩm
        </td>
      </tr>
    `;
    $("manageList")
      .querySelectorAll("button")
      .forEach(function (b) {
        b.onclick = async function () {
          const confirmed = confirm("Bạn chắc chắn muốn xóa sản phẩm?");
          if (!confirmed) return;
          try {
            await deleteDoc(doc(db, "products", b.dataset.id));
            $("message").textContent = "Đã xóa sản phẩm";
            await load();
          } catch (e) {
            $("message").textContent = e.message;
          }
        };
      });
  }
  $("manageSearch").addEventListener("input", render);
  await load();
}
