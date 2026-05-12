// Fetch, Render & Error Handling

document.addEventListener("DOMContentLoaded", function () {

  // Load everything with Promise.all 
  // Fetch both JSON files simultaneously.
  // Promise.all() waits for BOTH to resolve before continuing.
  // If either fails, the .catch() at the bottom handles it.

  Promise.all([
    fetchJSON("products.json"),
    fetchJSON("sections.json")
  ])
    .then(function ([products, sections]) {
      renderHeroSection(sections);
      renderProductCards(products);
      renderInfoSections(sections.infoSections);
    })
    .catch(function (error) {
      showGlobalError("Failed to load page content. Please try again later.");
      console.error("Promise.all failed:", error);
    });


  // fetchJSON 
  // Reusable async function that fetches a JSON file and
  // returns the parsed data. Throws if the response is not ok.

  async function fetchJSON(url) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("HTTP error " + response.status + " — could not load " + url);
    }
    return response.json();
  }


  // renderHeroSection 
  // Reads headerText, headerSubtext, and bannerImage from
  // sections.json and injects them into the hero section.

  function renderHeroSection(sections) {
    const hero = document.getElementById("hero");
    if (!hero) return;

    const heading = document.createElement("h1");
    heading.textContent = sections.headerText;

    const sub = document.createElement("p");
    sub.classList.add("hero-sub");
    sub.textContent = sections.headerSubtext;

    const cta = document.createElement("a");
    cta.href = "#products";
    cta.classList.add("btn-primary");
    cta.textContent = "Browse Motorcycles →";

    const bannerImg = document.createElement("img");
    bannerImg.src = sections.bannerImage;
    bannerImg.alt = "MotoVault banner";
    bannerImg.classList.add("hero-banner");

    hero.appendChild(heading);
    hero.appendChild(sub);
    hero.appendChild(cta);
    hero.appendChild(bannerImg);
  }


  // renderProductCards 
  // Loops over the products array and builds a card for each.
  // Each card links to product.html?id=N for the detail page.

  function renderProductCards(products) {
    const grid = document.getElementById("product-grid");
    if (!grid) return;

    if (products.length === 0) {
      showSectionError(grid, "No products available at the moment.");
      return;
    }

    products.forEach(function (product) {
      const card = document.createElement("div");
      card.classList.add("product-card");

      const img = document.createElement("img");
      img.src = product.imageUrl;
      img.alt = product.title;
      img.classList.add("card-img");
      img.onerror = function () {
        img.src = "https://placehold.co/600x400/1a1a2e/c792ea?text=No+Image";
      };

      const badge = document.createElement("span");
      badge.classList.add("card-badge");
      badge.textContent = product.category;

      const title = document.createElement("h3");
      title.textContent = product.title;

      const specs = document.createElement("p");
      specs.classList.add("card-specs");
      specs.textContent = product.engine + " · " + product.power;

      const price = document.createElement("p");
      price.classList.add("card-price");
      price.textContent = "$" + product.price.toLocaleString();

      const link = document.createElement("a");
      link.href = "product.html?id=" + product.id;
      link.classList.add("card-link");
      link.textContent = "View Details →";

      card.appendChild(img);
      card.appendChild(badge);
      card.appendChild(title);
      card.appendChild(specs);
      card.appendChild(price);
      card.appendChild(link);

      grid.appendChild(card);
    });
  }


  // renderInfoSections 
  // Builds the "about" info cards from sections.json
  // infoSections array and appends them to #info-grid.

  function renderInfoSections(infoSections) {
    const infoGrid = document.getElementById("info-grid");
    if (!infoGrid) return;

    infoSections.forEach(function (section) {
      const card = document.createElement("div");
      card.classList.add("info-card");

      const icon = document.createElement("span");
      icon.classList.add("info-icon");
      icon.textContent = section.icon;

      const title = document.createElement("h3");
      title.textContent = section.title;

      const content = document.createElement("p");
      content.textContent = section.content;

      card.appendChild(icon);
      card.appendChild(title);
      card.appendChild(content);

      infoGrid.appendChild(card);
    });
  }


  // showGlobalError 
  // Inserts a full-page error banner if Promise.all fails
  // (e.g. the server is not running or files are missing).

  function showGlobalError(message) {
    const main = document.querySelector("main");
    if (!main) return;

    const banner = document.createElement("div");
    banner.classList.add("error-banner");
    banner.innerHTML =
      "<strong>⚠️ Something went wrong</strong><br>" +
      message +
      "<br><small>Make sure you are running this project through Live Server or a local server (not by opening the HTML file directly).</small>";

    main.prepend(banner);
  }


  // showSectionError 
  // Inserts a smaller error message inside a specific container.

  function showSectionError(container, message) {
    const error = document.createElement("p");
    error.classList.add("section-error");
    error.textContent = "⚠️ " + message;
    container.appendChild(error);
  }

});


// product.html page — load single product by URL ?id param

// This block only runs on product.html (checks for #product-detail).

document.addEventListener("DOMContentLoaded", function () {
  const detailSection = document.getElementById("product-detail");
  if (!detailSection) return;

  // Read the id from the URL query string: product.html?id=3
  const params = new URLSearchParams(window.location.search);
  const productId = parseInt(params.get("id"));

  if (!productId) {
    detailSection.innerHTML = "<p class='section-error'>⚠️ No product ID provided in the URL.</p>";
    return;
  }

  // Fetch all products, find the one matching the id
  fetch("products.json")
    .then(function (response) {
      if (!response.ok) throw new Error("Could not load products.json");
      return response.json();
    })
    .then(function (products) {
      const product = products.find(function (p) {
        return p.id === productId;
      });

      if (!product) {
        detailSection.innerHTML = "<p class='section-error'>⚠️ Product not found.</p>";
        return;
      }

      renderProductDetail(product);
    })
    .catch(function (error) {
      detailSection.innerHTML =
        "<p class='section-error'>⚠️ Failed to load product. Make sure you are using Live Server.</p>";
      console.error(error);
    });


  // renderProductDetail 
  // Builds the full product detail view inside #product-detail.

  function renderProductDetail(product) {
    const img = document.createElement("img");
    img.src = product.imageUrl;
    img.alt = product.title;
    img.classList.add("detail-img");
    img.onerror = function () {
      img.src = "https://placehold.co/800x500/1a1a2e/c792ea?text=No+Image";
    };

    const info = document.createElement("div");
    info.classList.add("detail-info");

    const badge = document.createElement("span");
    badge.classList.add("card-badge");
    badge.textContent = product.category;

    const title = document.createElement("h1");
    title.textContent = product.title;

    const specs = document.createElement("ul");
    specs.classList.add("detail-specs");
    [
      "Engine: " + product.engine,
      "Power: " + product.power,
      "Category: " + product.category
    ].forEach(function (spec) {
      const li = document.createElement("li");
      li.textContent = spec;
      specs.appendChild(li);
    });

    const desc = document.createElement("p");
    desc.classList.add("detail-desc");
    desc.textContent = product.description;

    const price = document.createElement("p");
    price.classList.add("detail-price");
    price.textContent = "$" + product.price.toLocaleString();

    const backLink = document.createElement("a");
    backLink.href = "index.html";
    backLink.classList.add("btn-primary");
    backLink.textContent = "← Back to All Bikes";

    info.appendChild(badge);
    info.appendChild(title);
    info.appendChild(specs);
    info.appendChild(desc);
    info.appendChild(price);
    info.appendChild(backLink);

    detailSection.appendChild(img);
    detailSection.appendChild(info);
  }

});
