// DealBeacon: renders the deal finder, its search and filters, the deal
// detail pages and the sitewide-sale strip. All data comes from deals.js,
// the site's own files — nothing is fetched from another origin.

import { DEALS, SITEWIDE, CHECKED_ON } from "./deals.js";

const VERDICTS = {
  "new-low": { label: "New low", hint: "Lowest price seen for this item" },
  strong: { label: "Strong price", hint: "A genuinely good cut" },
  routine: { label: "Routine sale", hint: "A real discount, but nothing special" },
  watch: { label: "Watch the was-price", hint: "The was-price needs a second look" },
};

const grid = document.getElementById("deal-grid");
const bestGrid = document.getElementById("best-grid");
const resultsLine = document.getElementById("results-line");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search");
const storeFilter = document.getElementById("store-filter");
const discountFilter = document.getElementById("discount-filter");
const sortOrder = document.getElementById("sort-order");
const homeView = document.getElementById("home-view");
const detailView = document.getElementById("detail-view");
const bestPicksSection = document.querySelector(".best-picks");

export function money(amount) {
  return "$" + amount.toFixed(2).replace(/\.00$/, "");
}

export function discountPercent(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function saving(deal) {
  return deal.usual - deal.sale;
}

function verdictChip(deal) {
  const verdict = VERDICTS[deal.verdict];
  return `<span class="verdict verdict-${deal.verdict}" title="${verdict.hint}">${verdict.label}</span>`;
}

function dealCard(deal) {
  const percent = discountPercent(deal);
  return `<article class="deal-card" data-id="${deal.id}">
    <div class="card-top">
      <span class="store-badge">${deal.store}</span>
      <span class="category">${deal.category}</span>
    </div>
    <h3><a href="#/deal/${deal.id}">${deal.name}</a></h3>
    <p class="prices"><span class="sale">${money(deal.sale)}</span> <s class="usual">${money(deal.usual)}</s> <span class="off">−${percent}%</span></p>
    <p class="saving">You save ${money(saving(deal))}</p>
    <p class="verdict-row">${verdictChip(deal)}</p>
    <p class="note">${deal.note}</p>
    <p class="checked">Checked ${deal.checked} · Source: ${deal.source}</p>
    <a class="shop-link" href="${deal.link}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
  </article>`;
}

const state = { query: "", category: "All", store: "All", minDiscount: 0, sort: "discount" };

export function filteredDeals() {
  const query = state.query.trim().toLowerCase();
  const list = DEALS.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountPercent(deal) < state.minDiscount) return false;
    if (query) {
      const haystack = `${deal.name} ${deal.store} ${deal.category} ${deal.source}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
  const byDiscount = (a, b) => discountPercent(b) - discountPercent(a) || saving(b) - saving(a);
  const bySaving = (a, b) => saving(b) - saving(a) || discountPercent(b) - discountPercent(a);
  const byPriceAsc = (a, b) => a.sale - b.sale;
  const byPriceDesc = (a, b) => b.sale - a.sale;
  if (state.sort === "saving") list.sort(bySaving);
  else if (state.sort === "price-asc") list.sort(byPriceAsc);
  else if (state.sort === "price-desc") list.sort(byPriceDesc);
  else list.sort(byDiscount);
  return list;
}

export function renderGrid() {
  const list = filteredDeals();
  grid.innerHTML = list.map(dealCard).join("");
  emptyState.hidden = list.length !== 0;
  // When a search or filter is on, the filtered list is what the shopper
  // came for, so the fixed Best picks move out of the way.
  const filtering =
    state.query.trim() !== "" || state.category !== "All" || state.store !== "All" || state.minDiscount > 0;
  bestPicksSection.hidden = filtering;
  const activeFilters = [];
  if (state.query) activeFilters.push(`matching “${state.query}”`);
  if (state.category !== "All") activeFilters.push(state.category);
  if (state.store !== "All") activeFilters.push(`at ${state.store}`);
  if (state.minDiscount > 0) activeFilters.push(`${state.minDiscount}% off or more`);
  resultsLine.textContent =
    list.length === DEALS.length
      ? `Showing all ${DEALS.length} deals, sorted by ${sortLabel()}.`
      : `Showing ${list.length} of ${DEALS.length} deals${activeFilters.length ? " — " + activeFilters.join(", ") : ""}.`;
}

function sortLabel() {
  if (state.sort === "saving") return "biggest saving";
  if (state.sort === "price-asc") return "lowest price first";
  if (state.sort === "price-desc") return "highest price first";
  return "biggest discount";
}

export function renderBestPicks() {
  const picks = [...DEALS]
    .filter((deal) => deal.verdict === "new-low" || discountPercent(deal) >= 50)
    .sort((a, b) => discountPercent(b) - discountPercent(a))
    .slice(0, 6);
  bestGrid.innerHTML = picks.map(dealCard).join("");
}

function renderSitewide() {
  const sitewideGrid = document.getElementById("sitewide-grid");
  sitewideGrid.innerHTML = SITEWIDE.map(
    (sale) => `<article class="sitewide-card">
      <h3>${sale.store}</h3>
      <p class="offer">${sale.offer}</p>
      <p class="code">Code: <strong>${sale.code}</strong></p>
      <p class="checked">Source: ${sale.source} · Checked ${CHECKED_ON}</p>
      <a class="shop-link" href="${sale.link}" target="_blank" rel="noopener">Shop ${sale.store} ↗</a>
    </article>`
  ).join("");
}

export function showDeal(id) {
  const deal = DEALS.find((item) => item.id === id);
  if (!deal) {
    homeView.hidden = false;
    detailView.hidden = true;
    return;
  }
  const percent = discountPercent(deal);
  const verdict = VERDICTS[deal.verdict];
  detailView.innerHTML = `<p class="back"><a href="#/">← Back to all deals</a></p>
    <article class="deal-detail">
      <div class="card-top">
        <span class="store-badge">${deal.store}</span>
        <span class="category">${deal.category}</span>
      </div>
      <h2>${deal.name}</h2>
      <p class="prices big"><span class="sale">${money(deal.sale)}</span> <s class="usual">${money(deal.usual)}</s> <span class="off">−${percent}%</span></p>
      <p class="saving">You save ${money(saving(deal))} (${percent}% off the usual price)</p>
      <p class="verdict-row">${verdictChip(deal)} <span class="verdict-hint">${verdict.hint}.</span></p>
      <p class="note">${deal.note}</p>
      <p class="checked">Price checked ${deal.checked} · Source: ${deal.source}</p>
      <a class="shop-link big-link" href="${deal.link}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
    </article>`;
  homeView.hidden = true;
  detailView.hidden = false;
  window.scrollTo(0, 0);
}

function route() {
  const hash = window.location.hash;
  if (hash.startsWith("#/deal/")) {
    showDeal(hash.slice("#/deal/".length));
  } else {
    homeView.hidden = false;
    detailView.hidden = true;
  }
}

function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const query = params.get("q");
  const category = params.get("cat");
  const store = params.get("store");
  const min = params.get("min");
  const sort = params.get("sort");
  if (query) {
    state.query = query;
    searchInput.value = query;
  }
  if (category && ["Tech", "Home", "Toys"].includes(category)) {
    state.category = category;
    document.querySelectorAll("#category-chips .chip").forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.category === category);
    });
  }
  if (store && ["Amazon", "Best Buy", "Target", "Walmart"].includes(store)) {
    state.store = store;
    storeFilter.value = store;
  }
  if (min && ["25", "40", "50"].includes(min)) {
    state.minDiscount = Number(min);
    discountFilter.value = min;
  }
  if (sort && ["discount", "saving", "price-asc", "price-desc"].includes(sort)) {
    state.sort = sort;
    sortOrder.value = sort;
  }
}

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  renderGrid();
});
storeFilter.addEventListener("change", () => {
  state.store = storeFilter.value;
  renderGrid();
});
discountFilter.addEventListener("change", () => {
  state.minDiscount = Number(discountFilter.value);
  renderGrid();
});
sortOrder.addEventListener("change", () => {
  state.sort = sortOrder.value;
  renderGrid();
});
document.querySelectorAll("#category-chips .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    state.category = chip.dataset.category;
    document.querySelectorAll("#category-chips .chip").forEach((other) => {
      other.classList.toggle("is-active", other === chip);
    });
    renderGrid();
  });
});
window.addEventListener("hashchange", route);

document.getElementById("deal-count").textContent = `${DEALS.length} deals`;
document.getElementById("store-count").textContent = `${new Set(DEALS.map((deal) => deal.store)).size} stores`;
readUrlParams();
renderBestPicks();
renderGrid();
renderSitewide();
route();


