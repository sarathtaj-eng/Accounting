// Central BizNexa contact details. Update these values only when contact details change.
const BIZNEXA_CONTACT = Object.freeze({
  whatsapp: "+971552781061",
  whatsappDisplay: "+971 55 278 1061",
  email: "Hellow@biznexa.live"
});

// Apply centralized contact details to all pages.
document.querySelectorAll("[data-contact-email]").forEach(el => {
  el.href = `mailto:${BIZNEXA_CONTACT.email}`;
  el.textContent = BIZNEXA_CONTACT.email;
});
document.querySelectorAll("[data-contact-whatsapp]").forEach(el => {
  const message = el.dataset.whatsappMessage;
  el.href = `https://wa.me/${BIZNEXA_CONTACT.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
  if (el.textContent.trim().match(/^\\+?[\\d\\s()-]+$/)) el.textContent = BIZNEXA_CONTACT.whatsappDisplay;
  el.target = "_blank";
  el.rel = "noopener";
});

const API_BASE = "https://accounting-backend.sarathtaj.workers.dev"; // Change to your deployed HTTPS API URL before launch.

document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

const menuButton = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
if (menuButton && mainNav) {
  menuButton.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.textContent = open ? "×" : "☰";
  });
}

function setResult(el, message, type = "success") {
  if (!el) return;
  el.textContent = message;
  el.className = `form-result ${type}`;
}

async function postJson(path, payload) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(payload)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || "Unable to submit your request. Please try again.");
  return data;
}

const quoteForm = document.getElementById("quote-form");
if (quoteForm) {
  const params = new URLSearchParams(location.search);
  const packageParam = params.get("package");
  if (packageParam) {
    const message = quoteForm.querySelector('[name="message"]');
    if (message) message.value = `I am interested in the ${packageParam} package. Please contact me to discuss the scope.`;
  }
  quoteForm.addEventListener("submit", async event => {
    event.preventDefault();
    const button = quoteForm.querySelector('button[type="submit"]');
    const result = document.getElementById("quote-result");
    const data = Object.fromEntries(new FormData(quoteForm).entries());
    data.consent = quoteForm.querySelector('[name="consent"]').checked;
    if (data.website) return;
    button.disabled = true; button.textContent = "Submitting…";
    try {
      const saved = await postJson("/api/quotes", data);
      setResult(result, `Thank you. Your enquiry has been received. Reference: ${saved.reference}. We will contact you using the details provided.`);
      quoteForm.reset();
    } catch (err) {
      setResult(result, `${err.message} You can also email ${BIZNEXA_CONTACT.email}.`, "error");
    } finally {
      button.disabled = false; button.textContent = "Submit enquiry ↗";
    }
  });
}

const assessmentForm = document.getElementById("assessment-form");
if (assessmentForm) {
  assessmentForm.addEventListener("submit", async event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(assessmentForm).entries());
    if (data.website) return;
    const answers = Object.entries(data).filter(([key]) => /^q[1-8]$/.test(key));
    if (answers.length !== 8 || answers.some(([, value]) => value === "")) return;
    const score = answers.reduce((sum, [, value]) => sum + Number(value), 0);
    const result = document.getElementById("assessment-result");
    let band, recommendation;
    if (score >= 14) {
      band = "Strong foundations"; recommendation = "Your answers suggest that several core processes are in place. Consider reviewing reporting quality, forecasting and continuous improvement.";
    } else if (score >= 8) {
      band = "Some controls need attention"; recommendation = "There may be opportunities to improve reconciliations, inventory visibility and management reporting.";
    } else {
      band = "An opportunity to strengthen controls"; recommendation = "Your answers suggest that important accounting and financial control processes may need to be established or improved.";
    }
    setResult(result, `Your indicative score is ${score}/16 — ${band}. ${recommendation} This is an educational self-assessment, not an audit or assurance opinion.`);
    try {
      await postJson("/api/assessments", {score, band, answers: Object.fromEntries(answers), website: data.website || ""});
    } catch (err) {
      console.warn("Assessment result was calculated locally but could not be saved:", err.message);
    }
  });
}

const feeFields = ["fee-industry","fee-volume","fee-branches","fee-inventory","fee-advisory","fee-group"].map(id => document.getElementById(id));
if (feeFields.every(Boolean)) {
  const [industry, volume, branches, inventory, advisory, group] = feeFields;
  const result = document.getElementById("fee-result");
  const quoteLink = document.getElementById("fee-quote-link");
  function calculateFee() {
    const base = {shop:600, restaurant:1000, fitness:900}[industry.value] || 600;
    const branchCount = Math.max(1, Math.min(30, Number(branches.value) || 1));
    const branchBase = Number(volume.value) + Number(inventory.value) + Number(advisory.value);
    const amount = base + branchBase + Math.max(0, branchCount - 1) * (base * 0.75) + Number(group.value);
    result.textContent = `AED ${Math.round(amount).toLocaleString("en-AE")}`;
    const summary = `Indicative fee enquiry: ${industry.options[industry.selectedIndex].text}; ${branchCount} locations/entities; transaction band ${volume.options[volume.selectedIndex].text}; inventory ${inventory.options[inventory.selectedIndex].text}; advisory ${advisory.options[advisory.selectedIndex].text}; group reporting ${group.value === "1000" ? "yes" : "no"}.`;
    quoteLink.href = `contact.html?package=${encodeURIComponent("Custom fee estimate")}`;
    quoteLink.dataset.summary = summary;
  }
  feeFields.forEach(field => field.addEventListener("input", calculateFee));
  feeFields.forEach(field => field.addEventListener("change", calculateFee));
  calculateFee();
}

const contactForm = document.getElementById("contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", async event => {
    event.preventDefault();
    const result = document.getElementById("contact-result");
    const data = Object.fromEntries(new FormData(contactForm).entries());
    try {
      const saved = await postJson("/api/contacts", data);
      setResult(result, `Thank you. Your message has been received. Reference: ${saved.reference}.`);
      contactForm.reset();
    } catch (err) {
      setResult(result, err.message, "error");
    }
  });
}
