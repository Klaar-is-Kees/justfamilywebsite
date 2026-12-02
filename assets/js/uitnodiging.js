// Partneruitnodiging: leest token en invitationId uit de URL-fragment en zet de
// app-link klaar. Het token is een privégegeven: niet loggen, niet in de
// paginatekst zetten en niet opslaan. Alleen na een tik op "Kopieer uitnodiging"
// gaat de volledige link naar het klembord (of, als dat niet lukt, in het
// alleen-lezen veld zodat iemand hem zelf kan kopiëren).
(function () {
  "use strict";

  // Dezelfde regels als in de app.
  var TOKEN_PATTERN = /^[a-zA-Z0-9-]{20,100}$/;
  var INVITATION_ID_PATTERN = /^[a-zA-Z0-9_-]{20,200}$/;

  var intro = document.getElementById("invite-intro");
  var actions = document.getElementById("invite-actions");
  var openLink = document.getElementById("invite-open");
  var error = document.getElementById("invite-error");
  var copyButton = document.getElementById("invite-copy");
  var copied = document.getElementById("invite-copied");
  var copyInput = document.getElementById("invite-copy-input");
  var copiedTimer;

  // Alleen de store-badge voor dit toestel; op een computer of onbekend toestel
  // blijven beide staan. Dezelfde herkenning als op de homepage.
  var ua = navigator.userAgent || "";
  var os = /android/i.test(ua) ? "android" :
    (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) ? "ios" : "";
  if (os) {
    document.querySelectorAll("[data-store-badges] [data-store]").forEach(function (a) {
      if (a.getAttribute("data-store") !== os) a.hidden = true;
    });
  }

  function render() {
    var params = new URLSearchParams(location.hash.slice(1));
    var token = params.get("token") || "";
    var invitationId = params.get("invitationId") || "";
    var valid = TOKEN_PATTERN.test(token) && INVITATION_ID_PATTERN.test(invitationId);

    if (valid) {
      openLink.setAttribute(
        "href",
        "klaariskees://invite-accept?token=" + encodeURIComponent(token) +
          "&invitationId=" + encodeURIComponent(invitationId)
      );
    } else {
      openLink.removeAttribute("href");
    }

    // Een eerder getoonde link niet laten staan als de uitnodiging verandert.
    copyInput.value = "";
    copyInput.hidden = true;
    showCopied("");

    intro.hidden = !valid;
    actions.hidden = !valid;
    error.hidden = valid;
  }

  function showCopied(text, keep) {
    clearTimeout(copiedTimer);
    copied.textContent = text;
    if (text && !keep) {
      copiedTimer = setTimeout(function () { copied.textContent = ""; }, 4000);
    }
  }

  // Terugval voor browsers zonder navigator.clipboard (of als die weigert):
  // de link in een alleen-lezen veld zetten, selecteren en kopiëren.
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
      showCopied("Kopiëren lukte niet. Kopieer de link hieronder zelf.", true);
    }
  }

  copyButton.addEventListener("click", function () {
    var text = location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showCopied("Gekopieerd"); },
        function () { copyWithInput(text); }
      );
    } else {
      copyWithInput(text);
    }
  });

  render();
  window.addEventListener("hashchange", render);
})();
