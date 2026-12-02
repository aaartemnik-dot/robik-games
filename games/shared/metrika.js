/* Яндекс Метрика для всего сайта «Игры Робика».
   Впиши номер счётчика в ID (только цифры). Пока ID = 0, счётчик выключен.
   На localhost не считает, чтобы тесты не портили статистику. */
(function () {
  "use strict";
  var ID = 114821639;
  if (!ID || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  (function (m, e, t, r, i, k, a) {
    m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
    m[i].l = 1 * new Date();
    for (var j = 0; j < document.scripts.length; j++) if (document.scripts[j].src === r) return;
    k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
  })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
  window.ym(ID, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true });
  // Информер с числом посещений (на главной, в подвале)
  function informer() {
    var box = document.getElementById("ymInformer"); if (!box) return;
    box.innerHTML = '<span>👀 Посещения сайта:</span><a href="https://metrika.yandex.ru/stat/?id=' + ID + '&amp;from=informer" target="_blank" rel="nofollow noopener"><img src="https://informer.yandex.ru/informer/' + ID + '/3_0_FFFFFFFF_E8EEF5FF_0_pageviews" style="width:88px;height:31px;border:0" alt="Яндекс.Метрика" title="Посещения сайта за сегодня"></a>';
    box.hidden = false;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", informer); else informer();
})();
