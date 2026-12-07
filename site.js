(() => {
  const scrim = document.querySelector(".drawer-scrim");
  const drawers = [...document.querySelectorAll(".side-drawer")];
  if (!scrim || drawers.length === 0) return;

  const cartItems = JSON.parse(sessionStorage.getItem("goldwagen-preview-cart") || "[]");
  let returnFocus = null;

  function openDrawer(name, trigger) {
    const drawer = document.getElementById(`${name}-drawer`);
    if (!drawer) return;
    returnFocus = trigger || document.activeElement;
    drawers.forEach((item) => {
      const active = item === drawer;
      item.classList.toggle("open", active);
      item.setAttribute("aria-hidden", String(!active));
      item.toggleAttribute("inert", !active);
    });
    scrim.classList.add("open");
    scrim.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-open");
    drawer.querySelector(".drawer-close").focus();
  }

  function closeDrawers() {
    drawers.forEach((drawer) => {
      drawer.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
      drawer.setAttribute("inert", "");
    });
    scrim.classList.remove("open");
    scrim.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-open");
    if (returnFocus && typeof returnFocus.focus === "function") returnFocus.focus();
  }

  function renderCart() {
    sessionStorage.setItem("goldwagen-preview-cart", JSON.stringify(cartItems));
    const count = cartItems.reduce((total, item) => total + item.quantity, 0);
    document.querySelectorAll(".cart-count").forEach((badge) => { badge.textContent = count; });

    const contents = document.querySelector("#cart-items");
    const footer = document.querySelector("#cart-footer");
    if (cartItems.length === 0) {
      contents.innerHTML = '<div class="drawer-empty"><span class="drawer-empty-icon" aria-hidden="true">⌑</span><h3>Your cart is empty</h3><p>Browse parts and add the items you need. They will appear here.</p><a href="index.html#featured" data-drawer-close>Browse featured parts</a></div>';
      footer.hidden = true;
      return;
    }

    contents.innerHTML = cartItems.map((item) => `
      <article class="cart-line">
        <div><h3>${item.name}</h3><p>Part number: ${item.code}</p></div>
        <button class="cart-remove" type="button" data-cart-action="remove" data-code="${item.code}">Remove</button>
        <div class="cart-quantity" aria-label="Quantity">
          <button type="button" aria-label="Decrease quantity" data-cart-action="decrease" data-code="${item.code}">−</button>
          <span>${item.quantity}</span>
          <button type="button" aria-label="Increase quantity" data-cart-action="increase" data-code="${item.code}">+</button>
        </div>
      </article>`).join("");
    footer.hidden = false;
    document.querySelector("#cart-total-count").textContent = `${count} item${count === 1 ? "" : "s"}`;
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-drawer]");
    if (trigger) {
      openDrawer(trigger.dataset.drawer, trigger);
      return;
    }
    if (event.target.closest("[data-drawer-close]")) {
      closeDrawers();
      return;
    }

    const addButton = event.target.closest("[data-add-to-cart]");
    if (addButton) {
      const card = addButton.closest(".product-card");
      const code = addButton.dataset.addToCart;
      const existing = cartItems.find((item) => item.code === code);
      if (existing) existing.quantity += 1;
      else cartItems.push({ code, name: card.dataset.productName, quantity: 1 });
      renderCart();
      openDrawer("cart", addButton);
      return;
    }

    const cartAction = event.target.closest("[data-cart-action]");
    if (cartAction) {
      const itemIndex = cartItems.findIndex((item) => item.code === cartAction.dataset.code);
      if (itemIndex < 0) return;
      if (cartAction.dataset.cartAction === "increase") cartItems[itemIndex].quantity += 1;
      if (cartAction.dataset.cartAction === "decrease") {
        cartItems[itemIndex].quantity -= 1;
        if (cartItems[itemIndex].quantity === 0) cartItems.splice(itemIndex, 1);
      }
      if (cartAction.dataset.cartAction === "remove") cartItems.splice(itemIndex, 1);
      renderCart();
    }
  });

  scrim.addEventListener("click", closeDrawers);
  drawers.forEach((drawer) => {
    drawer.querySelector(".drawer-close").addEventListener("click", closeDrawers);
  });
  document.addEventListener("keydown", (event) => {
    if (!scrim.classList.contains("open")) return;
    if (event.key === "Escape") {
      closeDrawers();
      return;
    }
    if (event.key !== "Tab") return;
    const activeDrawer = drawers.find((drawer) => drawer.classList.contains("open"));
    if (!activeDrawer) return;
    const focusable = [...activeDrawer.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)')].filter((element) => element.getClientRects().length > 0);
    if (focusable.length === 0) {
      event.preventDefault();
      activeDrawer.querySelector(".drawer-close").focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.querySelector("#account-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("#account-message").textContent = "Sign-in is a preview here and is not connected to an account service.";
  });
  document.querySelectorAll("[data-account-help]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const messages = {
        reset: "Password recovery is not connected in this preview.",
        register: "Account registration is not connected in this preview.",
        employee: "Employee sign-in is not connected in this preview."
      };
      document.querySelector("#account-message").textContent = messages[link.dataset.accountHelp];
    });
  });
  document.querySelector(".password-toggle")?.addEventListener("click", (event) => {
    const input = document.querySelector("#account-password");
    const showing = input.type === "text";
    input.type = showing ? "password" : "text";
    event.currentTarget.textContent = showing ? "Show" : "Hide";
    event.currentTarget.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  });
  document.querySelector("#drawer-search-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = document.querySelector("#drawer-search").value.trim();
    closeDrawers();
    if (!query) return;
    const search = document.querySelector("#site-search");
    if (search) {
      search.value = query;
      document.querySelector("#search-form").requestSubmit();
    } else {
      window.location.href = `index.html?search=${encodeURIComponent(query)}#featured`;
    }
  });

  const newsletterForm = document.querySelector("#newsletter-form");
  newsletterForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("#newsletter-message").textContent = "Thanks for your interest. Newsletter signups are not connected in this demo.";
  });

  document.querySelector("#save-cookie-preferences")?.addEventListener("click", () => {
    localStorage.setItem("goldwagen-cookie-choice", "custom");
    const cookieBanner = document.querySelector("#cookie-banner");
    if (cookieBanner) cookieBanner.hidden = true;
    closeDrawers();
  });

  const searchForm = document.querySelector("#search-form");
  if (searchForm && !document.querySelector("#product-grid")) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const query = document.querySelector("#site-search").value.trim();
      window.location.href = `index.html?search=${encodeURIComponent(query)}#featured`;
    });
  }

  const cookieBanner = document.querySelector("#cookie-banner");
  if (cookieBanner) {
    if (localStorage.getItem("goldwagen-cookie-choice")) cookieBanner.hidden = true;
    document.querySelector("#accept-cookies")?.addEventListener("click", () => {
      localStorage.setItem("goldwagen-cookie-choice", "accepted");
      cookieBanner.hidden = true;
    });
  }

  renderCart();
})();
