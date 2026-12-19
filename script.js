/* =========================================================
   North Star Bakery - Interactive Menu, Validation & Storage
   Organized with modular functions, two arrays (bakeryMenu,
   savedFavorites), and two objects (storageKeys, validationRules).
   ========================================================= */

const bakeryMenu = [
  {
    id: "country-sourdough",
    name: "North Star Country Sourdough",
    category: "breads",
    categoryLabel: "Artisan Breads",
    priceRange: "$8 to $10",
    description: "24-hour cold-fermented sourdough boule with a crisp caramelized crust and open crumb.",
    tag: "Signature Bake"
  },
  {
    id: "seeded-rye",
    name: "Toasted Seeded Rye",
    category: "breads",
    categoryLabel: "Artisan Breads",
    priceRange: "$9 to $11",
    description: "Earthy whole-grain rye rolled in toasted sunflower, pumpkin, and flax seeds.",
    tag: "Whole Grain"
  },
  {
    id: "rosemary-focaccia",
    name: "Rosemary Sea Salt Focaccia",
    category: "breads",
    categoryLabel: "Artisan Breads",
    priceRange: "$7 to $9",
    description: "Olive-oil rich hearth slab topped with fresh garden rosemary and flaky sea salt.",
    tag: "Vegan Friendly"
  },
  {
    id: "butter-croissant",
    name: "Cultured Butter Croissant",
    category: "pastries",
    categoryLabel: "Morning Pastries",
    priceRange: "$4 to $5",
    description: "Hand-laminated over three days using local cultured butter for golden, flaky layers.",
    tag: "Morning Favorite"
  },
  {
    id: "cardamom-bun",
    name: "Cinnamon Cardamom Morning Bun",
    category: "pastries",
    categoryLabel: "Morning Pastries",
    priceRange: "$4.50 to $5.50",
    description: "Croissant dough swirled with brown sugar, fresh orange zest, and ground cardamom.",
    tag: "Baked Before 7 AM"
  },
  {
    id: "chocolate-cookie",
    name: "Brown-Butter Chocolate Chunk Cookie",
    category: "pastries",
    categoryLabel: "Morning Pastries",
    priceRange: "$3.50 to $4.50",
    description: "Crisp caramelized edges and soft center packed with dark chocolate chunks.",
    tag: "Staff Pick"
  },
  {
    id: "honey-vanilla-cake",
    name: "Honey Vanilla Layer Cake",
    category: "cakes",
    categoryLabel: "Cakes & Tarts",
    priceRange: "$42 to $68",
    description: "Three tender sponge layers finished with local wildflower honey buttercream (serves 8 to 16).",
    tag: "48-Hr Notice"
  },
  {
    id: "espresso-torte",
    name: "Dark Chocolate Espresso Torte",
    category: "cakes",
    categoryLabel: "Cakes & Tarts",
    priceRange: "$45 to $72",
    description: "Rich single-origin chocolate cake layered with silky espresso ganache.",
    tag: "48-Hr Notice"
  },
  {
    id: "fruit-galette",
    name: "Seasonal Fruit Galette",
    category: "cakes",
    categoryLabel: "Cakes & Tarts",
    priceRange: "$24 to $30",
    description: "Rustic free-form pastry filled with seasonal orchard apples or berries in an all-butter crust.",
    tag: "Weekend Special"
  }
];

const storageKeys = {
  favorites: "northStarFavorites",
  lastCategory: "northStarLastCategory"
};

const validationRules = {
  nameMinLength: 2,
  detailsMinLength: 10,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phonePattern: /^[0-9]{3}-[0-9]{3}-[0-9]{4}$/,
  messages: {
    name: "Please enter your full name (at least 2 characters).",
    emailRequired: "Please enter your email address so we can confirm your pickup.",
    emailFormat: "Please enter a valid email address (for example, jordan@example.com).",
    phoneFormat: "Please use the 555-123-4567 format or leave the phone field blank.",
    requestType: "Please select a request type from the dropdown.",
    pickupDateRequired: "Please choose a preferred pickup date.",
    pickupDatePast: "Pickup date cannot be in the past. Please choose today or a future date.",
    itemDetails: "Please describe your items and quantities (at least 10 characters)."
  }
};

let savedFavorites = [];
let activeCategory = "all";

function loadStoredState() {
  try {
    const rawFavs = localStorage.getItem(storageKeys.favorites);
    if (rawFavs) {
      const parsed = JSON.parse(rawFavs);
      if (Array.isArray(parsed)) savedFavorites = parsed;
    }
    const storedCategory = localStorage.getItem(storageKeys.lastCategory);
    if (storedCategory) activeCategory = storedCategory;
  } catch (err) {
    savedFavorites = [];
    activeCategory = "all";
  }
}

function saveFavoritesToStorage() {
  localStorage.setItem(storageKeys.favorites, JSON.stringify(savedFavorites));
}

function saveCategoryToStorage(category) {
  localStorage.setItem(storageKeys.lastCategory, category);
}

function renderProductGrid(category) {
  const grid = document.getElementById("product-grid");
  const countEl = document.getElementById("filter-count");
  if (!grid) return;

  const filteredItems =
    category === "all"
      ? bakeryMenu
      : bakeryMenu.filter((item) => item.category === category);

  if (countEl) {
    const label = category === "all" ? "all categories" : (filteredItems[0] ? filteredItems[0].categoryLabel : category);
    countEl.textContent = "Showing " + filteredItems.length + " item" + (filteredItems.length === 1 ? "" : "s") + " in " + label + ".";
  }

  grid.innerHTML = "";
  filteredItems.forEach((item) => {
    const isSaved = savedFavorites.includes(item.id);
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML =
      '<div>' +
      '<span class="product-tag">' + item.tag + '</span>' +
      '<div class="product-card-header"><h3>' + item.name + '</h3><span class="product-price">' + item.priceRange + '</span></div>' +
      '<p>' + item.description + '</p>' +
      '</div>' +
      '<button type="button" class="fav-btn ' + (isSaved ? 'is-saved' : '') + '" data-id="' + item.id + '" aria-pressed="' + isSaved + '">' +
      (isSaved ? 'Saved to List ✓' : 'Save to Pre-Order List') +
      '</button>';
    grid.appendChild(card);
  });
}

function renderFavoritesPanel(restoredOnLoad) {
  const listEl = document.getElementById("favorites-list");
  const countEl = document.getElementById("fav-count");
  const emptyEl = document.getElementById("favorites-empty");
  const statusEl = document.getElementById("storage-status");
  if (!listEl || !countEl || !emptyEl) return;

  const savedItems = bakeryMenu.filter((item) => savedFavorites.includes(item.id));
  countEl.textContent = String(savedItems.length);
  listEl.innerHTML = "";

  if (savedItems.length === 0) {
    emptyEl.hidden = false;
  } else {
    emptyEl.hidden = true;
    savedItems.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML =
        '<span><strong>' + item.name + '</strong> (' + item.priceRange + ')</span>' +
        '<button type="button" class="remove-fav-btn" data-remove-id="' + item.id + '" aria-label="Remove ' + item.name + ' from list">Remove</button>';
      listEl.appendChild(li);
    });
  }

  if (statusEl && restoredOnLoad && savedItems.length > 0) {
    statusEl.hidden = false;
    statusEl.textContent = "Restored " + savedItems.length + " saved item" + (savedItems.length === 1 ? "" : "s") + " from localStorage.";
  }
}

function toggleFavorite(itemId) {
  const index = savedFavorites.indexOf(itemId);
  if (index === -1) {
    savedFavorites.push(itemId);
  } else {
    savedFavorites.splice(index, 1);
  }
  saveFavoritesToStorage();
  renderProductGrid(activeCategory);
  renderFavoritesPanel(false);
}

function setupProductsPage() {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach((btn) => {
    const isCurrent = btn.dataset.category === activeCategory;
    btn.classList.toggle("active", isCurrent);
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category || "all";
      saveCategoryToStorage(activeCategory);
      filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
      renderProductGrid(activeCategory);
    });
  });

  grid.addEventListener("click", (event) => {
    const btn = event.target.closest(".fav-btn");
    if (!btn) return;
    toggleFavorite(btn.dataset.id);
  });

  const favList = document.getElementById("favorites-list");
  if (favList) {
    favList.addEventListener("click", (event) => {
      const btn = event.target.closest(".remove-fav-btn");
      if (!btn) return;
      toggleFavorite(btn.dataset.removeId);
    });
  }

  const clearBtn = document.getElementById("clear-favorites-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      savedFavorites = [];
      saveFavoritesToStorage();
      const statusEl = document.getElementById("storage-status");
      if (statusEl) statusEl.hidden = true;
      renderProductGrid(activeCategory);
      renderFavoritesPanel(false);
    });
  }

  renderProductGrid(activeCategory);
  renderFavoritesPanel(true);
}

function setFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById("error-" + fieldId);
  if (field) {
    field.setAttribute("aria-invalid", message ? "true" : "false");
  }
  if (errorEl) {
    errorEl.textContent = message || "";
  }
}

function prefillContactFormFromStorage() {
  const itemDetails = document.getElementById("item-details");
  const requestType = document.getElementById("request-type");
  const banner = document.getElementById("prefill-banner");
  if (!itemDetails || savedFavorites.length === 0) return;

  const savedItems = bakeryMenu.filter((item) => savedFavorites.includes(item.id));
  if (savedItems.length === 0) return;

  if (!itemDetails.value.trim()) {
    const summaryLines = savedItems.map((item) => "- 1x " + item.name + " (" + item.priceRange + ")");
    itemDetails.value = "Pre-order items from my saved list:\n" + summaryLines.join("\n");
  }
  if (requestType && !requestType.value) {
    requestType.value = "pre-order";
  }
  if (banner) {
    banner.hidden = false;
    banner.textContent = "Loaded " + savedItems.length + " saved item" + (savedItems.length === 1 ? "" : "s") + " from your browser's localStorage into Item Details below.";
  }
}

function validateContactForm(event) {
  event.preventDefault();

  const nameVal = document.getElementById("customer-name").value.trim();
  const emailVal = document.getElementById("customer-email").value.trim();
  const phoneVal = document.getElementById("customer-phone").value.trim();
  const typeVal = document.getElementById("request-type").value;
  const dateVal = document.getElementById("pickup-date").value;
  const detailsVal = document.getElementById("item-details").value.trim();
  const statusEl = document.getElementById("form-status");

  let isValid = true;
  let firstInvalidId = null;

  function fail(id, msg) {
    setFieldError(id, msg);
    if (!firstInvalidId) firstInvalidId = id;
    isValid = false;
  }

  if (nameVal.length < validationRules.nameMinLength) {
    fail("customer-name", validationRules.messages.name);
  } else {
    setFieldError("customer-name", "");
  }

  if (!emailVal) {
    fail("customer-email", validationRules.messages.emailRequired);
  } else if (!validationRules.emailPattern.test(emailVal)) {
    fail("customer-email", validationRules.messages.emailFormat);
  } else {
    setFieldError("customer-email", "");
  }

  if (phoneVal && !validationRules.phonePattern.test(phoneVal)) {
    fail("customer-phone", validationRules.messages.phoneFormat);
  } else {
    setFieldError("customer-phone", "");
  }

  if (!typeVal) {
    fail("request-type", validationRules.messages.requestType);
  } else {
    setFieldError("request-type", "");
  }

  const todayIso = new Date().toISOString().split("T")[0];
  if (!dateVal) {
    fail("pickup-date", validationRules.messages.pickupDateRequired);
  } else if (dateVal < todayIso) {
    fail("pickup-date", validationRules.messages.pickupDatePast);
  } else {
    setFieldError("pickup-date", "");
  }

  if (detailsVal.length < validationRules.detailsMinLength) {
    fail("item-details", validationRules.messages.itemDetails);
  } else {
    setFieldError("item-details", "");
  }

  if (!isValid) {
    statusEl.className = "form-status is-error";
    statusEl.textContent = "Please fix the highlighted fields below before submitting your request.";
    if (firstInvalidId) {
      const target = document.getElementById(firstInvalidId);
      if (target) target.focus();
    }
    return;
  }

  statusEl.className = "form-status is-success";
  statusEl.textContent = "Thank you, " + nameVal + "! Your " + typeVal.replace("-", " ") + " request for pickup on " + dateVal + " has been validated and recorded. We will confirm by email at " + emailVal + ".";
}

function setupContactPage() {
  const form = document.getElementById("preorder-form");
  if (!form) return;

  prefillContactFormFromStorage();
  form.addEventListener("submit", validateContactForm);

  ["customer-name", "customer-email", "customer-phone", "request-type", "pickup-date", "item-details"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => setFieldError(id, ""));
    }
  });
}

function initSite() {
  loadStoredState();
  setupProductsPage();
  setupContactPage();
}

document.addEventListener("DOMContentLoaded", initSite);
