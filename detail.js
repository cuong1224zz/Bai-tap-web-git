import {
  $,
  init,
  products,
  money,
  esc,
  add,
  favorite,
  read,
} from "./common.js";
import { db, configured, currentUser } from "./firebase.js";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

try {
  await init();
  $("detail").textContent = "Đang tải...";
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const list = await products();
  const p = list.find((item) => item.id === id);
  if (!p) {
    throw new Error("Không tìm thấy tranh");
  }
  $("detail").innerHTML = `
    <div class="row g-4">
      <div class="col-md-6">
        <img src="${esc(p.image || "images/logo.png")}"
             class="w-100 rounded"
             alt="${esc(p.name)}">
      </div>
      <div class="col-md-6">
        <h1 class="fs-3 fw-bold">${esc(p.name)}</h1>
        <h3 class="text-danger">${money(p.price)}</h3>
        <p>${esc(p.description)}</p>
        <p>Danh mục: ${esc(p.category)}</p>
        <p>Kích thước: ${esc(p.size || "Chưa cập nhật")}</p>
        <button id="add" class="btn btn-danger">
          Thêm vào giỏ
        </button>
        <button id="fav" class="btn btn-outline-danger">
          Yêu thích
        </button>
      </div>
    </div>
    <hr class="my-4">
    <div class="row g-4">
      <div class="col-md-5">
        <h2 class="fs-5 fw-bold">Gửi đánh giá</h2>
        <form id="review">
          <label class="form-label">Số sao</label>
          <select id="stars" class="form-select mb-3">
            <option value="5">5 sao</option>
            <option value="4">4 sao</option>
            <option value="3">3 sao</option>
            <option value="2">2 sao</option>
            <option value="1">1 sao</option>
          </select>
          <label class="form-label">Bình luận</label>
          <textarea id="text"
                    class="form-control mb-3"
                    rows="4"
                    minlength="5"
                    maxlength="500"
                    required></textarea>
          <button type="submit" class="btn btn-danger">
            Gửi đánh giá
          </button>
        </form>
        <p id="msg" class="text-danger mt-3"></p>
      </div>
      <div class="col-md-7">
        <h2 class="fs-5 fw-bold">Đánh giá khách hàng</h2>
        <div id="reviews"></div>
      </div>
    </div>
  `;
  $("add").onclick = async function () {
    try {
      await add(p);
      alert("Đã thêm vào giỏ hàng");
    } catch (e) {
      alert(e.message);
    }
  };
  const favList = await read("favorites");
  $("fav").textContent = favList.includes(id)
    ? "♥ Đã yêu thích"
    : "♡ Yêu thích";
  $("fav").onclick = async function () {
    try {
      const status = await favorite(id);
      $("fav").textContent = status ? "♥ Đã yêu thích" : "♡ Yêu thích";
    } catch (e) {
      alert(e.message);
    }
  };
  async function renderReviews() {
    if (!configured) {
      $("reviews").textContent = "Chưa kết nối Firebase";
      return;
    }
    const snap = await getDocs(
      query(collection(db, "reviews"), where("productId", "==", id)),
    );
    $("reviews").innerHTML =
      snap.docs
        .map(function (d) {
          const r = d.data();
          return `
        <div class="border-bottom py-3">
          <strong>${esc(r.name)}</strong>
          <span class="text-warning">
            ${"★".repeat(r.stars)}
          </span>
          <p>${esc(r.text)}</p>
        </div>
      `;
        })
        .join("") || "Chưa có đánh giá";
  }
  $("review").onsubmit = async function (event) {
    event.preventDefault();
    const user = await currentUser();
    const text = $("text").value.trim();
    if (!user) {
      $("msg").textContent = "Vui lòng đăng nhập";
      return;
    }
    if (text.length < 5 || text.length > 500) {
      $("msg").textContent = "Bình luận phải từ 5 đến 500 ký tự";
      return;
    }
    try {
      await addDoc(collection(db, "reviews"), {
        productId: id,
        userId: user.uid,
        name: user.displayName || "Khách",
        stars: Number($("stars").value),
        text: text,
      });
      $("text").value = "";
      $("msg").textContent = "";
      await renderReviews();
    } catch (e) {
      $("msg").textContent = e.message;
    }
  };
  try {
    await renderReviews();
  } catch (e) {
    $("reviews").textContent = "Không tải được đánh giá";
  }
} catch (e) {
  $("detail").textContent = e.message;
}