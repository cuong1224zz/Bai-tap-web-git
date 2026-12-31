import { $, init, products, cards } from "./common.js";
try {
  await init();
  $("state").textContent = "Đang tải...";
  const list = await products();
  async function render() {
    const q = $("q").value.toLowerCase().trim();
    const filtered = list.filter(function (p) {
      return p.name.toLowerCase().includes(q);
    });
    $("state").textContent = filtered.length ? "" : "Không tìm thấy tranh";
    await cards(filtered.slice(0, 6));
  }
  $("q").addEventListener("input", render);
  await render();
} catch (e) {
  $("state").textContent = e.message;
}
