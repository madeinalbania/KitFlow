const session = JSON.parse(localStorage.getItem("digistore-session") || "null");
if (document.body.classList.contains("customer-page") && !session) {
  window.location.href = "index.html";
}

const customerName = document.querySelector(".customer-name");
const customerEmail = document.querySelector(".customer-email");
if (customerName && session) {
  customerName.textContent = session.name;
  customerEmail.textContent = session.email;
}

const draft = JSON.parse(localStorage.getItem("digistore-last-order") || "null");
const customerOrders = document.querySelector("#customer-orders");
const customerCount = document.querySelector("#customer-order-count");
if (customerOrders) {
  if (draft) {
    customerCount.textContent = "1";
    customerOrders.innerHTML = `<div class="customer-order-row"><b>${draft.reference}</b><span>${draft.items.join(", ")} · €${draft.total}</span><span>${draft.status}</span></div>`;
  } else {
    customerOrders.innerHTML = '<div class="empty-state"><strong>Nuk ka porosi ende</strong><p>Porositë e krijuara në këtë pajisje do të shfaqen këtu.</p></div>';
  }
}

const profileForm = document.querySelector(".profile-form");
if (profileForm) {
  if (session) {
    profileForm.elements.name.value = session.name;
    profileForm.elements.email.value = session.email;
  }
  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const updated = { name: profileForm.elements.name.value, email: profileForm.elements.email.value };
    localStorage.setItem("digistore-session", JSON.stringify(updated));
    profileForm.insertAdjacentHTML("beforeend", '<p class="profile-success" role="status">Ndryshimet u ruajtën në këtë pajisje.</p>');
    if (customerName) customerName.textContent = updated.name;
    if (customerEmail) customerEmail.textContent = updated.email;
  });
}

const adminCount = document.querySelector("#admin-order-count");
if (adminCount && draft) adminCount.textContent = "1";
const adminOrders = document.querySelector(".admin-orders");
if (adminOrders && draft) {
  adminOrders.innerHTML = `<div class="customer-order-row"><b>${draft.reference}</b><span>${draft.customer.name} · €${draft.total}</span><span>${draft.status}</span></div>`;
}

const logout = document.querySelector(".dashboard-logout");
if (logout) {
  logout.addEventListener("click", () => {
    localStorage.removeItem("digistore-session");
    window.location.href = "index.html";
  });
}

const newProduct = document.querySelector(".admin-new-product");
if (newProduct) {
  newProduct.addEventListener("click", () => {
    document.querySelector("#products").scrollIntoView({ behavior: "smooth" });
  });
}
