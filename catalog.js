document.querySelectorAll(".post-sale, .plans-and-gifts, .growth-suite, .testimonial, .review-strip, .account-tools, .comparison, .studio-suite, .shop-tools, .bundle-banner, .guarantees").forEach((section) => section.remove());

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  document.body.classList.toggle("locked", isOpen);
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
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

const searchOverlay = document.querySelector(".search-overlay");
const searchInput = searchOverlay?.querySelector("input");

function closeSearch() {
  searchOverlay?.classList.remove("open");
  searchOverlay?.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
}

document.querySelector(".search-trigger")?.addEventListener("click", () => {
  searchOverlay?.classList.add("open");
  searchOverlay?.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
  searchInput?.focus();
});
document.querySelector(".search-close")?.addEventListener("click", closeSearch);
searchOverlay?.addEventListener("click", (event) => {
  if (event.target === searchOverlay) closeSearch();
});
searchInput?.addEventListener("input", () => {
  const term = searchInput.value.toLowerCase().trim();
  document.querySelectorAll(".product-card").forEach((card) => {
    card.classList.toggle("hidden", term !== "" && !card.textContent.toLowerCase().includes(term));
  });
});
searchInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    closeSearch();
    document.querySelector("#collections")?.scrollIntoView({ behavior: "smooth" });
  }
});

document.querySelectorAll(".search-suggestions button").forEach((button) => {
  button.addEventListener("click", () => {
    if (searchInput) searchInput.value = button.textContent;
  });
});

const cookieConsent = document.querySelector(".cookie-consent");
if (cookieConsent && !localStorage.getItem("digistore-cookie-choice")) {
  cookieConsent.classList.add("open");
  cookieConsent.setAttribute("aria-hidden", "false");
}
document.querySelector(".cookie-accept")?.addEventListener("click", () => {
  localStorage.setItem("digistore-cookie-choice", "accepted");
  cookieConsent?.classList.remove("open");
  cookieConsent?.setAttribute("aria-hidden", "true");
});
document.querySelector(".cookie-reject")?.addEventListener("click", () => {
  localStorage.setItem("digistore-cookie-choice", "essential");
  cookieConsent?.classList.remove("open");
  cookieConsent?.setAttribute("aria-hidden", "true");
});

const toast = document.querySelector(".toast");
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

document.querySelector(".request-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  showToast("Kërkesa u përgatit. Konfirmimi online do të aktivizohet më vonë.");
  event.currentTarget.reset();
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
