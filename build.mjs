import { mkdir, readFile, writeFile } from "node:fs/promises";
import { products, scenes, moreDishes } from "./content.mjs";

const output = new URL("./site/", import.meta.url);
await mkdir(output, { recursive: true });
const paths = {
  right: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  left: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
  northeast: '<path d="M5 19 18 6M6 6h12v12"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
  menu: '<path d="M3 8h18M3 16h18"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  pin: '<path d="M18.5 10c0 5-6.5 11-6.5 11S5.5 15 5.5 10a6.5 6.5 0 1 1 13 0Z"/><circle cx="12" cy="10" r="2"/>',
};
const icon = (name) =>
  `<svg class="icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
const seal = (
  await readFile(new URL("assets/pankao-seal.svg", output), "utf8")
).trim();
// The browser icon uses the same master geometry as the masthead and intro.
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88" color="#293f32"><rect width="88" height="88" rx="18" fill="#fbf4e7"/><g transform="translate(4 16)">${seal.replace(/<svg[^>]*>/, '<g fill="currentColor">').replace("</svg>", "</g>")}</g></svg>`;
await writeFile(new URL("assets/icon.svg", output), favicon + "\n");
const mark = seal.replace("<svg ", '<svg class="brand-mark" ');
const studioCredit = (
  await readFile(new URL("./o2-credit.html", import.meta.url), "utf8")
).trim();
const brand = `<span class="brand-lockup">${mark}<span class="brand-type">Pankao<span class="brand-origin">THAILAND</span></span></span>`;
const photo = (
  name,
  alt,
  sizes = "(max-width: 700px) 100vw, 55vw",
  eager = false,
  large = false,
) =>
  `<img src="assets/images/${name}.webp" srcset="assets/images/${name}-sm.webp 740w, assets/images/${name}.webp ${large ? 1600 : 1000}w" sizes="${sizes}" alt="${alt}" loading="${eager ? "eager" : "lazy"}" decoding="${eager ? "sync" : "async"}"${eager ? ' fetchpriority="high"' : ""}>`;
const n = (i) => String(i + 1).padStart(2, "0");
const page = (p) => `${p.id}.html`;
const button = (href, text, arrow = "right", cls = "") =>
  `<a class="button ${cls}" href="${href}">${text} ${icon(arrow)}</a>`;
const controls = (direction, label, attr) =>
  `<button class="circle" type="button" ${attr} aria-label="${label}">${icon(direction)}</button>`;
function header(home) {
  const base = home ? "" : "index.html";
  return `<a class="skip" href="#main">Skip to content</a><header class="mast"><div class="mast-inner">
    <a class="brand" href="${base}#home" aria-label="Pankao home">${brand}</a>
    <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="primary-nav">${icon("menu")}${icon("close")}</button>
    <nav id="primary-nav" aria-label="Main navigation">${[
      ["home", "Home"],
      ["products", "Products"],
      ["about", "About"],
      ["contact", "Contact"],
    ]
      .map(
        ([id, text]) =>
          `<a class="nav-${id}" href="${base}#${id}" data-nav="${id}"${id === (home ? "home" : "products") ? ' aria-current="location"' : ""}>${text}${id === "contact" ? icon("northeast") : ""}</a>`,
      )
      .join("")}</nav>
  </div></header>`;
}
function footer(home) {
  const base = home ? "" : "index.html";
  return `<footer><div class="outer footer-inside"><a class="brand" href="${base}#home" aria-label="Pankao home">${brand}</a><p>Saha Pankao Company Limited<br><span>Landscape, ingredients and dishes are AI illustrations.</span></p><a class="back-top" href="#home">Back to top ↑</a></div><div class="outer studio-signature">${studioCredit}</div></footer>`;
}
const head = (title, desc, extra = "") =>
  `<!doctype html><html lang="en" data-type="product"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#fbf3e4"><meta name="robots" content="noindex,nofollow"><meta name="description" content="${desc}"><meta name="page-type" content="product"><meta name="site-kind" content="other"><title>${title}</title><link rel="icon" href="assets/icon.svg" type="image/svg+xml"><link rel="preload" href="assets/fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="assets/styles.css">${extra}<script defer src="assets/site.js"></script></head>`;
function opening() {
  return `<div class="brand-intro" aria-hidden="true">${seal}</div>`;
}
const enableOpening = `<script>try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("scroll-art");const nav=performance.getEntriesByType("navigation")[0];if((!location.hash||location.hash==="#home")&&(!nav||nav.type!=="back_forward")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("with-intro")}catch{}</script>`;
function hero() {
  const s = scenes[0];
  return `<div class="hero-passage"><section class="hero" aria-label="From rice field to Thai table" aria-roledescription="carousel">
  <div class="hero-art" aria-hidden="true"><div class="hero-shot is-current"><picture><source media="(max-width: 700px) and (orientation: portrait)" srcset="assets/images/rice-fields-portrait.webp">${photo(s.image, "", "100vw", true, true)}</picture><canvas class="field-depth" aria-hidden="true"></canvas></div><div class="hero-shot"></div><div class="hero-shot"></div></div><div class="hero-shade"></div>
  <div class="outer hero-inner"><div class="hero-story"><p class="eyebrow light-rule">Thai rice noodle makers</p><h1><span data-first>${s.first}</span><br><em data-second>${s.second}</em></h1>
    <p class="hero-intro" data-intro>${s.intro}</p><a class="button ivory" data-hero-link href="${s.target}"><span>${s.cta}</span>${icon("down")}</a>
  </div><div class="hero-strip"><div class="scene-info"><span class="scene-counter"><b data-scene-num>01</b> / 03</span><span class="scene-line"></span><span data-scene-label>${s.label}</span></div>
  <div class="scene-controls" hidden>${controls("left", "Previous scene", 'data-scene-step="-1"')}${controls("right", "Next scene", 'data-scene-step="1"')}</div></div></div>
  <span class="sr-only" aria-live="polite" data-scene-live></span><script type="application/json" id="scene-data">${JSON.stringify(scenes)}</script></section></div>`;
}
function collection() {
  const cards = products
    .map(
      (product) => `
    <a class="noodle-card" href="${page(product)}" aria-label="${product.name} — details and dish pairings">
      <div class="noodle-photo">${photo(product.id, product.alt, "(max-width: 700px) 82vw, (max-width: 1600px) 54vw, 860px")}</div>
      <div class="noodle-caption">
        <div><p class="noodle-format">${product.format}</p><h3>${product.name}</h3><p class="noodle-pair">Pair with ${product.dish.toLowerCase()}.</p></div>
        <span class="noodle-action" aria-hidden="true"><span>Details &amp; pairings</span><span class="noodle-open">${icon("northeast")}</span></span>
      </div>
    </a>`,
    )
    .join("");
  return `<section id="products" class="collection section" aria-labelledby="collection-title">
    <svg class="paper-edge" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 26Q215 36 441 23T896 20T1440 4V40H0Z" fill="currentColor"/></svg>
    <div class="outer collection-heading">
      <div class="section-title"><p class="eyebrow dark-rule">The noodle collection</p><h2 id="collection-title">Today's <em>suggestion.</em></h2></div>
      <div class="noodle-controls" hidden><span class="noodle-position" aria-hidden="true">01 / ${n(products.length - 1)}</span>
        ${controls("left", "Previous noodle", 'data-noodle-step="-1" aria-controls="noodle-gallery"')}
        ${controls("right", "Next noodle", 'data-noodle-step="1" aria-controls="noodle-gallery"')}</div>
    </div>
    <div class="noodle-gallery" id="noodle-gallery" tabindex="0" role="region" aria-label="Noodle photographs and pairing guides">
      <div class="noodle-track">${cards}</div>
    </div>
    <span class="sr-only" role="status" data-noodle-status></span>
  </section>`;
}
function houseBrand() {
  return `<section id="mr-noodles" class="house-brand" aria-labelledby="house-title"><div class="outer house-inner">
    <div class="house-copy"><p class="eyebrow dark-rule">Pankao’s in-house brand</p>
      <h2 id="house-title">Mr. <em>Noodles</em></h2>
      <p>Look for the little chef on the pack. Under its own Mr. Noodles label, Pankao makes fine rice vermicelli for fragrant broths and flat rice sticks for dishes like pad Thai.</p>
      <div class="house-links"><a class="text-link" href="vermicelli.html">Rice vermicelli ${icon("right")}</a><a class="text-link" href="rice-stick.html">Rice stick ${icon("right")}</a></div>
    </div>
    <figure class="house-pack"><img src="assets/images/rice-stick.webp" srcset="assets/images/rice-stick-sm.webp 740w, assets/images/rice-stick.webp 1000w" sizes="(max-width: 700px) 75vw, 390px" width="1000" height="750" loading="lazy" decoding="async" alt="Flat, uncooked rice sticks shown close up">
      <figcaption>Rice stick illustration · <a href="https://www.pankaothai.com/mrnoodles_en.html">See the official Mr. Noodles packs</a></figcaption>
    </figure>
  </div></section>`;
}

function kitchen() {
  const dishes = [
    ...products.map((p) => ({
      p,
      dish: p.dish,
      image: p.dishImage,
      alt: p.dishAlt,
      fragment: "pairing",
    })),
    ...moreDishes.map((d) => ({
      p: products.find((p) => p.id === d.product),
      dish: d.name,
      image: d.id,
      alt: d.alt,
      fragment: d.id,
    })),
  ];
  return `<section class="kitchen section" id="kitchen"><div class="outer wheel-head"><div class="section-title"><p class="eyebrow dark-rule">Serving suggestions</p><h2>At the Thai <em>table.</em></h2></div><div class="wheel-controls" hidden><button class="circle wheel-playback" type="button" data-wheel-playback aria-controls="dish-wheel" aria-label="Pause automatic dish scrolling">${icon("pause")}${icon("play")}</button>${controls("left", "Previous dish", 'data-wheel-step="-1"')}${controls("right", "Next dish", 'data-wheel-step="1"')}</div></div>
 <div class="dish-wheel" id="dish-wheel" tabindex="0" role="region" aria-label="Thai dish gallery, scroll horizontally"><div class="wheel-track">${dishes.map(({ p, dish, image, alt, fragment }) => `<a class="dish" href="${page(p)}#${fragment}"><div class="dish-photo">${photo(image, alt, "(max-width: 660px) 84vw, 36vw")}</div><div class="dish-caption"><div><small>${p.name}</small><h3>${dish}</h3></div>${icon("northeast")}</div></a>`).join("")}</div></div><div class="outer wheel-foot"><span class="wheel-index" aria-hidden="true">01 / ${String(dishes.length).padStart(2, "0")}</span><div class="wheel-line"><span></span></div></div><span data-dish-live class="sr-only" aria-live="polite"></span></section>`;
}
function about() {
  return `<section id="about" class="about"><div class="about-photo">${photo("rice-grain", "A bamboo tray of uncooked rice in warm light", "(max-width: 700px) 100vw, 50vw", false, true)}</div><div class="about-copy"><p class="eyebrow light-rule">About Pankao</p><h2>A noodle maker<br>in <em>Nonthaburi.</em></h2><p>Saha Pankao makes dried rice noodles in Sai Noi, Thailand. Alongside its own <a class="about-brand-link" href="#mr-noodles">Mr. Noodles</a> range, the company manufactures noodles for other brands.</p><p>For a private-label project, the conversation starts with the dish you have in mind and the cut that suits it.</p><a href="#contact" class="text-link">Talk to Pankao ${icon("right")}</a></div></section>`;
}
function contact() {
  const map =
    "https://www.google.com/maps/search/?api=1&amp;query=" +
    encodeURIComponent(
      "45 หมู่ 9 ซอยวัดสโมสร ตำบลไทรใหญ่ อำเภอไทรน้อย นนทบุรี 11150",
    );
  return `<section id="contact" class="contact section"><div class="outer contact-grid"><div class="section-title"><p class="eyebrow dark-rule">Contact</p><h2>Talk <em>noodles.</em></h2><p class="contact-lead">For OEM manufacturing, product specifications and private-label enquiries, speak with our team in Sai Noi.</p></div><address><div><span>Office</span><a href="tel:+6621506697">+66 2 150 6697 ${icon("northeast")}</a></div><div><span>Mobile</span><a href="tel:+66849798034">+66 84 979 8034 ${icon("northeast")}</a></div><div><span>Email</span><a href="mailto:pk_pankao@hotmail.com">pk_pankao@hotmail.com ${icon("northeast")}</a></div><div><span>Fax</span><a href="fax:+6621506640">+66 2 150 6640</a></div><div><span>Address</span><a href="${map}">45 Moo 9, Soi Wat Samosorn, Pathum Thani–Bang Len Road, Sai Yai, Sai Noi, Nonthaburi 11150, Thailand ${icon("northeast")}</a></div></address></div></section>`;
}
const home =
  head(
    "Pankao Thailand — From field to noodle",
    "Discover Saha Pankao’s Thai rice noodles, food pairings and private-label manufacturing in Nonthaburi.",
    enableOpening,
  ) +
  `<body id="home">${opening()}${header(true)}<main id="main">${hero()}${collection()}${houseBrand()}${kitchen()}${about()}${contact()}</main>${footer(true)}</body></html>`;
await writeFile(new URL("index.html", output), home);
for (const [i, p] of products.entries()) {
  const next = products[(i + 1) % products.length];
  const other = moreDishes.find((d) => d.product === p.id);
  const extra = other
    ? `<section class="additional section" id="${other.id}"><div class="outer pairing-grid"><div class="pair-copy"><p class="eyebrow dark-rule">Another way to serve it</p><h2>${other.name}</h2><p class="dish-thai" lang="th">${other.thai}</p><h3>${other.pairing}</h3><p>${other.note}</p>${button("index.html#contact", "Discuss this noodle", "northeast", "green")}</div><div class="pair-photo">${photo(other.id, other.alt)}</div></div></section>`
    : "";
  const html =
    head(`${p.name} — Pankao Thailand`, p.description) +
    `<body id="home" class="product-page">${header(false)}<main id="main"><div class="outer detail"><a class="breadcrumb" href="index.html#products">${icon("left")} The noodle collection</a>
 <div class="detail-grid"><div class="detail-photo">${photo(p.id, p.alt, "(max-width: 700px) 100vw, 53vw", true)}</div><div class="detail-intro"><p class="eyebrow dark-rule">The noodle collection · ${n(i)} / 04</p><h1>${p.name}</h1><p class="detail-thai" lang="th">${p.thai}</p><p class="description">${p.description}</p><dl><div><dt>Format</dt><dd>${p.format}</dd></div><div><dt>In the kitchen</dt><dd>${p.use}</dd></div>${p.id === "rice-stick" || p.id === "vermicelli" ? '<div><dt>In-house brand</dt><dd><a class="detail-brand-link" href="index.html#mr-noodles">Mr. Noodles</a></dd></div>' : ""}</dl>${button("#pairing", "See the pairing", "down", "green")}</div></div></div>
 <section class="pairing section" id="pairing"><div class="outer pairing-grid"><div class="pair-copy"><p class="eyebrow dark-rule">Suggested pairing</p><h2>${p.dish}</h2><p class="dish-thai" lang="th">${p.dishThai}</p><h3>${p.pairing}</h3><p>${p.kitchen}</p>${other ? `<p><a class="another-link" href="#${other.id}">Try ${other.name.toLowerCase()} ${icon("down")}</a></p>` : `<p>${p.alternative}</p>`}${button("index.html#contact", "Discuss this noodle", "northeast", "green")}</div><div class="pair-photo">${photo(p.dishImage, p.dishAlt)}</div></div></section>${extra}<div class="outer next-product"><a href="index.html#products">All noodles</a><a href="${page(next)}">Next · ${next.name} ${icon("right")}</a></div></main>${footer(false)}</body></html>`;
  await writeFile(new URL(page(p), output), html);
}
console.log("Built the homepage and four noodle pages.");
