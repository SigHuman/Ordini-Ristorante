
// Blocca lo scorrimento della pagina principale mentre una finestra modale è aperta.
// La finestra stessa continua a scorrere; la posizione della pagina viene ripristinata alla chiusura.
(() => {
  let savedScrollY = 0;
  let locked = false;
  const syncModalScroll = () => {
    const modalOpen = !!document.querySelector("dialog[open]");
    if (modalOpen && !locked) {
      savedScrollY = window.scrollY || window.pageYOffset || 0;
      document.body.style.top = `-${savedScrollY}px`;
      document.body.classList.add("modal-scroll-locked");
      locked = true;
    } else if (!modalOpen && locked) {
      document.body.classList.remove("modal-scroll-locked");
      document.body.style.top = "";
      locked = false;
      window.scrollTo(0, savedScrollY);
    }
  };
  const observer = new MutationObserver(syncModalScroll);
  observer.observe(document.documentElement, {subtree:true, childList:true, attributes:true, attributeFilter:["open"]});
  syncModalScroll();
})();
