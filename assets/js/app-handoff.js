// /app: WhatsApp-lijstje naar de app. Leest de code uit het URL-fragment (#c=...),
// zodat hij nooit een server bereikt. De code gaat alleen in de app-link
// (klaariskees://handoff?c=...) en in de Google Play-link (referrer=c%3D...),
// en staat op de pagina zodat iemand hem kan overtypen of kopiëren.
// Niet loggen, niet opslaan, nergens anders heen sturen.
// Zonder geldige code: dezelfde pagina zonder de onderdelen met de code.
(function () {
  "use strict";

  // Dezelfde regel als in de app: 10 tekens, zonder 0/O/1/I/L en zonder klinkers.
  var CODE_PATTERN = /^[23456789BCDFGHJKMNPQRSTVWXYZ]{10}$/;
  var PLAY_URL = "https://play.google.com/store/apps/details?id=com.klaariskees.app&hl=nl";

  var title = document.getElementById("app-title");
  var intro = document.getElementById("app-intro");
  var fallback = document.getElementById("app-fallback");
  var codeText = document.getElementById("app-code");
  var copyButton = document.getElementById("app-copy");
  var copied = document.getElementById("app-copied");
  var copyInput = document.getElementById("app-copy-input");
  var copiedTimer;

  // Dezelfde herkenning als op de homepage en de uitnodigingspagina
  // (iPadOS die zich als Mac met touchscreen meldt, telt als iOS).
  var ua = navigator.userAgent || "";
  var os = /android/i.test(ua) ? "android" :
    (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) ? "ios" : "";

  document.getElementById("app-ios").hidden = os !== "ios";
  document.getElementById("app-android").hidden = os !== "android";
  document.getElementById("app-desktop").hidden = os !== "";

  function readCode() {
    var params = new URLSearchParams(location.hash.slice(1));
    var code = (params.get("c") || "").toUpperCase();
    return CODE_PATTERN.test(code) ? code : "";
  }

  function render() {
    var code = readCode();

    title.textContent = code ? "Je lijstje staat klaar" : "Download de app";
    intro.hidden = !code;

    var openHref = code ? "klaariskees://handoff?c=" + code : "klaariskees://";
    document.querySelectorAll("[data-open-app]").forEach(function (a) {
      a.setAttribute("href", openHref);
    });

    var playHref = code ? PLAY_URL + "&referrer=c%3D" + code : PLAY_URL;
    document.querySelectorAll("[data-play-link]").forEach(function (a) {
      a.setAttribute("href", playHref);
    });

    document.querySelectorAll("[data-with-code]").forEach(function (el) {
      el.hidden = !code;
    });

    codeText.textContent = code;
    fallback.hidden = !(code && os);

    // Een eerder getoonde code niet laten staan als de link verandert.
    copyInput.value = "";
    copyInput.hidden = true;
    showCopied("");
  }

  function showCopied(text, keep) {
    clearTimeout(copiedTimer);
    copied.textContent = text;
    if (text && !keep) {
      copiedTimer = setTimeout(function () { copied.textContent = ""; }, 4000);
    }
  }

  // Terugval voor browsers zonder navigator.clipboard (of als die weigert):
  // de code in een alleen-lezen veld zetten, selecteren en kopiëren.
  function copyWithInput(text) {
    copyInput.value = text;
    copyInput.hidden = false;
    copyInput.focus();
    copyInput.select();
    copyInput.setSelectionRange(0, text.length); // iOS
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    if (ok) {
      copyInput.hidden = true;
      copyInput.value = "";
      copyButton.focus();
      showCopied("Gekopieerd");
    } else {
      // Veld blijft zichtbaar en geselecteerd, zodat iemand zelf kan kopiëren.
      showCopied("Kopiëren lukte niet. Kopieer de code hieronder zelf.", true);
    }
  }

  copyButton.addEventListener("click", function () {
    var code = readCode();
    if (!code) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(
        function () { showCopied("Gekopieerd"); },
        function () { copyWithInput(code); }
      );
    } else {
      copyWithInput(code);
    }
  });

  render();
  window.addEventListener("hashchange", render);
})();
