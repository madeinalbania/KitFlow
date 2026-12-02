const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const cartCount = document.querySelector(".cart-count");
const toast = document.querySelector(".toast");
const searchOverlay = document.querySelector(".search-overlay");
const cartDrawer = document.querySelector(".cart-drawer");
const drawerBackdrop = document.querySelector(".drawer-backdrop");
const productCatalog = {
  "Social Media Kit për Kafe": { price: 19, format: "Canva", language: "Shqip / Anglisht", description: "30 modele për Instagram, Stories dhe njoftime me një identitet të qëndrueshëm." },
  "Planifikuesi i Përmbajtjes": { price: 15, format: "XLSX", language: "Shqip", description: "Planifikim mujor dhe raportim për përmbajtjen, fushatat dhe publikimet e biznesit." },
  "Studio Portfolio Website": { price: 49, format: "HTML/CSS/JS", language: "Shqip / Anglisht", description: "Template i gatshëm për portofolin, projektet, shërbimet dhe kontaktin e një studioje." },
  "Brand Identity Starter Kit": { price: 24, format: "Canva", language: "Shqip / Anglisht", description: "Logo, paletë ngjyrash, tipografi dhe modele bazë për një identitet të konsoliduar." }
};
let cartItems = JSON.parse(localStorage.getItem("digistore-cart") || "[]");
let wishlistItems = new Set(JSON.parse(localStorage.getItem("digistore-wishlist") || "[]"));

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  document.body.classList.toggle("locked", isOpen);
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("locked");
  });
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    document.querySelectorAll(".product-card").forEach((card) => {
      card.classList.toggle("hidden", filter !== "all" && card.dataset.category !== filter);
    });
  });
});

function renderCart() {
  const list = document.querySelector(".cart-items-list");
  const empty = document.querySelector(".drawer-empty");
  const summary = document.querySelector(".cart-summary");
  cartCount.textContent = String(cartItems.length);
  if (cartItems.length === 0) {
    empty.style.display = "flex";
    list.innerHTML = "";
    summary.style.display = "none";
    return;
  }
  empty.style.display = "none";
  summary.style.display = "grid";
  list.innerHTML = cartItems.map((name, index) => {
    const product = productCatalog[name];
    return `<article class="cart-item"><span>${product?.format || "Produkt"}</span><div><h4>${name}</h4><small>€${product?.price || 0}</small></div><button type="button" data-cart-remove="${index}" aria-label="Hiq">×</button></article>`;
  }).join("");
  const total = cartItems.reduce((sum, name) => sum + (productCatalog[name]?.price || 0), 0);
  summary.querySelector("strong").textContent = `€${total}`;
}

const productModal = document.querySelector(".product-modal");
function openProductModal(name) {
  const product = productCatalog[name];
  if (!product) return;
  productModal.querySelector(".product-modal-format").textContent = product.format;
  productModal.querySelector(".product-modal-title").textContent = name;
  productModal.querySelector(".product-modal-description").textContent = product.description;
  productModal.querySelector(".product-modal-language").textContent = `Gjuha: ${product.language}`;
  productModal.querySelector(".product-modal-price").textContent = `€${product.price}`;
  productModal.querySelector(".product-modal-add").dataset.product = name;
  productModal.classList.add("open");
  productModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
}
document.querySelectorAll(".quick-view").forEach((button) => {
  button.addEventListener("click", () => openProductModal(button.dataset.product));
});
document.querySelector(".product-modal-close").addEventListener("click", () => {
  productModal.classList.remove("open");
  productModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
});
document.querySelector(".product-modal-add").addEventListener("click", (event) => {
  const name = event.currentTarget.dataset.product;
  cartItems.push(name);
  localStorage.setItem("digistore-cart", JSON.stringify(cartItems));
  renderCart();
  productModal.classList.remove("open");
  productModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
  showToast(`"${name}" u shtua në shportë`);
});

document.querySelectorAll(".add-cart").forEach((button) => {
  button.addEventListener("click", () => {
    cartItems.push(button.dataset.product);
    localStorage.setItem("digistore-cart", JSON.stringify(cartItems));
    renderCart();
    showToast(`"${button.dataset.product}" u shtua në shportë`);
  });
});

document.querySelector(".cart-items-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart-remove]");
  if (!button) return;
  cartItems.splice(Number(button.dataset.cartRemove), 1);
  localStorage.setItem("digistore-cart", JSON.stringify(cartItems));
  renderCart();
});
renderCart();

const checkoutModal = document.querySelector(".checkout-modal");
document.querySelector(".cart-checkout").addEventListener("click", () => {
  if (cartItems.length === 0) return;
  const total = cartItems.reduce((sum, name) => sum + (productCatalog[name]?.price || 0), 0);
  checkoutModal.querySelector(".checkout-total strong").textContent = `€${total}`;
  closeCart();
  checkoutModal.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
});
document.querySelector(".checkout-close").addEventListener("click", () => {
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
});
document.querySelector(".checkout-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const draft = {
    reference: `DSA-${Date.now().toString().slice(-8)}`,
    customer: { name: formData.get("name"), email: formData.get("email"), phone: formData.get("phone") },
    payment: formData.get("payment"),
    items: [...cartItems],
    total: cartItems.reduce((sum, name) => sum + (productCatalog[name]?.price || 0), 0),
    status: "pending-manual-confirmation",
    createdAt: new Date().toISOString()
  };
  localStorage.setItem("digistore-last-order", JSON.stringify(draft));
  cartItems = [];
  localStorage.setItem("digistore-cart", JSON.stringify(cartItems));
  renderCart();
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
  showToast(`Porosia ${draft.reference} u ruajt. Pagesa nuk është procesuar.`);
  event.currentTarget.reset();
});

const wishlistCount = document.querySelector(".wishlist-count");
const wishlistDrawer = document.querySelector(".wishlist-drawer");
const wishlistEmpty = document.querySelector(".wishlist-empty");

function renderWishlist() {
  wishlistCount.textContent = String(wishlistItems.size);
  wishlistCount.classList.toggle("show", wishlistItems.size > 0);
  wishlistDrawer.querySelectorAll(".wishlist-item").forEach((item) => item.remove());

  if (wishlistItems.size === 0) {
    wishlistEmpty.style.display = "flex";
    return;
  }

  wishlistEmpty.style.display = "none";
  wishlistItems.forEach((product) => {
    const item = document.createElement("div");
    item.className = "wishlist-item";
    item.innerHTML = `<span>Produkt</span><div><h4>${product}</h4><small>Ruajtur në dëshira</small></div><button type="button" aria-label="Hiq" data-remove="${product}">×</button>`;
    wishlistDrawer.appendChild(item);
  });
}

document.querySelectorAll(".wishlist-button").forEach((button) => {
  button.addEventListener("click", () => {
    const product = button.dataset.product;
    if (wishlistItems.has(product)) {
      wishlistItems.delete(product);
      button.classList.remove("active");
      button.textContent = "♡";
      showToast("Produkti u hoq nga lista e dëshirave");
    } else {
      wishlistItems.add(product);
      button.classList.add("active");
      button.textContent = "♥";
      showToast("Produkti u ruajt në dëshira");
    }
    localStorage.setItem("digistore-wishlist", JSON.stringify([...wishlistItems]));
    renderWishlist();
  });
});

wishlistDrawer.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove]");
  if (!removeButton) return;
  const product = removeButton.dataset.remove;
  wishlistItems.delete(product);
  document.querySelectorAll(".wishlist-button").forEach((button) => {
    if (button.dataset.product === product) {
      button.classList.remove("active");
      button.textContent = "♡";
    }
  });
  renderWishlist();
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function openSearch() {
  searchOverlay.classList.add("open");
  searchOverlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
  searchOverlay.querySelector("input").focus();
}

function closeSearch() {
  searchOverlay.classList.remove("open");
  searchOverlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
}

document.querySelector(".search-trigger").addEventListener("click", openSearch);
document.querySelector(".search-close").addEventListener("click", closeSearch);

const authModal = document.querySelector(".auth-modal");
document.querySelector(".account-trigger").addEventListener("click", () => {
  const session = JSON.parse(localStorage.getItem("digistore-session") || "null");
  if (session) {
    window.location.href = "account.html";
    return;
  }
  authModal.classList.add("open");
  authModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
});
document.querySelector(".auth-close").addEventListener("click", () => {
  authModal.classList.remove("open");
  authModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
});
document.querySelectorAll("[data-auth-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-auth-tab]").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll("[data-auth-panel]").forEach((panel) => panel.classList.remove("active"));
    button.classList.add("active");
    document.querySelector(`[data-auth-panel="${button.dataset.authTab}"]`).classList.add("active");
  });
});
document.querySelector(".auth-login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  localStorage.setItem("digistore-session", JSON.stringify({ name: data.get("email").split("@")[0], email: data.get("email") }));
  window.location.href = "account.html";
});
document.querySelector(".auth-register-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  localStorage.setItem("digistore-session", JSON.stringify({ name: data.get("name"), email: data.get("email") }));
  window.location.href = "account.html";
});
searchOverlay.addEventListener("click", (event) => {
  if (event.target === searchOverlay) closeSearch();
});

const searchInput = searchOverlay.querySelector("input");
searchInput.addEventListener("input", () => {
  const term = searchInput.value.toLowerCase().trim();
  document.querySelectorAll(".product-card").forEach((card) => {
    card.classList.toggle("hidden", term !== "" && !card.textContent.toLowerCase().includes(term));
  });
});
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    closeSearch();
    document.querySelector("#collections").scrollIntoView({ behavior: "smooth" });
  }
});

function openCart() {
  cartDrawer.classList.add("open");
  drawerBackdrop.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  drawerBackdrop.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
}

document.querySelector(".cart-button").addEventListener("click", openCart);
document.querySelector(".drawer-close").addEventListener("click", closeCart);
document.querySelector(".drawer-shop").addEventListener("click", () => {
  closeCart();
  document.querySelector("#collections").scrollIntoView({ behavior: "smooth" });
});
drawerBackdrop.addEventListener("click", closeCart);

function openPanel(panel) {
  closeCart();
  closeSearch();
  panel.classList.add("open");
  panel.setAttribute("aria-hidden", "false");
  drawerBackdrop.classList.add("open");
  document.body.classList.add("locked");
}

function closePanel(panel) {
  panel.classList.remove("open");
  panel.setAttribute("aria-hidden", "true");
  drawerBackdrop.classList.remove("open");
  document.body.classList.remove("locked");
}

document.querySelector(".wishlist-trigger").addEventListener("click", () => openPanel(wishlistDrawer));
document.querySelector(".wishlist-close").addEventListener("click", () => closePanel(wishlistDrawer));

const notificationDrawer = document.querySelector(".notification-drawer");
document.querySelector(".notification-trigger").addEventListener("click", () => openPanel(notificationDrawer));
document.querySelector(".notification-close").addEventListener("click", () => closePanel(notificationDrawer));

drawerBackdrop.addEventListener("click", () => {
  closePanel(wishlistDrawer);
  closePanel(notificationDrawer);
});

document.querySelectorAll(".search-suggestions button").forEach((button) => {
  button.addEventListener("click", () => {
    searchOverlay.querySelector("input").value = button.textContent;
  });
});

document.querySelectorAll(".assistant-options button").forEach((button) => {
  button.addEventListener("click", () => {
    const recommendations = {
      marketing: "Rekomandim: Social Media Kit për Kafe — €19",
      documents: "Rekomandim: Planifikuesi i Përmbajtjes — €15",
      web: "Rekomandim: Studio Portfolio Website — €49"
    };
    document.querySelector(".assistant-result").textContent = recommendations[button.dataset.recommend];
  });
});

document.querySelector(".track-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = event.currentTarget.querySelector("input");
  const draft = JSON.parse(localStorage.getItem("digistore-last-order") || "null");
  if (input.value.trim() && draft && input.value.trim().toUpperCase() === draft.reference) {
    showToast(`Porosia ${draft.reference}: ${draft.status}`);
  } else if (input.value.trim()) {
    showToast("Porosia nuk u gjet në këtë pajisje. Kontrollim i plotë kërkon backend.");
  } else {
    showToast("Vendosni numrin e porosisë");
  }
});

document.querySelector(".copy-code").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("DSA-ERI24");
    showToast("Kodi i referimit u kopjua");
  } catch {
    showToast("Kodi i referimit: DSA-ERI24");
  }
});

document.querySelectorAll(".gift-values button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".gift-values button").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    showToast(`Kartë dhurate ${button.textContent} u zgjodh`);
  });
});

document.querySelector(".preview-play").addEventListener("click", () => {
  showToast("Preview i produktit po hapet");
});

const bundleOptions = document.querySelectorAll(".bundle-options input");
const bundleTotal = document.querySelector(".bundle-total > strong");

function updateBundleTotal() {
  let total = 0;
  let count = 0;
  bundleOptions.forEach((option) => {
    if (option.checked) {
      total += Number(option.value);
      count += 1;
    }
  });
  bundleTotal.textContent = `€${count > 1 ? Math.round(total * 0.9) : total}`;
}

bundleOptions.forEach((option) => option.addEventListener("change", updateBundleTotal));
document.querySelector(".bundle-create").addEventListener("click", () => {
  const names = [...bundleOptions].filter((option) => option.checked).map((option) => option.dataset.name);
  showToast(names.length ? `Paketa u krijua me ${names.length} produkte` : "Zgjidhni të paktën një produkt");
});

document.querySelectorAll(".ai-tabs button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".ai-tabs button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
  });
});

document.querySelector(".ai-generate").addEventListener("click", () => {
  const prompt = document.querySelector(".ai-prompt").value.trim();
  const activeTab = document.querySelector(".ai-tabs button.active").dataset.ai;
  const labels = { document: "Dokumenti", presentation: "Prezantimi", social: "Postimi social", excel: "Tabela Excel" };
  document.querySelector(".ai-output").textContent = prompt
    ? `${labels[activeTab]} i gatshëm: “${prompt}” — struktura, titulli dhe elementët kryesorë u krijuan si draft.`
    : "Shkruani një përshkrim për të gjeneruar draftin.";
});

document.querySelectorAll(".quiz-options button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".quiz-result").textContent = `Rekomandimi juaj: ${button.dataset.quiz}`;
  });
});

document.querySelector(".license-generate").addEventListener("click", (event) => {
  const license = `DSA-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 6).toUpper()}`;
  event.currentTarget.closest(".license-box").querySelector("input").value = license;
  showToast("Licenca u gjenerua");
});

document.querySelector(".product-question").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = event.currentTarget.querySelector("input");
  showToast(input.value.trim() ? "Pyetja u dërgua për përgjigje" : "Shkruani pyetjen tuaj");
  if (input.value.trim()) input.value = "";
});

document.querySelector(".invoice-button").addEventListener("click", () => {
  showToast("Fatura PDF po përgatitet");
});

document.querySelectorAll("[data-bulk]").forEach((button) => {
  button.addEventListener("click", () => {
    const control = button.closest(".bulk-control");
    const value = control.querySelector("strong");
    let count = Number(value.textContent);
    count += button.dataset.bulk === "+" ? 1 : -1;
    count = Math.max(1, count);
    value.textContent = String(count);
    document.querySelector(".bulk-total b").textContent = `€${count * 19}`;
  });
});

let remainingFlashSeconds = (8 * 60 * 60) + (42 * 60) + 16;
window.setInterval(() => {
  remainingFlashSeconds = Math.max(0, remainingFlashSeconds - 1);
  const hours = Math.floor(remainingFlashSeconds / 3600);
  const minutes = Math.floor((remainingFlashSeconds % 3600) / 60);
  const seconds = remainingFlashSeconds % 60;
  document.querySelector("#flash-hours").textContent = String(hours).padStart(2, "0");
  document.querySelector("#flash-minutes").textContent = String(minutes).padStart(2, "0");
  document.querySelector("#flash-seconds").textContent = String(seconds).padStart(2, "0");
}, 1000);

document.querySelectorAll(".campaign-list button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".campaign-list button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
  });
});

document.querySelector(".campaign-create").addEventListener("click", () => {
  showToast("Procesi i krijimit të kampanjës u hap");
});

const requestModal = document.querySelector(".request-modal");
document.querySelector(".request-product-open").addEventListener("click", () => {
  requestModal.classList.add("open");
  requestModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
});
document.querySelector(".request-close").addEventListener("click", () => {
  requestModal.classList.remove("open");
  requestModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
});
document.querySelector(".request-form").addEventListener("submit", (event) => {
  event.preventDefault();
  requestModal.classList.remove("open");
  requestModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
  event.currentTarget.reset();
  showToast("Kërkesa për produkt u dërgua");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeSearch();
    closeCart();
  }
});

const cookieConsent = document.querySelector(".cookie-consent");
if (cookieConsent && !localStorage.getItem("digistore-cookie-choice")) {
  cookieConsent.classList.add("open");
  cookieConsent.setAttribute("aria-hidden", "false");
}
document.querySelector(".cookie-accept")?.addEventListener("click", () => {
  localStorage.setItem("digistore-cookie-choice", "accepted");
  cookieConsent.classList.remove("open");
  cookieConsent.setAttribute("aria-hidden", "true");
});
document.querySelector(".cookie-reject")?.addEventListener("click", () => {
  localStorage.setItem("digistore-cookie-choice", "essential");
  cookieConsent.classList.remove("open");
  cookieConsent.setAttribute("aria-hidden", "true");
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
