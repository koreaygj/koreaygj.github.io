// Adds a header (language label + copy button) to every Rouge code block.
(function () {
  var COPY_ICON =
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z"/><path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z"/></svg>';
  var CHECK_ICON =
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/></svg>';

  function languageOf(block) {
    var m = block.className.match(/language-([\w+#-]+)/);
    var lang = m ? m[1] : "";
    return lang === "plaintext" || lang === "text" ? "text" : lang;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    // Fallback for http (e.g. local preview over LAN)
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy") ? resolve() : reject();
      } catch (e) {
        reject(e);
      }
      document.body.removeChild(ta);
    });
  }

  function enhance(block) {
    if (block.querySelector(".code-header")) return;
    var code = block.querySelector("pre code") || block.querySelector("pre");
    if (!code) return;

    var header = document.createElement("div");
    header.className = "code-header";

    var lang = document.createElement("span");
    lang.className = "code-lang";
    lang.textContent = languageOf(block);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "code-copy";
    btn.setAttribute("aria-label", "코드 복사");
    btn.innerHTML = COPY_ICON + "<span>복사</span>";

    btn.addEventListener("click", function () {
      // Skip line-number gutters when present
      var target = block.querySelector(".rouge-code pre") || code;
      copyText(target.innerText.replace(/\n$/, "")).then(function () {
        btn.classList.add("is-copied");
        btn.innerHTML = CHECK_ICON + "<span>복사됨</span>";
        setTimeout(function () {
          btn.classList.remove("is-copied");
          btn.innerHTML = COPY_ICON + "<span>복사</span>";
        }, 1500);
      });
    });

    header.appendChild(lang);
    header.appendChild(btn);
    block.insertBefore(header, block.firstChild);
  }

  function init() {
    var blocks = document.querySelectorAll(
      ".page__content div.highlighter-rouge, .page__content figure.highlight"
    );
    for (var i = 0; i < blocks.length; i++) enhance(blocks[i]);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
