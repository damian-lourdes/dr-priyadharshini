(function () {
  var C = window.CLINIC || {}, $ = function (s, r) { return (r || document).querySelector(s); },
      $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var digits = function (s) { return (s || "").replace(/\D/g, ""); };
  var has = function (k) { return !!(C[k] || "").trim(); };

  // Contact details from clinic.js
  var links = {
    address: C.mapLink, phone: "tel:+" + digits(C.phone),
    whatsapp: "https://wa.me/" + digits(C.whatsapp), email: "mailto:" + C.email
  };
  $$("[data-clinic]").forEach(function (el) {
    var k = el.dataset.clinic;
    if (!has(k)) { el.textContent = "To be added"; el.classList.add("tba"); return; }
    el.textContent = "";
    if (!links[k]) { el.textContent = C[k]; return; }
    var a = document.createElement("a");
    a.href = links[k]; a.textContent = C[k];
    if (/^https/.test(links[k])) { a.target = "_blank"; a.rel = "noopener"; }
    el.append(a);
  });
  if (has("registrationNo")) $("#reg").textContent = "Medical registration no. " + C.registrationNo;
  $("#year").textContent = new Date().getFullYear();

  if (has("portrait")) {
    var img = new Image(); img.src = C.portrait; img.alt = "Dr. D. Priyadharshini"; $("#portrait").append(img);
  }

  // Header
  var top = $(".top"), menu = $(".menu");
  new IntersectionObserver(function (e) { top.classList.toggle("solid", !e[0].isIntersecting); }).observe($("#edge"));
  function setMenu(open) {
    top.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open);
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    $("use", menu).setAttribute("href", open ? "#i-x" : "#i-list");
  }
  menu.addEventListener("click", function () { setMenu(!top.classList.contains("open")); });
  $$(".top nav a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && top.classList.contains("open")) { setMenu(false); menu.focus(); }
  });

  // Fingerprint: one scan pass when it comes into view
  new IntersectionObserver(function (e, io) {
    if (e[0].isIntersecting) { e[0].target.classList.add("scan"); io.disconnect(); }
  }, { threshold: 0.6 }).observe($(".print"));

  // Booking
  var f = $("#booking"), status = $("#status");
  $$("[data-service]").forEach(function (a) {
    a.addEventListener("click", function () { f.elements.service.value = a.dataset.service; });
  });
  var now = new Date();
  f.elements.date.min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  var rules = {
    name: function (v) { return v.trim() ? "" : "Please enter your name."; },
    phone: function (v) { var n = digits(v).length; return n >= 10 && n <= 15 ? "" : "Please enter a phone number with at least 10 digits."; },
    service: function (v) { return v ? "" : "Please choose a service."; },
    date: function (v) { return !v ? "Please choose a date." : v < f.elements.date.min ? "Please choose today or a later date." : ""; }
  };
  function check(k) {
    var el = f.elements[k], m = rules[k](el.value);
    $("#" + k + "-err").textContent = m;
    el.setAttribute("aria-invalid", !!m);
    return !m;
  }
  Object.keys(rules).forEach(function (k) {
    f.elements[k].addEventListener("change", function () { check(k); });
  });

  f.addEventListener("submit", function (e) {
    e.preventDefault(); status.textContent = "";
    var bad = Object.keys(rules).filter(function (k) { return !check(k); });
    if (bad.length) { f.elements[bad[0]].focus(); return; }
    var v = function (k) { return f.elements[k].value.trim(); };
    var day = new Date(v("date") + "T00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    var text = ["Hello, I would like to book an appointment with Dr. Priyadharshini.", "",
      "Name: " + v("name"), "Phone: " + v("phone"), "Service: " + v("service"),
      "Preferred date: " + day, "Preferred time: " + v("time")]
      .concat(v("note") ? ["Note: " + v("note")] : []).join("\n");
    var app, url;
    if (has("whatsapp")) { app = "WhatsApp"; url = links.whatsapp + "?text=" + encodeURIComponent(text); }
    else if (has("email")) { app = "Email"; url = links.email + "?subject=" + encodeURIComponent("Appointment request") + "&body=" + encodeURIComponent(text); }
    else { status.textContent = "Online booking is not connected yet, so this request has not been sent. Please contact the clinic directly."; return; }
    var a = document.createElement("a");
    a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Open " + app + " again";
    status.append("Your request is ready in " + app + ". Press send there to finish. ", a);
    a.click();
  });
})();
