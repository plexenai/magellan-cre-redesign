import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";

const pageFiles = [
  "index.html",
  "about.html",
  "services.html",
  "gas-stations-convenience-stores.html",
  "investment-sales.html",
  "seller-representation.html",
  "sale-readiness-checklist.html",
  "buyer-representation.html",
  "landlord-representation.html",
  "tenant-representation.html",
  "business-broker.html",
  "property-management.html",
  "loan-packaging.html",
  "listings.html",
  "sale-listings.html",
  "commercial-lease-listings.html",
  "contact.html",
  "terms-conditions.html",
  "privacy-policy.html",
];

for (const file of pageFiles) {
  assert.ok(existsSync(file), `Expected page file to exist: ${file}`);
}

const pages = Object.fromEntries(pageFiles.map((file) => [file, readFileSync(file, "utf8")]));
const html = pages["index.html"];
const contactHtml = pages["contact.html"];
const resourceHtml = pages["sale-readiness-checklist.html"];
const specialtyHtml = pages["gas-stations-convenience-stores.html"];
const css = readFileSync("styles.css", "utf8");
const js = readFileSync("main.js", "utf8");
const combined = `${Object.values(pages).join("\n")}\n${css}`;
const normalizedCombined = combined.replace(/\s+/g, " ");

const requiredText = [
  "The Magellan Group",
  "J. Max Hamidi, CCIM",
  "Founder-led commercial real estate advisory",
  "Navigate the right commercial real estate <em>decision.</em>",
  "Experience matters. Principles decide how it is used.",
  "Guided Reach",
  "Circle K",
  "Tennessee, Mississippi, and Alabama",
  "Marcus &amp; Millichap",
  "Perkins Family Restaurants",
  "13 new Perkins locations",
  "Sperry Commercial Global Affiliates",
  "Loan Packaging",
  "gas stations, convenience stores, and strip centers",
  "leasing, rent collection, vacancy marketing, management, deposits",
  "Property Types &amp; Business Lines",
  "office and industrial",
  "Seller Representation",
  "Buyer Representation",
  "Landlord Representation",
  "Tenant Representation",
  "Business Broker",
  "Listings",
  "Sale Listings",
  "Commercial Lease Listings",
  "Current opportunities, viewed with <em>context.</em>",
  "Property Inventory",
  "buildout.com/plugins/1e870beae6e5127a301814258bfa58158c22d2b4/www.magellancre.com/inventory/",
  "Sale <em>Listings.</em>",
  "Lease <em>Listings.</em>",
  "https://www.crexi.com/lease/widgets/483",
  "Active sale inventory",
  "Active lease inventory",
  "Multifamily",
  "Private equity",
  "training",
  "Terms &amp; Conditions",
  "Privacy Policy",
  "https://www.linkedin.com/in/j-max-hamidi-ccim-65599624/",
  "Business Sales &amp; Ownership Transitions",
  "Exit Strategy Planning",
  "Confidential Marketing",
  "Retail &amp; Convenience Real Estate",
  "Capital Conversations",
  "Property Evaluation &amp; Financial Analysis",
  "Market Positioning &amp; Pricing Strategy",
  "Buyer Qualification &amp; Investor Targeting",
  "Ginny brings economic development experience",
  "Sprouts, The Lake District, Orange Theory Fitness",
  "Advisor agents &amp; mentees",
  "assets/j-max-hamidi.jpg",
  "assets/ginny-dunn.jpg",
  "assets/favicon.ico",
  "assets/retail-gas-corridor-2026.jpg",
  "assets/retail-strip-center-2026.jpg",
  "assets/sale-readiness-review-2026.jpg",
  "assets/tenant-site-evaluation-2026.jpg",
  "assets/premium-management-editorial.jpg",
  "assets/premium-loan-editorial.jpg",
  "assets/premium-advisory-editorial.jpg",
  "assets/hero-gas-intersection-2026.jpg",
  "assets/hero-gas-blue-hour-2026.jpg",
  "assets/hero-retail-2026.jpg",
  "assets/hero-gas-convenience-2026.jpg",
  "assets/listing-gas-station.webp",
  "assets/service-context-buyer.jpg",
  "assets/service-context-landlord.jpg",
  "assets/service-context-tenant.jpg",
  "assets/service-context-business.jpg",
  "assets/service-context-management.jpg",
  "assets/service-context-loan.jpg",
  "hero-slide",
  "Vision",
  "Fun",
  "commercial real estate advice should be candid, cooperative, and personal.",
  "How Max Works",
  "Qualified Commercial Inquiry",
  "Property type",
  "Send Max the basics.",
  "Send Inquiry",
  "Estimated value",
  "Sent securely. This form does not create a brokerage or advisory relationship.",
  "max@ccim.net",
  "Office: (866) 724-2629",
  "1914 Exeter Rd., Suite 3",
  "Germantown, Tennessee 38138",
  "Local: (901) 290-1185",
  "Fax: (855) 724-2629",
  "Cell: (901) 606-4941",
  "Mergers, Acquisitions &amp; Franchises",
  "franchise opportunity evaluation",
  "Property Types &amp; Market Data",
  "Lease &amp; Portfolio Performance",
  "Guiding Principles",
  "Personal advice. Ethical practice. Focused attention.",
  "Integrity &amp; Ethical Practice",
  "Accountability &amp; Discipline",
  "Collaboration &amp; Community",
  "Excellence &amp; Perseverance",
  "Vision, Passion &amp; Fun",
  "Talk About Mentorship",
  "Ginny Shea Dunn",
  "Business Broker",
  "Brokered by eXp Commercial",
  "eXp Commercial Network",
  "Commercial Property Sale-Readiness Checklist",
  "Get the Checklist",
  "Gas stations and convenience stores are not generic retail boxes.",
  "Property judgment informed by <em>the operating business.</em>",
  "Fuel, convenience, and retail assets viewed in their <em>full context.</em>",
];

for (const text of requiredText) {
  assert.ok(normalizedCombined.includes(text), `Expected site to include: ${text}`);
}

const requiredHomeLinks = [
  "about.html",
  "services.html",
  "investment-sales.html",
  "contact.html",
];

for (const href of requiredHomeLinks) {
  assert.ok(html.includes(`href="${href}"`), `Expected homepage to link to ${href}`);
}

assert.ok(!html.includes("<a class=\"button ghost\" href=\"tel:+18667242629\">Call (866) 724-2629</a>"), "Homepage contact section should not duplicate the phone CTA");
assert.ok(!html.includes("href=\"team.html\""), "Team should live under About, not top navigation");

const expectedPageTitles = {
  "index.html": "Magellan CRE | J. Max Hamidi, CCIM — Commercial Real Estate Advisor in Germantown, TN",
  "about.html": "About Max | J. Max Hamidi, CCIM | Magellan CRE",
  "services.html": "Services | Magellan CRE",
  "gas-stations-convenience-stores.html": "Gas Station &amp; Convenience Store Real Estate | The Magellan Group",
  "investment-sales.html": "Investment Sales | Magellan CRE",
  "seller-representation.html": "Seller Representation | Magellan CRE",
  "sale-readiness-checklist.html": "Commercial Property Sale-Readiness Checklist | The Magellan Group",
  "buyer-representation.html": "Buyer Representation | Magellan CRE",
  "landlord-representation.html": "Landlord Representation | Magellan CRE",
  "tenant-representation.html": "Tenant Representation | Magellan CRE",
  "business-broker.html": "Business Broker | Magellan CRE",
  "property-management.html": "Property Management | Magellan CRE",
  "loan-packaging.html": "Loan Packaging | Magellan CRE",
  "listings.html": "Listings | Magellan CRE",
  "sale-listings.html": "Sale Listings | Magellan CRE",
  "commercial-lease-listings.html": "Commercial Lease Listings | Magellan CRE",
  "contact.html": "Contact | Magellan CRE",
  "terms-conditions.html": "Terms & Conditions | Magellan CRE",
  "privacy-policy.html": "Privacy Policy | Magellan CRE",
};

for (const [file, title] of Object.entries(expectedPageTitles)) {
  assert.ok(pages[file].includes(`<title>${title}</title>`), `Expected ${file} title: ${title}`);
}

const homeOnlyDeepSections = [
  "Circle K brand across Tennessee, Mississippi, and Alabama",
  "Qualified Commercial Inquiry",
];

for (const text of homeOnlyDeepSections) {
  assert.ok(!pages["index.html"].includes(text), `Homepage should link to deeper content instead of carrying: ${text}`);
}

assert.ok(existsSync("assets/j-max-hamidi.jpg"), "Expected Max photo asset");
assert.ok(statSync("assets/j-max-hamidi.jpg").size > 1000, "Expected Max photo asset to be a real image");
assert.ok(existsSync("assets/ginny-dunn.jpg"), "Expected Ginny photo asset");
assert.ok(statSync("assets/ginny-dunn.jpg").size > 1000, "Expected Ginny photo asset to be a real image");
assert.ok(existsSync("assets/favicon.ico"), "Expected favicon ico asset");
assert.ok(existsSync("assets/favicon.png"), "Expected favicon png asset");
for (const asset of [
  "assets/retail-gas-corridor-2026.jpg",
  "assets/retail-strip-center-2026.jpg",
  "assets/sale-readiness-review-2026.jpg",
  "assets/tenant-site-evaluation-2026.jpg",
  "assets/gas-station-street-2026.jpg",
  "assets/gas-station-frontage-2026.jpg",
  "assets/max-gas-station-clean.jpg",
  "assets/aerial-strip-center.webp",
  "assets/hero-gas-intersection-2026.jpg",
  "assets/hero-gas-blue-hour-2026.jpg",
  "assets/hero-gas-convenience-2026.jpg",
  "assets/listing-gas-station.webp",
  "assets/listings-aerial-corridor.png",
  "assets/service-tenant-storefront.jpg",
  "assets/service-investment-exterior.jpg",
  "assets/service-seller-exterior.jpg",
  "assets/service-buyer-corridor.jpg",
  "assets/service-landlord-vacancy.jpg",
  "assets/premium-advisory-editorial.jpg",
  "assets/premium-management-editorial.jpg",
  "assets/premium-loan-editorial.jpg",
  "assets/service-context-buyer.jpg",
  "assets/service-context-landlord.jpg",
  "assets/service-context-tenant.jpg",
  "assets/service-context-business.jpg",
  "assets/service-context-management.jpg",
  "assets/service-context-loan.jpg",
  "assets/manus-brand-logo.webp",]) {
  assert.ok(existsSync(asset), `Expected visual asset: ${asset}`);
  assert.ok(statSync(asset).size > 1000, `Expected visual asset to be substantial: ${asset}`);
}

const serviceDetailLinks = [
  "investment-sales.html",
  "seller-representation.html",
  "buyer-representation.html",
  "landlord-representation.html",
  "tenant-representation.html",
  "business-broker.html",
  "property-management.html",
  "loan-packaging.html",
];

for (const link of serviceDetailLinks) {
  assert.ok(pages["services.html"].includes(`href="${link}"`), `Expected Services directory to link to ${link}`);
}

const serviceCardSources = [...pages["services.html"].matchAll(/<img class="service-card-image" src="([^"]+)"/g)].map((match) => match[1]);
assert.equal(serviceCardSources.length, 8, "Expected Services page to include 8 service card images");
assert.equal(new Set(serviceCardSources).size, 8, "Expected every Services card image to be unique");

const listingsLinks = [
  "listings.html",
  "sale-listings.html",
  "commercial-lease-listings.html",
];

for (const link of listingsLinks) {
  assert.ok(combined.includes(`href="${link}"`), `Expected site to link to ${link}`);
}

for (const [file, pageHtml] of Object.entries(pages)) {
  assert.ok(pageHtml.includes('href="assets/favicon.ico"'), `Expected ${file} to link favicon`);
  assert.ok(pageHtml.includes('href="terms-conditions.html"'), `Expected ${file} footer to link to terms`);
  assert.ok(pageHtml.includes('href="privacy-policy.html"'), `Expected ${file} footer to link to privacy`);
}

const footerPagesPattern = /<h4>Pages<\/h4>\s*<a href="index\.html">Home<\/a>\s*<a href="about\.html">About<\/a>\s*<a href="services\.html">Services<\/a>\s*<a href="listings\.html">Listings<\/a>\s*<a href="contact\.html">Contact<\/a>/;
for (const [file, pageHtml] of Object.entries(pages)) {
  assert.ok(footerPagesPattern.test(pageHtml), `Expected ${file} footer Pages to match top navigation`);
}


const requiredFormNames = [
  "name",
  "email",
  "phone",
  "role",
  "dealType",
  "location",
  "value",
  "timeline",
  "message",
];

for (const name of requiredFormNames) {
  assert.ok(contactHtml.includes(`name="${name}"`), `Expected contact form field name="${name}"`);
}

assert.ok(contactHtml.includes("data-inquiry-form"), "Expected contact page to include the live inquiry form");
assert.ok(contactHtml.includes('name="formType" value="contact"'), "Expected contact form type marker");
assert.ok(contactHtml.includes('name="privacyAcknowledged"'), "Expected contact form privacy acknowledgement");
assert.ok(resourceHtml.includes("data-resource-form"), "Expected resource page to include the checklist access form");
assert.ok(resourceHtml.includes('name="formType" value="resource"'), "Expected resource form type marker");
assert.ok(resourceHtml.includes('name="privacyAcknowledged"'), "Expected resource form privacy acknowledgement");
assert.ok(resourceHtml.includes("privacy-policy.html"), "Expected resource form to link to the privacy policy");
assert.ok(js.includes("commercial-property-sale-readiness-checklist.pdf"), "Expected resource form to open the checklist PDF");
assert.ok(js.includes('fetch("/api/contact"'), "Expected forms to use the server-side contact endpoint");
assert.ok(existsSync("api/contact.mjs"), "Expected Vercel contact function");
const contactApi = readFileSync("api/contact.mjs", "utf8");
assert.ok(contactApi.includes("RESEND_API_KEY"), "Expected contact function to use the server-side email credential");
assert.ok(contactApi.includes("CONTACT_TO_EMAIL"), "Expected contact recipient to be environment-configurable");
assert.ok(contactApi.includes("/emails/batch"), "Expected contact function to send internal and visitor emails together");
assert.ok(contactApi.includes("We received your inquiry | The Magellan Group"), "Expected branded visitor confirmation email");
assert.ok(contactApi.includes("Download the Checklist"), "Expected checklist confirmation email to include its download action");
assert.ok(pages["privacy-policy.html"].includes("Effective date:</strong> December 3, 2026"), "Expected launch-dated privacy policy");
assert.ok(pages["terms-conditions.html"].includes("Effective date:</strong> December 3, 2026"), "Expected launch-dated terms");
assert.ok(specialtyHtml.includes('src="assets/aerial-gas-station.webp"'), "Expected specialty hero to use its distinct aerial gas-station image");
assert.ok(pages["index.html"].includes('href="sale-readiness-checklist.html"'), "Expected homepage to link to the Sale-Readiness resource");
assert.ok(pages["index.html"].includes('href="gas-stations-convenience-stores.html"'), "Expected homepage to link to the retail specialty page");
assert.ok(pages["seller-representation.html"].includes('href="sale-readiness-checklist.html"'), "Expected Seller Representation to link to the checklist");
assert.ok(pages["investment-sales.html"].includes('href="sale-readiness-checklist.html"'), "Expected Investment Sales to link to the checklist");
assert.ok(existsSync("output/pdf/commercial-property-sale-readiness-checklist.pdf"), "Expected Sale-Readiness PDF");
assert.ok(statSync("output/pdf/commercial-property-sale-readiness-checklist.pdf").size > 100000, "Expected Sale-Readiness PDF to be substantial");
assert.ok(!/placeholder/i.test(html), "Visible placeholder language should be removed from HTML");
assert.ok(!/>[^<]*preview[^<]*</i.test(html), "Public page should not use visible internal preview language");
assert.ok(!/preview\/prototype/i.test(html), "Public page should not describe itself as a preview/prototype");
assert.ok(!/Not the production replacement/i.test(html), "Public footer should not use internal production disclaimer language");

assert.ok(!/background-attachment:\s*fixed/i.test(css), "No image background should use fixed scroll behavior");
assert.ok(!/route-feature-image\s*\{[^}]*position:\s*sticky/is.test(css), "No photo should use sticky scroll behavior");
assert.ok(css.includes(".split-photo.reveal"), "Split-photo image blocks should be excluded from scroll movement");

const allowedMaxPhotoPages = new Set(["index.html", "about.html"]);
for (const [file, pageHtml] of Object.entries(pages)) {
  if (pageHtml.includes('src="assets/j-max-hamidi.jpg"')) {
    assert.ok(allowedMaxPhotoPages.has(file), `Max portrait should only appear on the Home and About pages, found in ${file}`);
  }
}

const removedListingPlaceholders = [
  "Strip Center — Germantown",
  "Retail Space — Highway Frontage",
  "Convenience Store & Gas Station",
  "Multi-tenant retail strip center with strong occupancy",
  "High-visibility retail space with excellent highway frontage",
  "Established convenience store with fuel operations",
];

for (const text of removedListingPlaceholders) {
  assert.ok(!normalizedCombined.includes(text), `Removed placeholder listing should not appear: ${text}`);
}

console.log("Static site verification passed.");
