/* Sin dependencias. Compatible con Live Server y archivos locales. */
(function () {
  "use strict";
  var quantity = 1;
  var count = 0;
  var cart = document.querySelector(".cart-link");
  var preview = document.getElementById("cart-preview");
  var status = document.getElementById("status");
  var quantityLabel = document.querySelector(".quantity span");
  var currency = new Intl.NumberFormat("es-CL", {
    style: "currency", currency: "CLP", maximumFractionDigits: 0
  });
  try {
    var saved = Number(localStorage.getItem("lost-zone-cart"));
    count = Number.isFinite(saved) ? Math.max(0, Math.floor(saved)) : 0;
  } catch (error) { /* Almacenamiento local no disponible. */ }

  function updateCart() {
    cart.textContent = "Carrito (" + count + ")";
    document.getElementById("cart-summary").textContent = count
      ? "Talonflame EX · Cantidad: " + count + " · Total: " + currency.format(count * 22000)
      : "Tu carrito está vacío.";
    try { localStorage.setItem("lost-zone-cart", String(count)); }
    catch (error) { /* El estado permanece disponible en esta página. */ }
  }
  function closeCart() {
    preview.hidden = true;
    cart.setAttribute("aria-expanded", "false");
    cart.focus();
  }
  cart.setAttribute("aria-controls", "cart-preview");
  cart.setAttribute("aria-expanded", "false");
  cart.addEventListener("click", function () {
    preview.hidden = !preview.hidden;
    cart.setAttribute("aria-expanded", String(!preview.hidden));
    if (!preview.hidden) document.getElementById("close-cart").focus();
  });
  document.getElementById("close-cart").addEventListener("click", closeCart);
  document.getElementById("clear-cart").addEventListener("click", function () {
    count = 0;
    updateCart();
    status.textContent = "Carrito local vaciado.";
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !preview.hidden) closeCart();
  });
  document.querySelectorAll(".quantity button").forEach(function (button, index) {
    button.addEventListener("click", function () {
      quantity = Math.max(1, quantity + (index === 0 ? -1 : 1));
      quantityLabel.textContent = String(quantity);
    });
  });
  var add = document.querySelector(".add-cart");
  if (add) add.addEventListener("click", function () {
    count += quantity;
    updateCart();
    status.textContent = quantity + " unidades añadidas al carrito local.";
  });
  document.querySelectorAll(".price-filters button").forEach(function (button) {
    button.disabled = true;
    button.title = "Figma no proporciona los precios de estas cartas.";
  });
  var all = document.querySelector(".all-filter");
  if (all) {
    all.setAttribute("aria-pressed", "true");
    all.addEventListener("click", function () {
      status.textContent = "Mostrando las 12 cartas de la colección.";
    });
    var note = document.createElement("p");
    note.className = "filter-note";
    note.textContent = "Orden por precio no disponible: el diseño no incluye los importes.";
    document.querySelector(".price-filters").after(note);
  }
  document.querySelectorAll("img").forEach(function (image) {
    function fallback() {
      var replacement = document.createElement("span");
      replacement.className = "image-fallback";
      replacement.textContent = image.alt || "Imagen no disponible";
      image.replaceWith(replacement);
    }
    image.addEventListener("error", fallback);
    if (image.complete && !image.naturalWidth) fallback();
  });
  updateCart();
})();
