import { $, init, products, cards, esc } from "./common.js";
try {
  await init();
  $("state").textContent = "Đang tải...";
  const list = await products();
  const categories = [...new Set(list.map((p) => p.category))];
  categories.forEach(function (c) {
    $("category").innerHTML += `
      <option value="${esc(c)}">${esc(c)}</option>
    `;
  });
  async function render() {
    const keyword = $("q").value.toLowerCase().trim();
    const category = $("category").value;
    const sort = $("sort").value;
    let result = list.filter(function (p) {
      const matchName =
        p.name.toLowerCase().includes(keyword) ||
        p.id.toLowerCase().includes(keyword);
      const matchCategory = category === "all" || p.category === category;
      return matchName && matchCategory;
    });
    if (sort === "asc") {
      result.sort((a, b) => a.price - b.price);
    }
    if (sort === "desc") {
      result.sort((a, b) => b.price - a.price);
    }
    if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }
    $("resultCount").textContent = result.length + " tác phẩm";
    $("state").textContent = result.length
      ? ""
      : "Không tìm thấy tranh phù hợp";
    await cards(result);
  }
  $("q").addEventListener("input", render);
  $("category").addEventListener("change", render);
  $("sort").addEventListener("change", render);
  await render();
} catch (e) {
  $("state").textContent = "Không tải được dữ liệu: " + e.message;
}
