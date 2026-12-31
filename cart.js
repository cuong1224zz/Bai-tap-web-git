import { $, init, read, save, badge, money, esc } from "./common.js";
try {
  await init();
  async function render() {
    const cart = await read("cart");
    let total = 0;
    $("cartList").innerHTML = "";
    cart.forEach(function (p, index) {
      total += p.price * p.quantity;
      const row = document.createElement("div");
      row.className =
        "border-bottom py-3 d-flex gap-2 align-items-center flex-wrap";
      row.innerHTML = `
        <strong class="me-auto">
          ${esc(p.name)} — ${money(p.price)}
        </strong>
        <button class="btn btn-outline-secondary"
                data-index="${index}"
                data-action="minus">-</button>

        <span>${p.quantity}</span>
        <button class="btn btn-outline-secondary"
                data-index="${index}"
                data-action="plus">+</button>

        <button class="btn btn-outline-danger"
                data-index="${index}"
                data-action="delete">Xóa</button>
      `;
      $("cartList").appendChild(row);
    });
    if (cart.length === 0) {
      $("cartList").textContent = "Giỏ hàng đang trống";
    } else {
      const totalText = document.createElement("h4");
      totalText.className = "text-end mt-3";
      totalText.textContent = "Tổng tiền: " + money(total);
      $("cartList").appendChild(totalText);
    }
    $("clearCart").disabled = cart.length === 0;
    $("cartList")
      .querySelectorAll("button")
      .forEach(function (b) {
        b.onclick = async function () {
          b.disabled = true;
          const index = Number(b.dataset.index);
          const action = b.dataset.action;
          if (action === "plus") {
            cart[index].quantity++;
          }
          if (action === "minus" && cart[index].quantity > 1) {
            cart[index].quantity--;
          }
          if (action === "delete") {
            cart.splice(index, 1);
          }
          try {
            await save("cart", cart);
            await badge();
            await render();
          } catch (e) {
            alert(e.message);
            b.disabled = false;
          }
        };
      });
  }
  $("clearCart").onclick = async function () {
    if (confirm("Bạn có muốn xóa toàn bộ giỏ hàng?")) {
      try {
        await save("cart", []);
        await badge();
        await render();
      } catch (e) {
        alert(e.message);
      }
    }
  };
  await render();
} catch (e) {
  $("cartList").textContent = e.message;
}
