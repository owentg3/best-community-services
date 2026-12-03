// Best Community Services — hash router + pages.
// Packages 0-3: shell, shared layout, Home, Services, listing, detail, requests,
// About, Donation, Volunteer, Login, Sign Up. Demo data only; no network calls.

import {
  categories,
  featuredSlugs,
  findCategory,
  findItem,
  money,
  dateLabel,
  ratingLabel,
} from "./data.js";
import { nav, footer, catCard, listingCard, esc } from "./components.js";

const main = document.getElementById("main");
const navEl = document.getElementById("site-nav");
const footEl = document.getElementById("site-footer");
const toastEl = document.getElementById("toast");

let currentUser = null;
let currentRequests = [];

function getUser() {
  return currentUser;
}

function setUser(user) {
  currentUser = user || null;
}

function getRequests() {
  return currentRequests;
}

function setRequests(list) {
  currentRequests = Array.isArray(list) ? list : [];
}

document.querySelector(".skip-link")?.addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});

function uid() {
  return globalThis.crypto && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now()) + Math.random().toString(16).slice(2);
}

let toastTimer;
function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
}

function pathParts() {
  return location.hash
    .replace(/^#\/?/, "")
    .split("/")
    .filter(Boolean)
    .map(decodeURIComponent);
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function crumb(html) {
  return `<p class="small">${html}</p>`;
}

// ---------- Shared-layout pages ----------

function pageHome() {
  const featured = featuredSlugs.map(findCategory).filter(Boolean);
  return `<div class="wrap main">
    <section class="hero">
      <div>
        <h1 class="hero__title">Welcome to Best Community Service!</h1>
        <p class="lede">Browse community services and submit a request. This is a demonstration prototype using fake data.</p>
        <a class="btn" href="#/services">Explore services</a>
      </div>
      <div class="hero__media">
        <img class="hero__logo" src="Logo/Best%20Community%20Service%20logo.jpg" alt="Best Community Service logo" width="774" height="626" />
      </div>
    </section>
    <h2 class="section-title">Suggested Services:</h2>
    <div class="grid">${featured.map(catCard).join("")}</div>
  </div>`;
}

function pageServices() {
  return `<div class="wrap main">
    <h1 class="page-title">Our Services</h1>
    <p class="lede">Choose a category to see available options. All listings use demo data.</p>
    <div class="grid">${categories.map(catCard).join("")}</div>
  </div>`;
}

// ---------- Main journey: listing -> detail -> requests ----------

function pageListing(category) {
  const hasCapacity = category.items.some(
    (item) => typeof item.capacity === "number"
  );
  const capacityField = hasCapacity
    ? `<div class="field"><label for="cap">Capacity</label>
        <select id="cap">
          <option value="">Any</option>
          <option value="25">25+</option>
          <option value="50">50+</option>
          <option value="100">100+</option>
        </select>
      </div>`
    : "";

  return `<div class="wrap main">
    ${crumb(`<a href="#/services">Services</a> / ${esc(category.name)}`)}
    <h1 class="page-title">${esc(category.name)}</h1>
    <p class="lede">${esc(category.desc)}</p>
    <form class="filters" id="filters" role="search" aria-label="Filter ${esc(category.name)}">
      <div class="field field--wide">
        <label for="q">Search</label>
        <input id="q" type="search" placeholder="Search ${esc(category.name)}" autocomplete="off" />
      </div>
      ${capacityField}
      <div class="field">
        <label for="price">Price</label>
        <select id="price">
          <option value="">Any</option>
          <option value="free">Free</option>
          <option value="50">Under $50</option>
          <option value="100">Under $100</option>
          <option value="200">Under $200</option>
        </select>
      </div>
      <div class="field">
        <label for="sort">Sort by</label>
        <select id="sort">
          <option value="rated">Top rated</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          ${hasCapacity ? '<option value="cap-desc">Capacity: high to low</option>' : ""}
          <option value="name">Name A-Z</option>
        </select>
      </div>
      <button class="btn btn--line" type="button" id="reset">Reset</button>
    </form>
    <p class="result-count" id="count" aria-live="polite"></p>
    <div class="list-stack" id="list"></div>
  </div>`;
}

function filterItems(category, filters) {
  const query = filters.q.trim().toLowerCase();
  const output = category.items.filter((item) => {
    const haystack = `${item.name} ${item.desc} ${item.location}`.toLowerCase();
    if (query && !haystack.includes(query)) return false;
    if (
      filters.cap &&
      !(typeof item.capacity === "number" && item.capacity >= Number(filters.cap))
    ) {
      return false;
    }
    if (filters.price) {
      if (filters.price === "free" && item.price !== 0) return false;
      if (filters.price !== "free" && !(item.price <= Number(filters.price))) {
        return false;
      }
    }
    return true;
  });

  switch (filters.sort) {
    case "price-asc":
      output.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      output.sort((a, b) => b.price - a.price);
      break;
    case "cap-desc":
      output.sort((a, b) => (b.capacity || 0) - (a.capacity || 0));
      break;
    case "name":
      output.sort((a, b) => a.name.localeCompare(b.name));
      break;
    default:
      output.sort((a, b) => b.rating - a.rating);
  }
  return output;
}

function wireListing(category) {
  const form = document.getElementById("filters");
  const listEl = document.getElementById("list");
  const countEl = document.getElementById("count");
  if (!form || !listEl || !countEl) return;

  const read = () => ({
    q: document.getElementById("q")?.value || "",
    cap: document.getElementById("cap")?.value || "",
    price: document.getElementById("price")?.value || "",
    sort: document.getElementById("sort")?.value || "rated",
  });

  const reset = () => {
    const q = document.getElementById("q");
    if (q) q.value = "";
    const cap = document.getElementById("cap");
    if (cap) cap.value = "";
    const price = document.getElementById("price");
    if (price) price.value = "";
    const sort = document.getElementById("sort");
    if (sort) sort.value = "rated";
    update();
  };

  const update = () => {
    const items = filterItems(category, read());
    countEl.textContent = `Showing ${items.length} of ${category.items.length} services.`;
    if (!items.length) {
      listEl.innerHTML = `<div class="empty">
        <h2>No services found</h2>
        <p>Try a different search or reset the filters.</p>
        <button class="btn btn--line" type="button" id="empty-reset">Reset filters</button>
      </div>`;
      document.getElementById("empty-reset")?.addEventListener("click", reset);
      return;
    }
    listEl.innerHTML = items.map((item) => listingCard(category, item)).join("");
  };

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", (event) => event.preventDefault());
  document.getElementById("reset")?.addEventListener("click", reset);
  update();
}

function pageDetail(category, item) {
  const capacity =
    typeof item.capacity === "number"
      ? `<p class="meta"><span class="meta__label">Capacity:</span> ${item.capacity} ${esc(
          item.capacityUnit || "people"
        )}</p>`
      : "";
  const priceUnit = item.unit ? " " + esc(item.unit) : "";
  const addons =
    category.slug === "event-spaces"
      ? `<button class="btn btn--green" type="button" data-addon="catering">+ Catering</button>
         <button class="btn btn--green" type="button" data-addon="equipment">+ Equipment</button>`
      : "";

  return `<div class="wrap main">
    ${crumb(
      `<a href="#/services">Services</a> / <a href="#/services/${category.slug}">${esc(
        category.name
      )}</a> / ${esc(item.name)}`
    )}
    <h1 class="page-title">${esc(item.name)}</h1>
    <p class="rating">${ratingLabel(item.rating)} <span class="badge">Mocked</span></p>
    <div class="detail">
      <div>
        <p class="detail__price">Price: ${money(item.price)}${priceUnit}</p>
        <p class="meta"><span class="meta__label">Location:</span> ${esc(item.location)}</p>
        ${capacity}
        <div class="detail__actions">
          <button class="btn" type="button" id="add">${
            category.slug === "event-spaces" ? "Request Space" : "Add to Request"
          }</button>
          ${addons}
        </div>
        <div class="field" style="max-width: 260px">
          <label for="when">When?</label>
          <input id="when" type="date" value="${todayISO()}" />
        </div>
        <p class="status" id="detail-status" aria-live="polite"></p>
      </div>
      <div>
        <div class="detail__media"><img src="${category.image}" alt="" width="800" height="500" /></div>
        <div class="detail__block">
          <h2>Description</h2>
          <p>${esc(item.desc)}</p>
        </div>
        <div class="detail__block">
          <h2>Included amenities</h2>
          <ul>${item.amenities.map((amenity) => `<li>${esc(amenity)}</li>`).join("")}</ul>
        </div>
        <div class="detail__block">
          <h2>Reviews <span class="badge">Demo</span></h2>
          <p class="muted">Simulated reviews for this prototype.</p>
          <ul>
            <li>${esc(item.name)} was easy to book and well run. (demo)</li>
            <li>Friendly staff and clear instructions. (demo)</li>
          </ul>
        </div>
      </div>
    </div>
  </div>`;
}

function wireDetail(category, item) {
  const dateEl = document.getElementById("when");
  const statusEl = document.getElementById("detail-status");

  const addRequest = (payload) => {
    const list = getRequests();
    list.push(payload);
    setRequests(list);
  };

  document.getElementById("add")?.addEventListener("click", () => {
    addRequest({
      uid: uid(),
      catSlug: category.slug,
      itemId: item.id,
      name: item.name,
      price: item.price,
      date: dateEl?.value || todayISO(),
      note: item.desc,
    });
    showToast(`Added ${item.name} to My Requests`);
    location.hash = "#/requests";
  });

  document.querySelectorAll("[data-addon]").forEach((button) => {
    button.addEventListener("click", () => {
      const addonCategory = findCategory(button.getAttribute("data-addon"));
      const addonItem = addonCategory?.items[0];
      if (!addonCategory || !addonItem) return;
      addRequest({
        uid: uid(),
        catSlug: addonCategory.slug,
        itemId: addonItem.id,
        name: addonItem.name,
        price: addonItem.price,
        date: dateEl?.value || todayISO(),
        note: `${addonItem.desc} (add-on)`,
      });
      if (statusEl) {
        statusEl.textContent = `${addonCategory.name} add-on added to My Requests.`;
      }
      showToast(`${addonCategory.name} added`);
    });
  });
}

function pageRequests() {
  const list = getRequests();
  if (!list.length) {
    return `<div class="wrap main">
      <h1 class="page-title">My Requests</h1>
      <div class="empty">
        <h2>You have no requests yet</h2>
        <p>Browse a service and add it to your request summary.</p>
        <a class="btn" href="#/services">Browse services</a>
      </div>
    </div>`;
  }

  const total = list.reduce((sum, request) => sum + Number(request.price || 0), 0);

  return `<div class="wrap main">
    <h1 class="page-title">Summary of Requests</h1>
    <p class="notice">This prototype does not take payment or create a real booking. Demo data only.</p>
    <p class="total">Total cost: ${money(total)}</p>
    <p class="status" id="req-status" aria-live="polite"></p>
    <div class="summary">
      ${list
        .map(
          (request, index) => `<div class="summary__row">
        <div>
          <h2 class="summary__name">Request #${index + 1}: ${esc(request.name)}</h2>
          <p class="summary__desc">${esc(request.note || "")}</p>
          <p class="summary__when">When? ${dateLabel(request.date)}</p>
        </div>
        <p class="summary__price">${money(request.price)}</p>
        <button class="summary__remove" type="button" data-remove="${esc(
          request.uid
        )}" aria-label="Remove ${esc(request.name)}">
          <img src="assets/remove.svg" alt="" width="18" height="17" />
        </button>
      </div>`
        )
        .join("")}
    </div>
    <div class="summary__actions">
      <a class="btn btn--red" href="#/services">Back</a>
      <button class="btn btn--green" type="button" id="confirm">Confirm Request</button>
    </div>
  </div>`;
}

function wireRequests() {
  document.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-remove");
      setRequests(getRequests().filter((request) => request.uid !== id));
      showToast("Request removed");
      render();
    });
  });

  document.getElementById("confirm")?.addEventListener("click", () => {
    const statusEl = document.getElementById("req-status");
    if (statusEl) {
      statusEl.textContent =
        "Request confirmed. No payment is taken and no real booking is made in this prototype.";
    }
    const confirm = document.getElementById("confirm");
    if (confirm) confirm.disabled = true;
    showToast("Request confirmed (demo)");
  });
}

// ---------- Content + forms: About, Donate, Volunteer, Login, Sign Up ----------

function pageAbout() {
  return `<div class="wrap main">
    <h1 class="page-title">About Us</h1>
    <p class="lede">Best Community Service is a fictional nonprofit used to demonstrate this prototype.</p>
    <section class="detail__block">
      <h2>Our mission</h2>
      <p>Help neighbours access practical community services — space, equipment, meals, classes, home help, and rides — without barriers.</p>
    </section>
    <section class="detail__block">
      <h2>How we are funded</h2>
      <p>Grants, local partners, and simulated donations. All figures and names in this prototype are demo data.</p>
    </section>
    <section class="detail__block">
      <h2>Our staff</h2>
      <p>Program coordinators, volunteer leads, and community partners support each service. (demo)</p>
    </section>
    <section class="detail__block">
      <h2>Services we offer</h2>
      <ul>${categories
        .map((category) => `<li><strong>${esc(category.name)}</strong> — ${esc(category.desc)}</li>`)
        .join("")}</ul>
    </section>
  </div>`;
}

function pageDonate() {
  return `<div class="wrap main">
    <h1 class="page-title">Donate</h1>
    <p class="notice">Simulated donation only — no real payment is taken and no card details are collected.</p>
    <form class="form-card" id="donation-form" novalidate>
      <fieldset class="amounts">
        <legend class="small muted">Choose an amount</legend>
        <label class="radio"><input type="radio" name="amount" value="10" /> $10</label>
        <label class="radio"><input type="radio" name="amount" value="25" /> $25</label>
        <label class="radio"><input type="radio" name="amount" value="50" /> $50</label>
        <label class="radio"><input type="radio" name="amount" value="100" /> $100</label>
        <label class="radio"><input type="radio" name="amount" value="custom" /> Custom</label>
      </fieldset>
      <div class="field">
        <label for="custom-amount">Custom amount (USD)</label>
        <input id="custom-amount" type="number" min="1" step="1" inputmode="decimal" />
        <p class="error" id="amount-error" aria-live="polite"></p>
      </div>
      <div class="field">
        <label for="donor-name">Name (optional)</label>
        <input id="donor-name" autocomplete="name" />
      </div>
      <button class="btn btn--green" type="submit">Donate (demo)</button>
      <p class="status" id="donation-status" aria-live="polite"></p>
    </form>
  </div>`;
}

function wireDonate() {
  const form = document.getElementById("donation-form");
  if (!form) return;
  const custom = document.getElementById("custom-amount");
  const errorEl = document.getElementById("amount-error");
  const statusEl = document.getElementById("donation-status");

  custom?.addEventListener("input", () => {
    if (!custom.value) return;
    const customRadio = form.querySelector('input[name="amount"][value="custom"]');
    if (customRadio) customRadio.checked = true;
  });

  form.querySelectorAll('input[name="amount"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.checked && radio.value !== "custom" && custom) custom.value = "";
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (errorEl) errorEl.textContent = "";
    if (statusEl) {
      statusEl.textContent = "";
      statusEl.classList.remove("status--error");
    }
    const selected = form.querySelector('input[name="amount"]:checked');
    const amount =
      selected?.value === "custom"
        ? Number(custom?.value || 0)
        : Number(selected?.value || 0);
    if (!amount || amount <= 0 || Number.isNaN(amount)) {
      if (errorEl) {
        errorEl.textContent = "Choose an amount or enter a custom amount greater than $0.";
      }
      return;
    }
    const donor = document.getElementById("donor-name");
    const name = donor?.value.trim();
    if (statusEl) {
      statusEl.textContent = `Thank you${name ? ", " + name : ""}. Your simulated donation of $${amount.toFixed(
        2
      )} was processed for this demo. No payment was taken.`;
    }
    form.reset();
  });
}

function pageVolunteer() {
  const options = categories
    .map((category) => `<option value="${category.slug}">${esc(category.name)}</option>`)
    .join("");
  return `<div class="wrap main">
    <h1 class="page-title">Volunteer Sign Up</h1>
    <p class="notice">Mocked sign-up — no real volunteer record is created.</p>
    <form class="form-card" id="volunteer-form" novalidate>
      <div class="field">
        <label for="v-name">Full name</label>
        <input id="v-name" autocomplete="name" />
        <p class="error" id="v-name-error" aria-live="polite"></p>
      </div>
      <div class="field">
        <label for="v-email">Email</label>
        <input id="v-email" type="email" autocomplete="email" />
        <p class="error" id="v-email-error" aria-live="polite"></p>
      </div>
      <div class="field">
        <label for="v-phone">Phone (optional)</label>
        <input id="v-phone" type="tel" autocomplete="tel" />
      </div>
      <div class="field">
        <label for="v-interest">Service interest</label>
        <select id="v-interest">
          <option value="">Choose a service</option>
          ${options}
        </select>
        <p class="error" id="v-interest-error" aria-live="polite"></p>
      </div>
      <div class="field">
        <label for="v-availability">Availability</label>
        <select id="v-availability">
          <option value="">Choose availability</option>
          <option>Weekdays</option>
          <option>Weekends</option>
          <option>Evenings</option>
          <option>Flexible</option>
        </select>
        <p class="error" id="v-availability-error" aria-live="polite"></p>
      </div>
      <button class="btn btn--green" type="submit">Sign up to volunteer</button>
    </form>
  </div>`;
}

function wireVolunteer() {
  const form = document.getElementById("volunteer-form");
  if (!form) return;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const setError = (id, message) => {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  };
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("v-name");
    const email = document.getElementById("v-email");
    const interest = document.getElementById("v-interest");
    const availability = document.getElementById("v-availability");
    setError("v-name-error", "");
    setError("v-email-error", "");
    setError("v-interest-error", "");
    setError("v-availability-error", "");
    let ok = true;
    if (!name?.value.trim()) {
      setError("v-name-error", "Enter your full name.");
      ok = false;
    }
    if (!email?.value.trim()) {
      setError("v-email-error", "Enter your email.");
      ok = false;
    } else if (!emailPattern.test(email.value.trim())) {
      setError("v-email-error", "Enter a valid email address.");
      ok = false;
    }
    if (!interest?.value) {
      setError("v-interest-error", "Choose a service.");
      ok = false;
    }
    if (!availability?.value) {
      setError("v-availability-error", "Choose your availability.");
      ok = false;
    }
    if (!ok) return;
    location.hash = "#/volunteer/thank-you";
  });
}

function pageVolunteerThanks() {
  return `<div class="wrap main">
    <h1 class="page-title">Thank you for volunteering!</h1>
    <div class="empty">
      <h2>Your demo sign-up was received</h2>
      <p>This prototype does not save real volunteer details.</p>
      <a class="btn" href="#/">Return home</a>
    </div>
  </div>`;
}

function pageLogin() {
  return `<div class="wrap main">
    <h1 class="page-title">Login</h1>
    <p class="notice">Mocked login — no real account or password is checked against a server. Demo only.</p>
    <form class="form-card" id="login-form" novalidate>
      <div class="field">
        <label for="login-username">Username</label>
        <input id="login-username" autocomplete="username" />
        <p class="error" id="login-username-error" aria-live="polite"></p>
      </div>
      <div class="field">
        <label for="login-password">Password</label>
        <input id="login-password" type="password" autocomplete="current-password" />
        <p class="error" id="login-password-error" aria-live="polite"></p>
      </div>
      <button class="btn" type="submit">Login</button>
      <p class="status" id="login-status" aria-live="polite"></p>
      <p class="small muted">Demo credentials: <strong>demo</strong> / <strong>community</strong> (not a real account).</p>
    </form>
  </div>`;
}

function wireLogin() {
  const form = document.getElementById("login-form");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = document.getElementById("login-username");
    const password = document.getElementById("login-password");
    const userError = document.getElementById("login-username-error");
    const passError = document.getElementById("login-password-error");
    const statusEl = document.getElementById("login-status");
    if (userError) userError.textContent = "";
    if (passError) passError.textContent = "";
    if (statusEl) statusEl.classList.remove("status--error");
    let ok = true;
    if (!username?.value.trim()) {
      if (userError) userError.textContent = "Enter your username.";
      ok = false;
    }
    if (!password?.value) {
      if (passError) passError.textContent = "Enter your password.";
      ok = false;
    }
    if (!ok) return;
    if (username.value.trim() !== "demo" || password.value !== "community") {
      if (statusEl) {
        statusEl.textContent = "Demo credentials do not match. Use demo / community.";
        statusEl.classList.add("status--error");
      }
      return;
    }
    setUser({ username: "demo" });
    showToast("Logged in (demo)");
    location.hash = "#/";
  });
}

function pageSignup() {
  return `<div class="wrap main">
    <h1 class="page-title">Sign Up</h1>
    <p class="notice">Mocked registration — nothing is sent to a server and nothing is saved after you close the tab.</p>
    <form class="form-card" id="signup-form" novalidate>
      <div class="field">
        <label for="su-username">Username</label>
        <input id="su-username" autocomplete="username" />
        <p class="error" id="su-username-error" aria-live="polite"></p>
      </div>
      <div class="field">
        <label for="su-phone">Phone</label>
        <input id="su-phone" type="tel" autocomplete="tel" />
        <p class="error" id="su-phone-error" aria-live="polite"></p>
      </div>
      <div class="field">
        <label for="su-password">Password</label>
        <input id="su-password" type="password" autocomplete="new-password" />
        <p class="error" id="su-password-error" aria-live="polite"></p>
      </div>
      <div class="field">
        <label for="su-confirm">Confirm password</label>
        <input id="su-confirm" type="password" autocomplete="new-password" />
        <p class="error" id="su-confirm-error" aria-live="polite"></p>
      </div>
      <button class="btn btn--green" type="submit">Create demo account</button>
    </form>
  </div>`;
}

function wireSignup() {
  const form = document.getElementById("signup-form");
  if (!form) return;
  const phonePattern = /^(?=.*\d)[0-9+()\-\s]{7,}$/;
  const setError = (id, message) => {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  };
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = document.getElementById("su-username");
    const phone = document.getElementById("su-phone");
    const password = document.getElementById("su-password");
    const confirm = document.getElementById("su-confirm");
    setError("su-username-error", "");
    setError("su-phone-error", "");
    setError("su-password-error", "");
    setError("su-confirm-error", "");
    let ok = true;
    if (!username?.value.trim() || username.value.trim().length < 3) {
      setError("su-username-error", "Use at least 3 characters.");
      ok = false;
    }
    if (!phone?.value.trim()) {
      setError("su-phone-error", "Enter your phone number.");
      ok = false;
    } else if (!phonePattern.test(phone.value.trim())) {
      setError("su-phone-error", "Use digits, spaces, +, ( or ) only.");
      ok = false;
    }
    if (!password?.value || password.value.length < 6) {
      setError("su-password-error", "Use at least 6 characters.");
      ok = false;
    }
    if (confirm?.value !== password?.value) {
      setError("su-confirm-error", "Passwords do not match.");
      ok = false;
    }
    if (!ok) return;
    setUser({ username: username.value.trim() });
    showToast("Demo account created");
    location.hash = "#/";
  });
}

function pageNotFound() {
  return `<div class="wrap main">
    <h1 class="page-title">Page not found</h1>
    <div class="empty">
      <h2>That page does not exist</h2>
      <p>The link may be out of date.</p>
      <a class="btn" href="#/">Go home</a>
    </div>
  </div>`;
}

// ---------- Router ----------

let hasRenderedOnce = false;

function render() {
  const parts = pathParts();
  let html = "";
  let active = "";
  let title = "Best Community Services";
  let after = null;

  if (!parts.length) {
    active = "home";
    html = pageHome();
  } else if (parts[0] === "services") {
    active = "services";
    if (!parts[1]) {
      title = "Our Services";
      html = pageServices();
    } else {
      const category = findCategory(parts[1]);
      if (!category) {
        active = "";
        title = "Not found";
        html = pageNotFound();
      } else if (!parts[2]) {
        title = category.name;
        html = pageListing(category);
        after = () => wireListing(category);
      } else {
        const item = findItem(category.slug, parts[2]);
        if (!item) {
          active = "";
          title = "Not found";
          html = pageNotFound();
        } else {
          title = item.name;
          html = pageDetail(category, item);
          after = () => wireDetail(category, item);
        }
      }
    }
  } else if (parts[0] === "requests") {
    active = "requests";
    title = "My Requests";
    html = pageRequests();
    after = wireRequests;
  } else if (parts[0] === "about") {
    active = "about";
    title = "About Us";
    html = pageAbout();
  } else if (parts[0] === "donate") {
    active = "donate";
    title = "Donate";
    html = pageDonate();
    after = wireDonate;
  } else if (parts[0] === "volunteer") {
    active = "volunteer";
    if (parts[1] === "thank-you") {
      title = "Thank you";
      html = pageVolunteerThanks();
    } else {
      title = "Volunteer Sign Up";
      html = pageVolunteer();
      after = wireVolunteer;
    }
  } else if (parts[0] === "login") {
    active = "login";
    title = "Login";
    html = pageLogin();
    after = wireLogin;
  } else if (parts[0] === "signup") {
    active = "signup";
    title = "Sign Up";
    html = pageSignup();
    after = wireSignup;
  } else {
    html = pageNotFound();
  }

  const user = getUser();
  navEl.innerHTML = nav(active, user);
  document.getElementById("logout")?.addEventListener("click", () => {
    setUser(null);
    showToast("Logged out (demo)");
    render();
  });
  footEl.innerHTML = footer();
  document.title = `${title} — Best Community Services`;
  main.innerHTML = html;
  if (hasRenderedOnce) main.focus({ preventScroll: true });
  hasRenderedOnce = true;
  if (after) after();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
