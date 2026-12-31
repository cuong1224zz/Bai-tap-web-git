import { $, init, products, cards, read } from "./common.js";
try {
  await init();
  const list = await products();
  async function render() {
    const favorites = await read("favorites");
    const result = list.filter(function (p) {
      return favorites.includes(p.id);
    });
    $("state").textContent = result.length ? "" : "Chưa có tranh yêu thích";
    await cards(result, render);
  }
  await render();
} catch (e) {
  $("state").textContent = e.message;
}
