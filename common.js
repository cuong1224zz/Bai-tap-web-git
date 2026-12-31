import { db, configured, currentUser, navbar } from "./firebase.js";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
export { navbar };
export const $ = (id) => document.getElementById(id);
export function money(n) {
  return Number(n).toLocaleString("vi-VN") + " đ";
}
export function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
export async function products() {
  const res = await fetch("products.json");
  if (!res.ok) {
    throw new Error("Không tải được sản phẩm");
  }
  const list = await res.json();
  if (configured) {
    const snap = await getDocs(collection(db, "products"));
    snap.forEach(function (d) {
      list.push({
        ...d.data(),
        id: d.id,
      });
    });
  }
  return list;
}
let uid = null;
export async function init() {
  await navbar();
  const user = await currentUser();
  uid = user ? user.uid : null;
  await badge();
}
export async function read(key) {
  if (uid) {
    const s = await getDoc(doc(db, "users", uid, "lists", key));
    return s.exists() ? s.data().items : [];
  }
  return JSON.parse(localStorage.getItem("guest_" + key) || "[]");
}
export async function save(key, items) {
  if (uid) {
    await setDoc(doc(db, "users", uid, "lists", key), { items: items });
  } else {
    localStorage.setItem("guest_" + key, JSON.stringify(items));
  }
}
export async function badge() {
  const cart = await read("cart");
  $("cart-count").textContent = cart.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
}
export async function add(p) {
  const cart = await read("cart");
  const item = cart.find((i) => i.id === p.id);
  if (item) {
    item.quantity++;
  } else {
    cart.push({
      id: p.id,
      name: p.name,
      price: p.price,
      quantity: 1,
    });
  }
  await save("cart", cart);
  await badge();
}
export async function favorite(id) {
  let list = await read("favorites");
  if (list.includes(id)) {
    list = list.filter((x) => x !== id);
  } else {
    list.push(id);
  }
  await save("favorites", list);
  return list.includes(id);
}
export async function cards(list, after) {
  const fav = await read("favorites");
  $("grid").innerHTML = list
    .map(
      (p) => `
    <div class="col">
      <article class="card h-100 shadow-sm">
        <img
          class="card-img-top product-img"
          src="${esc(p.image || "images/logo.png")}"
          alt="${esc(p.name)}"
        >
        <div class="card-body">
          <small>${esc(p.category)} · ${esc(p.id)}</small>
          <h3 class="fs-5">${esc(p.name)}</h3>
          <p class="text-danger">${money(p.price)}</p>
          <button class="btn btn-danger add"
                  data-id="${esc(p.id)}">
            Thêm vào giỏ
          </button>
          <a class="btn btn-outline-danger"
             href="detail.html?id=${encodeURIComponent(p.id)}">
            Chi tiết
          </a>
          <button class="btn btn-outline-danger fav"
                  data-id="${esc(p.id)}">
            ${fav.includes(p.id) ? "♥" : "♡"}
          </button>
        </div>
      </article>
    </div>
  `,
    )
    .join("");
  $("grid")
    .querySelectorAll("button")
    .forEach(function (b) {
      b.onclick = async function () {
        b.disabled = true;
        try {
          if (b.classList.contains("add")) {
            await add(list.find((p) => p.id === b.dataset.id));
            b.textContent = "Đã thêm";
          } else {
            b.textContent = (await favorite(b.dataset.id)) ? "♥" : "♡";
            if (after) await after();
          }
        } catch (e) {
          alert(e.message);
        } finally {
          b.disabled = false;
        }
      };
    });
}