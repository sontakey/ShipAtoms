import assert from "node:assert/strict";
import { existsSync, statSync, readFileSync } from "node:fs";

// Read production output offline so this check cannot send analytics or forms.
// Next 16 adapter builds store prerenders under KIND/<source hash>/$/<file>.
// Index the emitted files once, without recreating Next's private hash algorithm.
import { read } from "./prerenders.mjs";
function locations(path) {
  return Array.from(
    read(path + ".body").matchAll(/<loc>([^<]+)<\/loc>/g),
    ([, raw]) => {
      const url = new URL(raw);
      assert.equal(url.origin, "https://shipatoms.com");
      return url.pathname;
    },
  );
}
const lastmod = new Map();
const maps = locations("/sitemap.xml");
const urls = maps.flatMap(locations);
for (const map of maps)
  for (const [, url, date] of read(map + ".body").matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g))
    lastmod.set(new URL(url).pathname, date);
assert.equal(urls.filter(url => url === "/new/feed.xml").length, 1);
const feed = read("/new/feed.xml.body");
assert.match(feed, /<rss version="2.0"/);
assert.match(feed, /<item><title>[^<]+<\/title>/);
const paths = urls.filter(url => url !== "/new/feed.xml");
assert.ok(paths.length);
assert.equal(new Set(paths).size, paths.length, "Duplicate sitemap URL");
// Catch new static pages accidentally omitted from the sitemap and its checks.
const manifest = JSON.parse(
  readFileSync(".next/prerender-manifest.json", "utf8"),
);
const indexed = new Set(paths);
const routes = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8"));
// Dynamic account responses are intentionally noindex. Require review of any
// new page template that emits no prerenders, including server-only routes.
const templates = new Set(Object.values(manifest.routes).map((r) => r.srcRoute));
const appRoutes = JSON.parse(readFileSync(".next/app-path-routes-manifest.json", "utf8"));
for (const [key, path] of Object.entries(appRoutes)) {
  if (!key.endsWith("/page") || path.startsWith("/_")) continue;
  if (["/newsletter/confirmed", "/newsletter/unsubscribed"].includes(path)) continue;
  if (["/account", "/sign-in/[[...sign-in]]", "/sign-up/[[...sign-up]]"].includes(path)) {
    const root = "/" + path.split("/")[1];
    assert.ok((routes.headers ?? []).some(rule =>
      rule.source === root + "/:path*" &&
      rule.headers.some(h => /^x-robots-tag$/i.test(h.key) && h.value === "noindex")
    ), root + " requires noindex");
    assert.ok(!indexed.has(root), root + " stays out of the sitemap");
    continue;
  }
  // Shared snapshots may contain personal artwork. Keep the actual studio
  // indexed, and require an explicit noindex response for its dynamic copies.
  if (path === "/tools/pcb-art-studio/s/[code]") {
    assert.ok(indexed.has("/tools/pcb-art-studio"), "Studio missing from sitemap");
    assert.ok((routes.headers ?? []).some(rule =>
      rule.source === "/tools/pcb-art-studio/s/:code" &&
      rule.headers.some(h => /^x-robots-tag$/i.test(h.key) && h.value === "noindex")
    ), "Shared PCB designs require noindex");
    continue;
  }
  // Order pages hold one customer's order. They stay dynamic and noindex.
  if (path === "/pcb-art/checkout/success") {
    assert.ok((routes.headers ?? []).some(rule =>
      rule.source === "/pcb-art/checkout/:path*" &&
      rule.headers.some(h => /^x-robots-tag$/i.test(h.key) && h.value === "noindex")
    ), "Order pages require noindex");
    assert.ok(!indexed.has(path), "Order pages stay out of the sitemap");
    continue;
  }
  assert.ok(templates.has(path), path + " needs prerenders or an explicit exclusion");
}
for (const [path, route] of Object.entries(manifest.routes)) {
  if (path.startsWith("/_") || path === "/newsletter/preferences") continue;
  if (route.routeType === "page") {
    assert.ok(
      indexed.has(path),
      path + " needs sitemap coverage or an explicit exclusion",
    );
  }
}
const robots = read("robots.txt.body");
assert.match(robots, /^Sitemap: https:\/\/shipatoms\.com\/sitemap\.xml\s*$/m);
for (const prefix of new Set(Array.from(
  robots.matchAll(/^Disallow:[ \t]*(\/\S*)/gim), (match) => match[1],
))) {
  const blocked = ["/sitemap.xml", ...maps, "/llms.txt", "/llms-full.txt", ...paths]
    .find((path) => path.startsWith(prefix));
  assert.ok(!blocked, "robots.txt blocks " + blocked);
}
for (const file of ["llms.txt", "llms-full.txt"]) {
  // Require directory entries, not incidental mentions or URL prefixes.
  const links = new Set(Array.from(
    read(file + ".body").matchAll(/^(?:- |### )\[.*?\]\((https:\/\/shipatoms\.com\/[^)\s]*)\)/gm),
    (match) => match[1],
  ));
  const missing = paths.filter((path) => !links.has("https://shipatoms.com" + path));
  assert.ok(!missing.length, file + " missing " + missing.length + " pages including " + missing[0]);
}
const media = JSON.parse(readFileSync("data/card-media.json", "utf8"));
for (const group of [media.projects, media.logos, media.daily, media.external ?? {}]) {
  for (const [key, source] of Object.entries(group)) {
    assert.match(source, /^https:\/\//);
    assert(existsSync("public/card-media/" + key + ".webp"), key);
  }
}
for (const slug of Object.values(media.devices))
  assert(existsSync("public/products/" + slug + ".webp"), slug);
const previews = new Set([...media.repositoryPreviews, ...(media.githubCards ?? [])]);
for (const slug of previews)
  assert(existsSync("public/projects/" + slug + ".webp"), slug);
const seen = { title: new Map(), description: new Map(), h1: new Map() };
const problems = [];
function decode(value = "") {
  const entities = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };
  return value.replace(/&(amp|quot|apos|lt|gt|nbsp|#x[\da-f]+|#\d+);/gi,
    (_, key) => entities[key] ?? String.fromCodePoint(Number(key.slice(1).replace(/^x/i, "0x"))))
    .replace(/\s+/g, " ").trim();
}
const origin = "https://shipatoms.com";
const incoming = new Map(paths.map((path) => [path, new Set()]));
const noindexRoutes = (routes.headers ?? [])
  .filter(rule => rule.headers.some(h => /^x-robots-tag$/i.test(h.key) && /noindex/i.test(h.value)))
  .map(rule => new RegExp(rule.regex));
const redirects = new Set(routes.redirects.map((r) => r.source));
const handlers = new Set(
  Object.entries(appRoutes)
    .filter(([key]) => key.endsWith("/route"))
    .map(([, path]) => path),
);
const pageTypes = new Set([
  "WebPage",
  "ItemPage",
  "CollectionPage",
  "ProfilePage",
  "AboutPage",
  "SearchResultsPage",
]);
const listingRoute =
  /^\/(?:collections|directory|esp32-projects|sitemap-html|chips|platforms|top)(?:\/|$)|^\/(?:data|flash\/collections\/app-pixels|catalog|guides|glossary|compare|tools|charts|authors|fab-mcps|additive-manufacturing|trends(?:\/daily)?|lessons|demos|pcb-tools|build-logs|newsletter\/archive|blog|products|software|physical-ai|research|how-to-flash|build-packs|flash(?:\/[^/]+)?)$/;
const articleRoute =
  /^\/(?:blog|guides|glossary|compare|research|build-logs|lessons|newsletter\/issues|how-to-flash|trends\/daily|products|tools)\/|^\/(?:microduck|physical-ai(?:\/[^/]+)?|vibe-manufacturing|(?:esp32-)?build-planner|pinouts|glossary|compare|guides|how-to-flash|charts(?:\/[^/]+)?)$/;
const badHost =
  /(?:http:\/\/shipatoms\.com|https?:\/\/www\.shipatoms\.com)(?=[:/?#]|$)/i;
function checkPage(path, html, tags) {
  const error = (message) => problems.push(path + " " + message);
  const size = Buffer.byteLength(html);
  if (size > 400000) error("HTML exceeds budget: " + size);
  for (const [, href] of html.matchAll(/\shref="([^"]+)"/gi))
    if (badHost.test(href)) error("noncanonical host " + href);
  const linked = new Set();
  for (const [tag] of html.matchAll(/<a\b[^>]*\shref="[^"]*"[^>]*>/gi)) {
    const raw = decode(tag.match(/\shref="([^"]*)"/i)[1]);
    const u = new URL(raw, origin + path);
    if (badHost.test(u.href)) error("noncanonical host " + raw);
    linked.add(u.origin + u.pathname);
    if (u.origin !== origin) continue;
    const target = u.pathname;
    const nofollow = /\brel="[^"]*\bnofollow\b/i.test(tag);
    if (/^\/(?:blog\/(?:markdown|downloads)|api\/(?:context|browse|newsletter\/download)|badge\/top|newsletter\/(?:confirmed|unsubscribed|preferences))(?:\/|$)|^\/models\/[^/]+\/ATTRIBUTION\.txt$/.test(target) ||
        noindexRoutes.some(pattern => pattern.test(target)) ||
        /noindex/i.test(manifest.routes[target]?.initialHeaders?.["x-robots-tag"] ?? ""))
      error("noindex link " + target);
    if (redirects.has(target)) error("redirect link " + target);
    if (indexed.has(target)) {
      if (!nofollow && target !== path && !u.search)
        incoming.get(target).add(path);
    } else if (
      !Object.hasOwn(manifest.routes, target) &&
      !handlers.has(target) &&
      !statSync("public" + target, { throwIfNoEntry: false })?.isFile() &&
      !routes.dynamicRoutes.some(
        (r) => handlers.has(r.page) && new RegExp(r.regex).test(target),
      )
    )
      error("missing target " + target);
  }
  if (
    !["website", "article"].includes(tags["og:type"]) ||
    tags["og:site_name"] !== "ShipAtoms" ||
    tags["og:locale"] !== "en_US" ||
    tags["twitter:card"] !== "summary_large_image"
  )
    error("invalid social metadata");
  const graph = [];
  for (const [, raw] of html.matchAll(
    /<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs,
  )) {
    const doc = JSON.parse(raw);
    graph.push(...(doc["@graph"] || [doc]));
  }
  const pages = graph.filter((n) => pageTypes.has(n["@type"]));
  const page = pages[0];
  if (
    pages.length !== 1 ||
    !page["@id"] ||
    page.url !== origin + path ||
    !page.name ||
    !page.description ||
    page.isPartOf?.["@id"] !== origin + "/#site" ||
    !page.inLanguage
  )
    error("missing or incomplete page schema");
  const primary = graph.find(
    (n) => n["@id"] && n["@id"] === page?.mainEntity?.["@id"],
  );
  if (
    listingRoute.test(path) &&
    (page?.["@type"] !== "CollectionPage" || primary?.["@type"] !== "ItemList")
  )
    error("missing primary ItemList");
  const types = n => [n?.["@type"]].flat();
  const articles = graph.filter(n => types(n).some(t => t === "Article" || t === "BlogPosting"));
  if (graph.some(n => types(n).includes("TechArticle") && !types(n).includes("Article")))
    error("missing explicit Article type");
  if (/^\/(research|build-logs|how-to-flash|newsletter\/issues|trends\/daily)\//.test(path) ||
      path === "/newsletter/pack" || path === "/guides/vibe-hardware") {
    const article = articles[0];
    if (!article || primary !== article || articles.length !== 1 ||
        article.dateModified !== lastmod.get(path) ||
        article.dateModified !== page.dateModified || article.datePublished !== page.datePublished ||
        ![article.datePublished, article.dateModified].every(d => html.includes('<time dateTime="' + d + '"') || html.includes('<time datetime="' + d + '"')))
      error("inconsistent primary article, visible dates or sitemap");
    if (path.startsWith("/research/")) {
      const paper = article?.about;
      if (paper?.["@type"] !== "ScholarlyArticle" ||
          !paper.name?.trim() || !paper.url || paper.url === article.url ||
          paper["@id"] !== article.citation || paper.url !== article.citation ||
          !/^\d{4}(-\d{2}-\d{2})?$/.test(paper.datePublished) ||
          !Array.isArray(paper.author) || !paper.author.length ||
          !paper.author.every(a => a["@type"] === "Person" && a.name?.trim()))
        error("missing or ambiguous research paper metadata");
    }
  }
  if (
    (articleRoute.test(path) || path === "/newsletter/pack") &&
    (articles.length !== 1 ||
      tags["og:type"] !== "article")
  )
    error("missing top-level article");
  if (
    /^\/(projects|discoveries|software)\//.test(path) &&
    !(
      primary?.["@type"] === "SoftwareSourceCode" &&
      primary.codeRepository &&
      primary.name &&
      primary.description &&
      primary.url === origin + path
    ) &&
    !(path.startsWith("/software/") && primary?.["@type"] === "CreativeWork")
  )
    error("missing repository entity");
  function visit(n, key) {
    if (n == null || n === "" || (Array.isArray(n) && !n.length))
      error("empty schema " + key);
    if (typeof n === "string") {
      if (badHost.test(n)) error("schema host " + n);
      if (
        [
          "url",
          "@id",
          "license",
          "image",
          "contentUrl",
          "codeRepository",
          "sameAs",
        ].includes(key) &&
        !/^https?:\/\//.test(n)
      )
        error("relative schema " + key + " " + n);
    }
    if (!n || typeof n !== "object") return;
    const type = n["@type"];
    const freeConverter = ((type === "SoftwareApplication" && path === "/tools/pcb-art-studio") ||
      (type === "WebApplication" &&
      ["/tools/3d-print-cost-calculator", "/tools/voltage-divider-calculator", "/tools/ohm-law-calculator", "/tools/mm-to-mil-converter", "/tools/pcb-trace-width-calculator", "/tools/led-resistor-calculator", "/tools/battery-life-calculator"].includes(path))) && n.url === origin + path &&
      n.applicationCategory === "UtilitiesApplication" &&
      n.isAccessibleForFree === true && !("offers" in n);
    if (!freeConverter && ["Product", "SoftwareApplication", "WebApplication"].includes(type))
      error("commercial schema " + type);
    if (type === "Dataset" && !(n.description?.length >= 50))
      error("short Dataset description");
    if (
      type === "FAQPage" &&
      !n.mainEntity?.every((q) => q.acceptedAnswer?.text?.trim())
    )
      error("invalid FAQ");
    if (type === "BreadcrumbList")
      for (const b of n.itemListElement)
        if (!indexed.has(new URL(b.item).pathname))
          error("breadcrumb target " + b.item);
    if (type === "ItemList") {
      if (
        !n.itemListElement?.length ||
        n.numberOfItems !== n.itemListElement.length ||
        n.numberOfItems > 100
      )
        error("invalid list count");
      for (const [i, x] of (n.itemListElement || []).entries()) {
        const target = new URL(x.url);
        if (
          x["@type"] !== "ListItem" ||
          x.position !== i + 1 ||
          !x.name ||
          !linked.has(target.origin + target.pathname) ||
          (target.origin === origin && !indexed.has(target.pathname) &&
            !(path === "/data" && target.pathname.startsWith("/data/") && handlers.has("/data/[file]")))
        )
          error("invalid or unlinked list item " + x.url);
      }
    }
    if (types(n).some(t => ["Article", "TechArticle", "BlogPosting"].includes(t))) {
      const valid = (d) =>
        /^\d{4}-\d\d-\d\d$/.test(d) &&
        Number.isFinite(Date.parse(d)) &&
        new Date(d).toISOString().startsWith(d);
      if (
        !valid(n.datePublished) ||
        !valid(n.dateModified) ||
        n.dateModified < n.datePublished
      )
        error("invalid article dates");
      if (
        !n.headline ||
        n.headline.length > 110 ||
        !n.description ||
        !n.image ||
        !n.author ||
        !n.publisher ||
        n.url !== origin + path ||
        n.mainEntityOfPage?.["@id"] !== page?.["@id"]
      )
        error("incomplete article");
      if (
        tags["og:type"] === "article" &&
        (tags["article:published_time"] !== n.datePublished ||
          tags["article:modified_time"] !== n.dateModified)
      )
        error("inconsistent article dates");
    }
    for (const [k, v] of Object.entries(n))
      visit(v, Array.isArray(n) ? key : k);
  }
  visit(graph, "graph");
}

function checkSeo(path, html) {
  const title = decode(html.match(/<title>(.*?)<\/title>/s)?.[1]);
  const h1 = decode(html.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1].replace(/<[^>]*>/g, ""));
  const tags = {};
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/g)) {
    const key = tag.match(/(?:name|property)="([^"]+)"/)?.[1];
    if (key) tags[key] = decode(tag.match(/content="([^"]*)"/)?.[1]);
  }
  for (const key of ["og:title", "og:description", "og:image", "og:url",
    "twitter:card", "twitter:title", "twitter:description", "twitter:image"])
    if (!tags[key]) problems.push(path + " missing " + key);
  if (!URL.canParse(tags["og:url"]) || new URL(tags["og:url"]).href !== new URL(path, "https://shipatoms.com").href)
    problems.push(path + " incorrect og:url");
  checkPage(path,html,tags);
  const description = tags.description || "";
  if (title.length < 15 || title.length > 60) problems.push(path + " title: " + title);
  if (description.length < 110 || description.length > 158)
    problems.push(path + " description: " + description);
  if (/[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u20E3]/u.test([title, ...Object.values(tags)].join(" ")))
    problems.push(path + " emoji in metadata");
  for (const [key, value] of Object.entries({ title, description, h1 })) {
    const normalized = value.toLowerCase();
    if (!value || seen[key].has(normalized))
      problems.push(path + " duplicate or empty " + key + " with " + seen[key].get(normalized) + ": " + value);
    seen[key].set(normalized, path);
  }
}
for(const file of Object.values(media.links ?? {})) assert(existsSync("public"+file),file);
const known = slug => media.projects[slug] || media.devices[slug] || media.logos[slug.split("--")[0]] || previews.has(slug);
const revisions = process.argv.includes("--revisions")
  ? JSON.parse(readFileSync("data/page-dates.json", "utf8")) : null;
const counts = {};
for (const path of paths) {
  const html = read((path === "/" ? "index" : path) + ".html");
  for (const [, href] of html.matchAll(/\bhref=["'](https?:\/\/github\.com\/[^"']+)["']/gi)) {
    assert.doesNotMatch(href, /\/https?%3a\/\//i, path + " embeds a second URL in " + href);
    assert.doesNotMatch(href, /\/stargazers\/?(?:[?#]|$)/i, path + " links to " + href);
  }
  checkSeo(path, html);
  if (revisions && html.includes('property="og:type" content="article"')) {
    const [published, modified] = revisions[path] ?? [];
    assert.ok(published && html.includes('property="article:published_time" content="' + published + '"') &&
      html.includes('property="article:modified_time" content="' + modified + '"'), path + " stale revision");
  }
  for (const [tag] of html.matchAll(/<a\b[^>]*>/gi)) {
    const raw = tag.match(/\shref="([^"]*)"/i)?.[1];
    if (!raw || !/^https?:\/\//i.test(raw)) continue;
    const url = new URL(decode(raw));
    const host = url.hostname.replace(/^www\./,"");
    const codes = {
      "amazon.com": {tag:"shvetasonta0d-20"},
      "lilygo.cc": {bg_ref:"aNk7pOaN9b"},
      "sparkfun.com": {affiliate_code:"elQKL74XBb"},
      "seeedstudio.com": {sensecap_affiliate:"laBHQ5v",referring_service:"link"},
      "omi.me": {ref:"sameersontakey"},
      "dfrobot.com": {tracking:"OqlcFz"},
      "awin1.com": {awinmid:"82721",awinaffid:"3208103"},
      "pcbway.com": {},
    };
    if(host==="elecrow.com")assert.fail(path+" missing Awin redirect");
    if(!Object.hasOwn(codes,host))continue;
    if(host==="lilygo.cc" && url.pathname.startsWith("/cdn/"))continue;
    if(host==="seeedstudio.com" && url.pathname.startsWith("/blog/"))continue;
    if(host==="pcbway.com"){
      if(!["/","/g/UEB5kp"].includes(url.pathname))continue;
      assert.equal(url.href,"https://pcbway.com/g/UEB5kp");
    }
    if(host==="awin1.com")assert.match(url.searchParams.get("ued"),/^https:\/\/(www\.)?elecrow\.com\//);
    for(const [key,value] of Object.entries(codes[host]))
      assert.deepEqual(url.searchParams.getAll(key),[value],path+" "+raw);
    assert.equal(tag.match(/\srel="([^"]*)"/i)?.[1],"sponsored nofollow noopener",path+" affiliate rel "+raw);
    assert.match(tag,/data-purchase=/,path+" missing merchant event "+raw);
  }
  if (/^\/(blog|projects|guides)\/[^/]+$/.test(path) || html.includes('class="reading-layout"')) {
    const nav = html.match(/<nav class="reading-nav"[^>]*>([\s\S]*?)<\/nav>/g) || [];
    assert.equal(nav.length, 1, path + " needs one shared reading navigation");
    const keys = Array.from(nav[0].matchAll(/href="#([^"]+)"/g), m => m[1]);
    if (/^\/projects\/[^/]+$/.test(path)) {
      assert.ok(
        !keys.includes("animation"),
        path + " stale animation in the outline",
      );
      assert.equal(
        (html.match(/<figure\b[^>]*\bdata-project-motion=/g) || []).length,
        1,
        path + " needs one project animation",
      );
      const player =
        html.match(/<figure\b[^>]*\bdata-project-motion=[\s\S]*?<\/figure>/)?.[0] ?? "";
      const lead = html.indexOf('class="detail-lead"');
      assert.ok(
        lead >= 0 && html.indexOf(player) > lead && html.indexOf(player) < html.indexOf(nav[0]),
        path + " missing hero media",
      );
      assert.doesNotMatch(
        player,
        /<input\b|<video\b[^>]*\scontrols\b|role="(?:slider|dialog)"/i,
        path + " has editor controls",
      );
      assert.equal(
        (player.match(/<(video|canvas)\b/g) || []).length,
        1,
        path + " needs one animation surface",
      );
      if (player.includes("<video")) {
        const tag = player.match(/<video\b[^>]*>/)[0];
        for (const attr of ["autoplay", "muted", "playsinline", "loop", "poster"]) {
          assert.match(tag, new RegExp("\\s" + attr + "\\b", "i"), path + " missing " + attr);
        }
        assert.doesNotMatch(
          player,
          /<source\b|<video\b[^>]*\ssrc=/i,
          path + " starts a film download before motion preferences are known",
        );
      } else {
        const poster = player.match(
          /<img\b[^>]*\ssrc="(\/motion\/illustrations\/[a-z]+\.webp)"/,
        )?.[1];
        const set = player.match(/data-motion-set="([a-z]+)"/)?.[1];
        assert.ok(
          poster && existsSync("public" + poster),
          path + " missing animation poster",
        );
        assert.ok(
          set && existsSync("public/motion/sets/" + set + ".webp"),
          path + " missing animation set",
        );
        assert.equal(
          poster,
          "/motion/illustrations/" + set + ".webp",
          path + " illustration poster does not match its set",
        );
      }
    }
    assert.ok(keys.length && keys.length === new Set(keys).size, path + " invalid contents");
    for (const key of keys)
      assert.equal(html.split(' id="' + key + '"').length, 2, path + "#" + key);
  }
  assert.doesNotMatch(html, /<meta[^>]+name="(?:robots|googlebot)"[^>]+content="[^"]*noindex/i, path);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, path);
  if (path === "/" || path === "/platforms") {
    const photos = JSON.parse(
      readFileSync("data/platform-photos.json", "utf8"),
    );
    for (const [slug, photo] of Object.entries(photos)) {
      const card = html
        .split('data-platform="' + slug + '"')[1]
        ?.split("</span>")[0];
      assert(
        card?.includes('src="' + photo.path + '"'),
        path + " missing " + slug,
      );
      assert(
        photo.source.startsWith("https://") &&
          readFileSync("public" + photo.path).length,
      );
    }
  }
  for (const [,body] of html.matchAll(/<article[^>]*>([\s\S]*?)<\/article>/g)) {
    const spot = body.match(/class="spotName" href="\/projects\/([^"]+)"/)?.[1];
    const trend = path === "/trends" && body.includes('class="trend-mark"') && body.match(/<h3><a href="([^"]+)"/)?.[1];
    const slug = trend && trend.match(/^https:\/\/github.com\/([^/]+\/[^/]+)$/)?.[1]?.toLowerCase().replace("/","--");
    if ((spot && known(spot)) || (trend && (media.links?.[trend] || (slug && known(slug)) || body.includes(">HW</small>")))) {
      assert.match(body, /class="project-thumb"><img[^>]+src="\/(card-media|products|projects|platform-photos)\//,path+" missing thumbnail "+(spot || trend));
    }
  }
  for (const [, attrs, body] of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    if (
      !/class="[^"]*\b(resource-link|bc-link|uCard|card|plan-board)\b/.test(
        attrs,
      )
    )
      continue;
    const project = attrs.match(
      /href="\/(?:projects|software|discoveries)\/([^"#?]+)"/,
    )?.[1];
    if (
      project &&
      known(project)
    ) {
      assert.match(
        body,
        /<img\b/,
        path + " missing known project media " + project,
      );
    }
    if (project && !attrs.includes("/discoveries/") && /<img[^>]*src="\/products\//.test(body))
      assert.match(
        body,
        /Compatible hardware/,
        path + " unlabeled hardware " + project,
      );
    if (!/href="\/(?:products|platforms|collections)\/[^"#?]+"/.test(attrs))
      continue;
    assert.match(
      body,
      /<img\b[^>]*src="\/(products|platform-photos|projects|card-media)\//,
      path + " missing card photo " + attrs,
    );
  }
  for (const [, body] of html.matchAll(
    /<article class="pf-box pf-device"[^>]*>([\s\S]*?)<\/article>/g,
  )) {
    assert.match(
      body,
      /<img\b[^>]*src="\/(products|platforms)\//,
      path + " board photo",
    );
  }
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, path);
  assert.equal(
    new URL(canonical).href,
    new URL(path, "https://shipatoms.com").href,
    path,
  );
  assert.doesNotMatch(html, /(?:src|href)="\/internal\//, path);
  const kind =
    html.match(
      /class="[^"]*\b(page-hero|detail-intro|nl-cover|note-card)\b/,
    )?.[1] ?? "specialized";
  assert.equal(
    (html.match(/<nav\b[^>]*aria-label="Breadcrumb"/g) || []).length,
    path === "/" ? 0 : 1,
    path + " must use one shared Breadcrumb outside the homepage",
  );
  const dedicated = ["/", "/showcase", "/microduck", "/reels"].includes(path) || path.startsWith("/reels/");
  if (
    !dedicated &&
    path !== "/newsletter" &&
    !path.startsWith("/newsletter/issues/")
  ) {
    assert.ok(
      kind === "page-hero" || kind === "detail-intro",
      path + " needs a shared introduction",
    );
  }
  counts[kind] = (counts[kind] || 0) + 1;
}
assert.match(read("_not-found.html"), /Page not found/);
assert.match(read("_not-found.html"), /<title>Page not found[^<]*<\/title>/);
for (const [path, from] of incoming)
  if (from.size < Math.min(2, paths.length - 1))
    problems.push(path + " incoming: " + [...from].join(", "));
assert.ok(!problems.length, problems.join("\n"));
console.log(maps.length, "sitemaps,", paths.length, "pages", counts);

if (process.argv.includes("--pillars")) {
  // Check the actual server-rendered graph, excluding links in the global footer.
  const { pillars } = await import("tsx/esm/api").then(({ tsImport }) =>
    tsImport("../lib/pillars/index.ts", import.meta.url),
  );
  const mainHtml = (path) => read(path + ".html").split("<main")[1].split("</main>")[0].replace(/<script[\s\S]*?<\/script>/g, "");
  const clusters = JSON.parse(readFileSync("data/pillar-clusters.json", "utf8"));
  assert.equal(pillars.length, 14);
  assert.deepEqual(new Set(pillars.map(p => p.href)), new Set(Object.keys(clusters)));
  assert.equal(new Set(pillars.flatMap(p => p.paths)).size, 333);
  for (const pillar of pillars) {
    assert.deepEqual(pillar.paths, clusters[pillar.href].map(row => row.href));
    const html = mainHtml(pillar.href);
    assert.ok(paths.includes(pillar.href) && read("llms.txt.body").includes(origin + pillar.href));
    const visible = html.replace(/<[^>]+>/g, " ");
    if (pillar.slug === "vibe-manufacturing-platforms") {
      const tracker = JSON.parse(readFileSync("data/vibe-platforms.json", "utf8"));
      const article = html.split(/<article[^>]*>/)[1].split("</article>")[0];
      const words = decode(article.replace(/<[^>]+>/g, " ")).split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word)).length;
      console.log("AI EDA article words", words);
      assert.ok(words >= 3200 && words <= 4000);
      for (const p of tracker.platforms) {
        const card = article.split('id="' + p.slug + '"')[1]?.split("</section>")[0];
        assert.ok(card, p.slug);
        const text = decode(card.replace(/<[^>]+>/g, " "));
        for (const field of [p.name, p.latest_release, p.release_date || "Release date unavailable",
          p.stars == null ? "Stars unavailable" : p.stars.toLocaleString("en-US") + " stars",
          p.model, p.maturity.replaceAll("-", " "), p.verdict]) {
          assert.ok(text.includes(field), p.slug + " missing " + field);
        }
      }
    }
    assert.doesNotMatch(visible, /[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u20E3]/u, pillar.href);
    assert.equal(html.match(/id="key-facts"/g)?.length, 1, pillar.href);
    assert.ok(html.includes('id="build-diagram"'), pillar.href);
    assert.doesNotMatch(visible, /\b(ppg|photoplethysm\w*|hrv|spo2|pulse oxim\w*|sleep stag\w*|blood pressure|afib|heart rate|bvp|physiology|clinical algorithms?|apple watch|oura|whoop|garmin|fitbit)\b/i, pillar.href);
    for (const other of pillars) {
      if (other !== pillar) assert.ok(html.split('id="other-guides"')[1].split('</section>')[0].includes('href="' + other.href + '"'), pillar.href + " missing " + other.href);
    }
    for (const child of pillar.paths) {
      assert.ok(html.split('id="workbench"')[1].split('</section>')[0].includes('href="' + child + '"'), pillar.href + " missing " + child);
      const cluster = mainHtml(child);
      assert.equal(cluster.match(/data-parent-guide=/g)?.length, 1, child);
      const banner = cluster.split('data-parent-guide="' + pillar.slug + '"')[1]?.split("</aside>")[0];
      assert.ok(banner?.includes('href="' + pillar.href + '"'), child + " missing " + pillar.href);
    }
  }
  console.log("Verified reciprocal guide links across", pillars.flatMap(p => p.paths).length, "cluster pages");
}

// Include unlisted pages, error pages and both standard and adapter output.
import { readdirSync } from "node:fs";
import { hasEscapedNewline } from "./rendered-text.mjs";

const rendered = readdirSync(".next/server", { recursive: true }).filter(
  (file) => file.endsWith(".html"),
);
assert.ok(rendered.length, "No rendered HTML pages found");
const stray = rendered.filter((file) =>
  hasEscapedNewline(readFileSync(".next/server/" + file, "utf8")),
);
assert.deepEqual(stray, [], "Literal \\n in rendered text: " + stray.join(", "));
console.log("Checked rendered text on", rendered.length, "HTML pages");
