
(() => {
  const order = ["create","order","bakery"];
  const surface = document.querySelector("main");
  if (!surface) return;
  let startX = 0, startY = 0;
  surface.addEventListener("touchstart", event => {
    if (!event.touches || event.touches.length !== 1) return;
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
  }, {passive:true});
  surface.addEventListener("touchend", event => {
    if (!event.changedTouches || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    if (Math.abs(dx) < 65 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
    const active = order.find(key => document.getElementById(key === "create" ? "createTab" : key === "order" ? "orderTab" : "bakeryTab").classList.contains("active"));
    const index = order.indexOf(active);
    const next = dx < 0 ? Math.min(order.length - 1,index + 1) : Math.max(0,index - 1);
    if (next !== index) switchAppTab(order[next]);
  }, {passive:true});
})();
