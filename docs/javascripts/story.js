// 小說版彈出視窗：集數頁的場景小標題連到 stories/ 底下的小說頁。
// 點小標題時把小說頁的內文（.story-body）讀進來，放進 <dialog> 顯示；
// 讀取失敗或沒有 JavaScript 時，就照一般連結打開小說頁。
// 寫法見 tuanlu-wiki skill 的 references/content-rules.md「小說版」。
(function () {
  var SELECTOR = ".md-typeset h2 a[href*='stories/'], .md-typeset h3 a[href*='stories/'], .md-typeset h4 a[href*='stories/']";
  var cache = {};

  function dialogFor(url) {
    if (cache[url]) return Promise.resolve(cache[url]);
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      return res.text();
    }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, "text/html");
      var body = doc.querySelector(".story-body");
      if (!body) throw new Error("no story body");
      var title = doc.querySelector(".md-content h1");

      var dialog = document.createElement("dialog");
      dialog.className = "story-dialog md-typeset";
      var close = document.createElement("button");
      close.type = "button";
      close.className = "story-dialog__close";
      close.setAttribute("aria-label", "關閉");
      close.textContent = "×";
      close.addEventListener("click", function () { dialog.close(); });

      var inner = document.createElement("div");
      inner.className = "story-dialog__body";
      if (title) {
        var t = document.createElement("p");
        t.className = "story-title";
        t.textContent = title.textContent.replace(/[¶#]\s*$/, "").trim();
        inner.appendChild(t);
        dialog.setAttribute("aria-label", t.textContent);
      }
      inner.insertAdjacentHTML("beforeend", body.innerHTML);
      var more = document.createElement("p");
      more.className = "story-dialog__more";
      more.innerHTML = '<a href="' + url + '">在「弦外之音」打開這一篇 →</a>';
      inner.appendChild(more);

      dialog.appendChild(close);
      dialog.appendChild(inner);
      // 點視窗外的暗色背景也能關閉
      dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
      document.body.appendChild(dialog);
      cache[url] = dialog;
      return dialog;
    });
  }

  document.addEventListener("click", function (e) {
    var link = e.target.closest && e.target.closest(SELECTOR);
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || !window.fetch || !window.HTMLDialogElement) return;
    e.preventDefault();
    var url = link.href;
    dialogFor(url).then(function (dialog) {
      dialog.showModal();
      dialog.querySelector(".story-dialog__body").scrollTop = 0;
    }).catch(function () { window.location.href = url; });
  });
})();
