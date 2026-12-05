import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
const env = Object.fromEntries(
  ["SEO_ENV", "SEO_SITE_URL", "SEO_DOMAIN_CONFIRMED"].map((k) => [
    k,
    process.env[k],
  ]),
);
const transpile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
const moduleUrl = (code) =>
  "data:text/javascript;base64," + Buffer.from(code).toString("base64");
const configUrl = moduleUrl(
  transpile(
    fs
      .readFileSync("src/lib/seo-config.ts", "utf8")
      .replace("import.meta.env", JSON.stringify(env)),
  ),
);
const config = await import(configUrl);
const seo = await import(
  moduleUrl(
    transpile(
      fs
        .readFileSync("src/lib/seo.ts", "utf8")
        .replace('"./seo-config"', JSON.stringify(configUrl)),
    ),
  )
);
const { seoRoutes } = await import(
  moduleUrl(transpile(fs.readFileSync("src/lib/seo-routes.ts", "utf8")))
);
const origin = config.seoEnvironment.siteUrl;
const production = config.seoEnvironment.indexable;
const htmlFor = (route) =>
  fs.readFileSync(
    path.join(
      "dist",
      route === "/" ? "index.html" : route.slice(1) + "/index.html",
    ),
    "utf8",
  );
const tags = (html, tag) =>
  [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, "g"))].map((m) =>
    Object.fromEntries(
      [...m[0].matchAll(/([\w:-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]]),
    ),
  );
const meta = (h, key) =>
  tags(h, "meta").filter((a) => a.name === key || a.property === key);
const graph = (h) =>
  JSON.parse(
    [
      ...h.matchAll(
        /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
      ),
    ][0][1],
  );

test("staging is safe by default; unverified/preview production is rejected", () => {
  assert.equal(config.resolveSeoEnvironment({}).indexable, false);
  assert.throws(() => config.resolveSeoEnvironment({ SEO_ENV: "production" }));
  assert.throws(() =>
    config.resolveSeoEnvironment({
      SEO_ENV: "production",
      SEO_SITE_URL: "https://usterka-lp.web.app",
      SEO_DOMAIN_CONFIRMED: "true",
    }),
  );
  assert.deepEqual(config.resolveSeoEnvironment({}), {
    siteUrl: "https://www.usterka.net", indexable: false,
  });
  assert.equal(
    config.resolveSeoEnvironment({
      SEO_ENV: "production",
      SEO_SITE_URL: "https://www.usterka.net",
      SEO_DOMAIN_CONFIRMED: "true",
    }).indexable,
    true,
  );
});
test("JSON-LD cannot escape its script element", () => {
  const unsafe = { text: '</script><script>alert("x")</script>&\u2028\u2029' };
  const serialized = seo.serializeJsonLd(unsafe);
  assert(!serialized.includes("<"));
  assert(!serialized.includes("&"));
  assert.deepEqual(JSON.parse(serialized), unsafe);
});
test("all public pages have unique metadata and a single consistent server-rendered graph", () => {
  const titles = new Set(),
    descriptions = new Set(),
    canonicals = new Set();
  for (const { path: route } of seoRoutes) {
    const h = htmlFor(route);
    const title = [...h.matchAll(/<title>(.*?)<\/title>/g)];
    assert.equal(title.length, 1, route);
    assert(!titles.has(title[0][1]), route);
    titles.add(title[0][1]);
    const desc = meta(h, "description");
    assert.equal(desc.length, 1);
    assert(desc[0].content.length > 30);
    assert(!descriptions.has(desc[0].content));
    descriptions.add(desc[0].content);
    const canonical = tags(h, "link").filter((a) => a.rel === "canonical");
    assert.equal(canonical.length, 1);
    assert.equal(canonical[0].href, origin + route);
    assert(!canonicals.has(canonical[0].href));
    canonicals.add(canonical[0].href);
    assert.equal(
      meta(h, "robots")[0].content,
      production
        ? "index, follow, max-image-preview:large"
        : "noindex, nofollow",
    );
    assert.equal(tags(h, "html")[0].lang, "pl");
    assert.equal((h.match(/<h1\b/g) || []).length, 1);
    assert.equal(meta(h, "keywords").length, 0);
    assert.equal((h.match(/type="application\/ld\+json"/g) || []).length, 1);
    const g = graph(h);
    assert.equal(g["@context"], "https://schema.org");
    const nodes = g["@graph"];
    const ids = nodes.map((n) => n["@id"]);
    assert.equal(new Set(ids).size, ids.length);
    const org = nodes.find((n) => n["@type"] === "Organization");
    assert.equal(org.name, "Software Partner sp. z o.o.");
    assert.equal(org["@id"], origin + "/#organization");
    const software = nodes.find((n) => n["@type"] === "SoftwareApplication");
    assert.equal(software.provider["@id"], org["@id"]);
    assert.equal(software["@id"], origin + "/#software");
    assert.equal(
      nodes.find((n) => n["@type"] === "WebSite").publisher["@id"],
      org["@id"],
    );
    assert(nodes.find((n) => n["@id"] === origin + route + "#webpage"));
    assert(!/"(?:aggregateRating|review|offers)":/.test(JSON.stringify(g)));
    const image = meta(h, "og:image")[0].content;
    assert(image.startsWith(origin + "/"));
    assert(fs.existsSync(path.join("public", new URL(image).pathname)));
    assert(!h.includes('"@context":"http://schema.org"'));
  }
});
test("homepage sharing metadata and image match the real generated card", async () => {
  const h = htmlFor("/");
  assert.equal(meta(h, "og:title")[0].content, config.homeSeo.ogTitle);
  assert.equal(meta(h, "og:image")[0].content, origin + "/og/usterka-home.jpg");
  assert.equal(meta(h, "og:image:width")[0].content, "1200");
  assert.equal(meta(h, "og:image:height")[0].content, "630");
  assert.equal(
    meta(h, "twitter:title")[0].content,
    config.homeSeo.twitterTitle,
  );
  assert.equal(meta(h, "twitter:card")[0].content, "summary_large_image");
  const { default: sharp } = await import("sharp");
  const image = await sharp("public/og/usterka-home.jpg").metadata();
  assert.equal(image.width, 1200);
  assert.equal(image.height, 630);
});
test("sitemap includes exactly indexable content; legacy and 404 remain noindex", () => {
  const sitemap = fs.readFileSync("dist/sitemap.xml", "utf8");
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(
    urls,
    production ? seoRoutes.map((r) => origin + r.path) : [],
  );
  const robots = fs.readFileSync("dist/robots.txt", "utf8");
  assert.equal(robots.includes("Sitemap:"), production);
  assert(!fs.existsSync("dist/engineering-support/index.html"));
  assert(
    meta(
      fs.readFileSync("dist/404.html", "utf8"),
      "robots",
    )[0].content.includes("noindex"),
  );
  assert(
    !fs.readFileSync("dist/llms.txt", "utf8").includes("SP Professionals"),
  );
});
test("Firebase staging headers and redirects preserve indexing and HTTP semantics", () => {
  const staging = JSON.parse(
    fs.readFileSync("firebase.staging.json", "utf8"),
  ).hosting;
  assert(
    staging.headers.some(
      (rule) =>
        rule.source === "**" &&
        rule.headers.some(
          (h) => h.key === "X-Robots-Tag" && h.value.includes("noindex"),
        ),
    ),
  );
  const prod = JSON.parse(fs.readFileSync("firebase.json", "utf8")).hosting;
  assert(
    !prod.headers.some((rule) =>
      rule.headers.some(
        (h) => h.key === "X-Robots-Tag" && h.value.includes("noindex"),
      ),
    ),
  );
  for (const h of [prod, staging]) {
    assert.equal(h.cleanUrls, true);
    assert.equal(h.trailingSlash, false);
    assert(
      h.redirects.some(
        (r) =>
          r.source === "/contact" &&
          r.destination === "/kontakt" &&
          r.type === 301,
      ),
    );
  }
});


test("hosting configs share explicit aliases and do not resurrect retired articles", () => {
  const prod = JSON.parse(fs.readFileSync("firebase.json", "utf8")).hosting;
  const staging = JSON.parse(fs.readFileSync("firebase.staging.json", "utf8")).hosting;
  assert.deepEqual(staging.redirects, prod.redirects);
  for (const rule of prod.redirects) {
    if (rule.source.startsWith("/post/")) {
      assert.equal(rule.type, 301);
      assert(!/[*{}:]/.test(rule.source), "legacy redirects must use explicit paths");
      assert(!rule.destination.startsWith("/post/"));
      assert(!prod.redirects.some((next) => next.source === rule.destination), "avoid redirect chains");
      assert(fs.existsSync(path.join("dist", rule.destination.slice(1), "index.html")), "redirect target must exist");
      const alias = fs.readFileSync(path.join("dist", rule.source.slice(1), "index.html"), "utf8");
      assert(alias.includes('name="robots" content="noindex"'));
      assert(alias.includes(`content="0;url=${rule.destination}"`));
    }
    assert(!rule.source.startsWith("/case-studies/"));
    assert(!rule.source.includes("dispatch-route-planner"));
    assert(!rule.source.includes("centralizing-maintenance"));
  }
  for (const route of ["/wdrozenia/dispatch-route-planner-platform"]) {
    assert(!fs.existsSync(path.join("dist", route.slice(1), "index.html")));
  }
});


test("published service articles and downloads survive production builds", () => {
  // Independent of blogPosts/seoRoutes: removing both entries must still fail.
  const published = ["protokol-serwisowy-wzor", "dokumentacja-serwisowa", "historia-napraw-urzadzenia", "najczestsze-bledy-w-protokolach-serwisowych"];
  const listing = fs.readFileSync("dist/blog/index.html", "utf8");
  const sitemap = fs.readFileSync("dist/sitemap.xml", "utf8");
  for (const slug of published) {
    const route = `/blog/${slug}`;
    assert(fs.existsSync(`dist${route}/index.html`), `Previously published article missing: ${route}`);
    assert(listing.includes(route), `Article absent from blog listing: ${route}`);
    assert(sitemap.includes(`${route}</loc>`), `Article absent from sitemap: ${route}`);
  }
  for (const file of ["protokol-serwisowy-wzor.pdf", "protokol-serwisowy-wzor.docx", "protokol-serwisowy-przyklad.docx"]) {
    assert(fs.statSync(`dist/downloads/${file}`).size > 1000, `Missing/empty download: ${file}`);
  }
});
