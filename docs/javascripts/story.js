// 小說版彈出視窗：點 href="#story-xxx" 的連結（通常是場景小標題），
// 把頁面裡 <div class="story-source" id="story-xxx" hidden> 的內容放進 <dialog> 顯示。
// 寫法見 tuanlu-wiki skill 的 references/content-rules.md「小說版」。
(function () {
  function open(id) {
    var source = document.getElementById(id);
    if (!source) return false;
    var dialog = document.getElementById(id + "-dialog");
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.id = id + "-dialog";
      dialog.className = "story-dialog md-typeset";
      dialog.setAttribute("aria-label", source.dataset.title || "小說版");
      var close = document.createElement("button");
      close.type = "button";
      close.className = "story-dialog__close";
      close.setAttribute("aria-label", "關閉");
      close.textContent = "×";
      close.addEventListener("click", function () { dialog.close(); });
      var body = document.createElement("div");
      body.className = "story-dialog__body";
      body.innerHTML = source.innerHTML;
      dialog.appendChild(close);
      dialog.appendChild(body);
      // 點視窗外的暗色背景也能關閉
      dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
      document.body.appendChild(dialog);
    }
    dialog.showModal();
    dialog.querySelector(".story-dialog__body").scrollTop = 0;
    return true;
  }

  document.addEventListener("click", function (e) {
    var link = e.target.closest && e.target.closest('a[href^="#story-"]');
    if (link && open(link.getAttribute("href").slice(1))) e.preventDefault();
  });
})();
