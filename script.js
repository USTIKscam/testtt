const nav = document.querySelector("#mainNav");
const menuToggle = document.querySelector(".menu-toggle");
const appointmentForm = document.querySelector("#appointmentForm");
const formError = document.querySelector("#formError");
const toast = document.querySelector("#toast");
const lastRequest = document.querySelector("#lastRequest");
const emergencyModal = document.querySelector("#emergencyModal");
const emergencyButtons = document.querySelectorAll(".js-emergency");
const modalClose = document.querySelector(".modal-close");
const storageKey = "vetline-last-request";

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");

  window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 4200);
}

function closeMobileMenu() {
  nav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));

    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    closeMobileMenu();
  });
});

document.querySelectorAll(".js-scroll-to-form").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#appointment").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
    closeMobileMenu();
  });
});

function formatRequest(data) {
  const labels = {
    ownerName: "Владелец",
    phone: "Телефон",
    messenger: "Связь",
    petType: "Питомец",
    petName: "Имя питомца",
    petAge: "Возраст",
    reason: "Причина",
    date: "Дата",
    time: "Время",
    comment: "Комментарий"
  };

  const escapeHtml = (value) => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

  const rows = Object.entries(labels)
    .filter(([key]) => data[key])
    .map(([key, label]) => `<div><dt>${label}</dt><dd>${escapeHtml(data[key])}</dd></div>`)
    .join("");

  return `<h3>Последняя заявка</h3><dl>${rows}</dl>`;
}

function renderLastRequest() {
  const saved = localStorage.getItem(storageKey);

  if (!saved) return;

  try {
    const data = JSON.parse(saved);
    lastRequest.innerHTML = formatRequest(data);
  } catch {
    localStorage.removeItem(storageKey);
  }
}

appointmentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(appointmentForm);
  const data = Object.fromEntries(formData.entries());
  const requiredFields = ["ownerName", "phone", "reason", "date"];
  const hasEmptyRequired = requiredFields.some((field) => !data[field].trim());

  if (hasEmptyRequired) {
    formError.textContent = "Заполните имя, телефон, причину обращения и дату.";
    showToast("Проверьте обязательные поля формы.");
    return;
  }

  formError.textContent = "";
  localStorage.setItem(storageKey, JSON.stringify(data));
  renderLastRequest();
  appointmentForm.reset();
  showToast("Заявка отправлена. В демо-версии данные не передаются.");
});

document.querySelectorAll(".faq-item button").forEach((button) => {
  button.addEventListener("click", () => {
    button.parentElement.classList.toggle("is-open");
  });
});

function openEmergencyModal() {
  emergencyModal.classList.add("is-open");
  emergencyModal.setAttribute("aria-hidden", "false");
}

function closeEmergencyModal() {
  emergencyModal.classList.remove("is-open");
  emergencyModal.setAttribute("aria-hidden", "true");
}

emergencyButtons.forEach((button) => {
  button.addEventListener("click", openEmergencyModal);
});

modalClose.addEventListener("click", closeEmergencyModal);

emergencyModal.addEventListener("click", (event) => {
  if (event.target === emergencyModal) {
    closeEmergencyModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeEmergencyModal();
    closeMobileMenu();
  }
});

renderLastRequest();
