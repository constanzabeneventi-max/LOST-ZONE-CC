(function () {
  "use strict";
  var cart = document.querySelector(".cart-button");
  var panel = document.getElementById("cart-preview");
  var status = document.getElementById("status");
  var quantity = 1;
  var count = 0;
  try {
    count = Math.max(0, parseInt(localStorage.getItem("lost-zone-surface-cart"), 10) || 0);
  } catch (error) {
    // El almacenamiento puede estar restringido bajo file://.
  }
  function updateCart() {
    document.querySelector(".cart-count").textContent = count ? " (" + count + ")" : "";
    document.getElementById("cart-summary").textContent = "Mega Rayquaza ex · Cantidad: " + count;
    try {
      localStorage.setItem("lost-zone-surface-cart", String(count));
    } catch (error) {
      // Sigue disponible en la página actual, sin prometer persistencia.
    }
  }
  function closeCart() {
    panel.hidden = true;
    cart.setAttribute("aria-expanded", "false");
  }
  cart.addEventListener("click", function () {
    panel.hidden = !panel.hidden;
    cart.setAttribute("aria-expanded", String(!panel.hidden));
  });
  document.getElementById("close-cart").addEventListener("click", function () {
    closeCart();
    cart.focus();
  });
  document.getElementById("clear-cart").addEventListener("click", function () {
    count = 0;
    updateCart();
    status.textContent = "Carrito local vacío.";
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeCart();
  });
  document.querySelectorAll("[data-quantity]").forEach(function (button) {
    button.addEventListener("click", function () {
      quantity = Math.max(1, quantity + Number(button.dataset.quantity));
      document.getElementById("quantity").textContent = quantity;
    });
  });
  var add = document.querySelector(".add-cart");
  if (add) add.addEventListener("click", function () {
    count += quantity;
    updateCart();
    status.textContent = quantity + " unidades de Mega Rayquaza ex añadidas al carrito local.";
  });
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var routes = ["index.html", "productos.html", "destacado.html", "quienes-somos.html"];
  var current = location.pathname.split("/").pop() || "index.html";
  var currentIndex = routes.indexOf(current);
  // Transición Push del prototipo: dos capas, sin librerías ni servidor.
  document.querySelectorAll('a[href$=".html"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      if (link.getAttribute("href") === current || reduced) return;
      event.preventDefault();
      var next = link.getAttribute("href");
      var direction = link.dataset.direction ||
        (routes.indexOf(next) > currentIndex ? "bottom" : "top");
      try { sessionStorage.setItem("lost-zone-surface-direction", direction); } catch (error) {}
      var destination = direction === "bottom" ? "translateY(-100vh)" :
        direction === "top" ? "translateY(100vh)" :
        direction === "left" ? "translateX(100vw)" : "translateX(-100vw)";
      var animation = document.querySelector(".site").animate(
        [{ transform: "translate(0, 0)" }, { transform: destination }],
        { duration: 300, easing: "cubic-bezier(0,0,.58,1)", fill: "forwards" }
      );
      animation.onfinish = function () { location.href = next; };
    });
  });
  try {
    var direction = sessionStorage.getItem("lost-zone-surface-direction");
    sessionStorage.removeItem("lost-zone-surface-direction");
    if (direction && !reduced) {
      var origin = direction === "bottom" ? "translateY(100vh)" :
        direction === "top" ? "translateY(-100vh)" :
        direction === "left" ? "translateX(-100vw)" : "translateX(100vw)";
      document.querySelector(".site").animate(
        [{ transform: origin }, { transform: "translate(0,0)" }],
        { duration: 300, easing: "cubic-bezier(0,0,.58,1)" }
      );
    }
  } catch (error) {
    // La navegación HTML sigue funcionando sin sessionStorage.
  }
  document.querySelectorAll("img").forEach(function (image) {
    function fallback() {
      var message = document.createElement("span");
      message.textContent = image.alt || "Recurso gráfico no disponible";
      message.setAttribute("role", "img");
      message.setAttribute("aria-label", message.textContent);
      image.replaceWith(message);
    }
    image.addEventListener("error", fallback);
    if (image.complete && !image.naturalWidth) fallback();
  });
  window.addEventListener("pageshow", function () {
    document.querySelector(".site").getAnimations().forEach(function (animation) {
      if (animation.playState === "finished") animation.cancel();
    });
  });
  updateCart();
})();
