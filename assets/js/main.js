/* ===========================================================
   رويال للديكور — main.js (vanilla, guarded)
   =========================================================== */
(function () {
  "use strict";

  /* ---------- Mobile menu (full-screen overlay) ---------- */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("mobileMenu");
  var mmClose = document.getElementById("mmClose");

  function openMenu() {
    if (!menu) return;
    menu.classList.add("open");
    if (burger) burger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    if (mmClose) mmClose.focus();
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("open");
    if (burger) burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }
  if (burger) burger.addEventListener("click", openMenu);
  if (mmClose) mmClose.addEventListener("click", closeMenu);
  if (menu) {
    menu.querySelectorAll("nav a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  /* ---------- Lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbClose = document.getElementById("lbClose");
  var lastFocused = null;

  function openLightbox(src, alt) {
    if (!lightbox || !lbImg) return;
    lastFocused = document.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || "";
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
    if (lbImg) lbImg.src = "";
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }
  document.querySelectorAll(".gallery-item").forEach(function (item) {
    item.addEventListener("click", function () {
      var img = item.querySelector("img");
      openLightbox(item.getAttribute("data-full"), img ? img.alt : "");
    });
  });
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* ---------- Escape closes overlays ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (menu && menu.classList.contains("open")) closeMenu();
      if (lightbox && lightbox.classList.contains("open")) closeLightbox();
    }
  });

  /* ---------- Quote form → wa.me + localStorage + toast ---------- */
  var form = document.getElementById("quoteForm");
  var toast = document.getElementById("toast");
  var toastMsg = document.getElementById("toastMsg");
  var WA = "966532929823";

  function showToast(msg) {
    if (!toast) return;
    if (toastMsg && msg) toastMsg.textContent = msg;
    toast.classList.add("show");
    setTimeout(function () { toast.classList.remove("show"); }, 4000);
  }

  function setError(id, on) {
    var field = document.getElementById(id);
    if (!field) return;
    var wrap = field.closest(".field");
    if (wrap) wrap.classList.toggle("invalid", !!on);
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var name = document.getElementById("q-name");
      var phone = document.getElementById("q-phone");
      var service = document.getElementById("q-service");
      var notes = document.getElementById("q-notes");

      var ok = true;
      var nameVal = name ? name.value.trim() : "";
      var phoneVal = phone ? phone.value.replace(/[^\d]/g, "") : "";
      var serviceVal = service ? service.value : "";

      if (!nameVal) { setError("q-name", true); ok = false; } else { setError("q-name", false); }
      if (phoneVal.length < 9 || phoneVal.length > 12) { setError("q-phone", true); ok = false; } else { setError("q-phone", false); }
      if (!serviceVal) { setError("q-service", true); ok = false; } else { setError("q-service", false); }

      if (!ok) {
        var firstBad = form.querySelector(".field.invalid input, .field.invalid select");
        if (firstBad) firstBad.focus();
        return;
      }

      var notesVal = notes ? notes.value.trim() : "";

      // Save demo copy locally
      try {
        var store = JSON.parse(localStorage.getItem("royal_quotes") || "[]");
        store.push({ name: nameVal, phone: phoneVal, service: serviceVal, notes: notesVal, at: new Date().toISOString() });
        localStorage.setItem("royal_quotes", JSON.stringify(store));
      } catch (err) { /* localStorage may be unavailable */ }

      // Build WhatsApp message
      var lines = [
        "السلام عليكم، أرغب في طلب عرض سعر من رويال للديكور:",
        "الاسم: " + nameVal,
        "الجوال: " + phoneVal,
        "الخدمة: " + serviceVal
      ];
      if (notesVal) lines.push("تفاصيل: " + notesVal);
      var url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n"));

      showToast("تم تجهيز رسالتك، يُفتح واتساب الآن…");
      var btn = document.getElementById("quoteSubmit");
      if (btn) { btn.disabled = true; setTimeout(function () { btn.disabled = false; }, 1500); }

      setTimeout(function () { window.open(url, "_blank", "noopener"); }, 500);
      form.reset();
    });
  }

  /* ---------- Scroll reveal (IntersectionObserver + fallback) ---------- */
  var reveals = document.querySelectorAll(".reveal");
  function showAll() { reveals.forEach(function (el) { el.classList.add("in"); }); }

  if (!("IntersectionObserver" in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
    // Safety fallback: nothing stays hidden
    setTimeout(showAll, 2500);
  }
})();
