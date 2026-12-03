// Shared presentational components built from the Figma styles.
// These replace the React/Tailwind reference output with vanilla markup + CSS.

import { money, ratingLabel } from "./data.js";

const escapeMap = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => escapeMap[char]);
}

const navLinks = [
  ["#/", "Home", "home"],
  ["#/services", "Services", "services"],
  ["#/about", "About", "about"],
  ["#/donate", "Donate", "donate"],
  ["#/requests", "My Requests", "requests"],
  ["#/signup", "Sign Up", "signup"],
];

export function nav(active, user) {
  const items = navLinks
    .map(
      ([href, label, key]) =>
        `<li><a class="nav__link" href="${href}"${
          active === key ? ' aria-current="page"' : ""
        }>${label}</a></li>`
    )
    .join("");

  const account = user
    ? `<li class="nav__user">Hi, ${esc(user.username)} <span class="badge">demo</span></li>
       <li><button class="nav__link nav__logout" type="button" id="logout">Logout</button></li>`
    : `<li><a class="nav__login" href="#/login"${
        active === "login" ? ' aria-current="page"' : ""
      }>Login</a></li>`;

  return `<nav class="nav" aria-label="Primary"><div class="wrap nav__inner">
    <a class="brand" href="#/">
      <img class="brand__logo" src="Logo/Best%20Community%20Service%20logo.jpg" alt="" width="37" height="30" />
      <span>Best Community Service</span>
    </a>
    <ul class="nav__links">
      ${items}
      ${account}
    </ul>
  </div></nav>`;
}

export function footer() {
  return `<footer class="footer"><div class="wrap">
    <p class="footer__demo"><strong>Demonstration prototype</strong> — all data is fake. No real bookings, payments, donations, or accounts.</p>
    <p class="small">&copy; 2026 Best Community Service (student project).</p>
  </div></footer>`;
}

export function catCard(category) {
  return `<a class="cat-card" href="#/services/${category.slug}">
    <div class="cat-card__media"><img src="${category.image}" alt="" width="800" height="500" loading="lazy" /></div>
    <div class="cat-card__head"><span class="cat-card__title">${esc(category.name)}</span></div>
    <p class="cat-card__desc">${esc(category.desc)}</p>
  </a>`;
}

export function listingCard(category, item) {
  const capacity =
    typeof item.capacity === "number"
      ? `<p class="meta"><span class="meta__label">Capacity:</span> ${item.capacity} ${esc(
          item.capacityUnit || "people"
        )}</p>`
      : "";
  const unit = item.unit ? " " + esc(item.unit) : "";

  return `<a class="listing" href="#/services/${category.slug}/${item.id}">
    <div class="listing__media"><img src="${category.image}" alt="" width="800" height="500" loading="lazy" /></div>
    <div class="listing__body">
      <h2 class="listing__name">${esc(item.name)}</h2>
      <p class="meta"><span class="meta__label">Location:</span> ${esc(item.location)}</p>
      ${capacity}
      <p class="meta"><span class="meta__label">Price:</span> ${money(item.price)}${unit}</p>
      <p class="listing__desc">${esc(item.desc)}</p>
      <p class="rating">${ratingLabel(item.rating)}</p>
    </div>
  </a>`;
}
