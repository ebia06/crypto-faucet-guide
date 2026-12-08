export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const base = url.origin;
    const esc = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const loadSites = async () => {
      const response = await env.ASSETS.fetch(new Request(new URL("/sites.json", base)));
      return response.ok ? response.json() : [];
    };
    const shell = (title, description, canonical, body, lang = "en", dir = "ltr", alternate = "") => `<!doctype html>
<html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${esc(canonical)}"><link rel="alternate" hreflang="en" href="${esc(canonical)}">${alternate}<link rel="alternate" hreflang="fa" href="${esc(base + (canonical.slice((base + "/en").length) || "/"))}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(canonical)}">
<link rel="stylesheet" href="${canonical.includes("/en/sites/") ? "../../../styles.css" : canonical.endsWith("/en/") ? "../styles.css" : "../styles.css"}">
</head><body><header class="top"><div class="wrap nav"><a class="brand" href="/en/"><span class="brand-mark">₿</span><span><b>Crypto Faucet Guide</b><small>Independent crypto faucet directory</small></span></a><a class="btn btn-outline" href="/">فارسی</a></div></header>${body}<footer><div class="wrap foot"><span>© Crypto Faucet Guide</span><a href="/en/about.html">About</a> · <a href="/en/disclosure.html">Referral disclosure</a> · <a href="/en/privacy.html">Privacy</a> · <a href="/en/contact.html">Contact</a> · <a href="/en/faucet-guide.html">Faucet guide</a> · <a href="/en/methodology.html">Methodology</a></div></footer></body></html>`;
    if (url.pathname === "/site.html" && url.searchParams.has("id")) {
      const sites = await loadSites();
      const site = sites.find(item => String(item.id) === url.searchParams.get("id"));
      if (site && site.slug) return Response.redirect(new URL("/sites/" + encodeURIComponent(site.slug) + "/", base), 301);
    }
    if (url.pathname === "/en/" || url.pathname === "/en") {
      const sites = await loadSites();
      const cards = sites.map(site => `<article class="site-card"><div class="card-top"><div class="site-title"><span class="coin-icon">${esc(site.symbol)}</span><div><h2>${esc(site.name)}</h2><span class="site-id">#${String(site.id).padStart(2,"0")}</span></div></div><span class="symbol">${esc(site.symbol)}</span></div><p class="site-desc">${esc(site.description_en)}</p><div class="code-row"><div><small>Referral code</small><br><code dir="ltr">${esc(site.code)}</code></div></div><div class="card-actions"><a class="copy-link" href="/en/sites/${encodeURIComponent(site.slug)}/">Details and guide</a><a class="visit" href="${esc(site.url)}" target="_blank" rel="nofollow sponsored noopener noreferrer">Visit website</a></div></article>`).join("");
      const body = `<main class="wrap"><section class="hero"><div class="hero-copy"><span class="eyebrow">Independent crypto faucet directory</span><h1>Free cryptocurrency faucets: a practical guide</h1><p>Explore 20 crypto faucet services, review their listed referral links, learn how faucet rewards work, and check important safety and withdrawal considerations before joining.</p><div class="hero-pills"><span>20 listed services</span><span>English directory</span><span>No fee to use this guide</span></div></div><div class="hero-art" aria-hidden="true"><div class="coin coin-a">₿</div><div class="coin coin-b">Ξ</div><div class="coin coin-c">◎</div><div class="orbit"></div><div class="hero-center">FREE<br><b>CRYPTO</b></div></div></section><section class="notice"><b>What is a crypto faucet?</b><p>A crypto faucet is a website or service that may distribute small cryptocurrency rewards for simple activities such as solving a captcha or completing optional tasks. Reward amounts, schedules, eligibility, fees, and withdrawal rules vary by service and can change.</p></section><section class="directory"><div class="section-head"><div><span class="eyebrow">Directory</span><h2>Browse the listed faucet services</h2></div><span class="count">${sites.length} services</span></div><div class="cards">${cards}</div></section><section class="content-section"><h2>Before using a faucet</h2><ul><li>Check whether the service is available in your country.</li><li>Confirm the supported network, minimum withdrawal, and fees.</li><li>Never share a wallet seed phrase or private key.</li><li>Do not pay an unknown party to unlock a withdrawal.</li><li>Optional games and offers may carry financial or privacy risks.</li></ul><p>Faucet rewards are small and variable. This directory does not promise income, profit, or successful withdrawals.</p><p><a href="/en/faucet-guide.html">Read the complete beginner's faucet guide</a> · <a href="/en/free-crypto.html">Learn about free crypto offers</a></p></section></main>`;
      return new Response(shell("Free Crypto Faucet List | Crypto Faucet Guide","Explore 20 crypto faucet services, referral links, beginner guidance, and safety checks. Rewards and withdrawals are not guaranteed.",base+"/en/",body),{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300"}});
    }
    const match = url.pathname.match(/^\/en\/sites\/([a-z0-9-]+)\/?$/i);
    if (match) {
      const sites = await loadSites();
      const site = sites.find(item => item.slug === match[1]);
      if (!site) return new Response("Not found",{status:404});
      const canonical = base+"/en/sites/"+encodeURIComponent(site.slug)+"/";
      const title = site.name+" faucet | "+site.symbol+" rewards and referral guide";
      const description = "Learn about "+site.name+", the "+site.symbol+" faucet listing, its referral link, and key checks before signup and withdrawal.";
      const body = `<main class="wrap content-section"><nav aria-label="Breadcrumb"><a href="/en/">Home</a> ← <span>${esc(site.name)}</span></nav><h1>${esc(site.name)} faucet: ${esc(site.symbol)} rewards and signup guide</h1><p>${esc(site.description_en)}</p><section class="notice"><b>Service details</b><p>Asset: <strong>${esc(site.symbol)}</strong> · Service: <strong>${esc(site.name)}</strong></p><p>Referral code listed in this directory:</p><p><code dir="ltr">${esc(site.code)}</code></p><p>No independent withdrawal report or payment proof is currently published for this listing.</p><div class="card-actions"><a class="visit" href="${esc(site.url)}" target="_blank" rel="nofollow sponsored noopener noreferrer">Visit ${esc(site.name)}</a></div></section><h2>How does ${esc(site.name)} work?</h2><p>${esc(site.description_en)} The information here is based on the directory listing. Check the service's official website for current claim frequency, account requirements, eligibility, and reward conditions; these details may change.</p><h2>What should you check before signing up?</h2><ul><li>Is the service available in your country and region?</li><li>What are the current minimum withdrawal, network, and transaction fees for ${esc(site.symbol)}?</li><li>Does the referral code appear correctly in the signup form?</li><li>Does the service request sensitive information or an upfront payment? Never share your wallet recovery phrase or private key.</li></ul><h2>${esc(site.name)} referral link</h2><p>The referral URL listed in this directory is <a href="${esc(site.url)}" target="_blank" rel="nofollow sponsored noopener noreferrer">${esc(site.url)}</a>. The referral parameter is present in the listed link, but successful attribution depends on the destination website and is not guaranteed by this guide.</p><h2>Frequently asked questions</h2><details><summary>Does ${esc(site.name)} guarantee income?</summary><p>No. Rewards, eligibility, and withdrawals depend on the service and may change. This directory does not guarantee income or profit.</p></details><details><summary>What should I check before withdrawing ${esc(site.symbol)}?</summary><p>Verify the supported network, destination wallet compatibility, minimum withdrawal, and fees on the official service website.</p></details><details><summary>Is the referral code guaranteed to be applied?</summary><p>The listed URL contains the referral parameter shown above. Final attribution depends on the destination website; verify any referral field during signup.</p></details><section class="risk"><b>Important notice</b><p>This is an independent directory listing and is not officially affiliated with ${esc(site.name)}. The link may be a referral link. Read the service's terms and privacy policy before joining. Never disclose wallet secrets.</p></section><p><a href="/en/">← Back to all listed faucets</a></p></main>`;
      return new Response(shell(title,description,canonical,body),{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300"}});
    }
    if (url.pathname === "/en/faucet-guide.html") {
      const body = `<main class="wrap content-section"><a href="/en/">← Back to faucet directory</a><h1>What is a crypto faucet? A beginner's guide</h1><p>A crypto faucet is a website or service that may distribute small amounts of cryptocurrency in exchange for simple activities. These may include solving captchas, completing tasks, viewing offers, or participating in reward programs. Reward amounts and withdrawal conditions differ between services.</p><h2>How to get started</h2><ol><li>Choose an asset and network supported by your wallet.</li><li>Read the official terms, age requirements, and regional restrictions.</li><li>Use a unique email address and a strong password.</li><li>Check the minimum withdrawal, network, fees, and payment schedule before spending time.</li><li>Start with free, low-risk activities and avoid offers that require deposits.</li></ol><h2>Wallet and network safety</h2><p>Your wallet must support the exact asset and network used for a withdrawal. Never enter your seed phrase or private key into a faucet website. A service does not need your wallet recovery phrase to send a reward.</p><h2>Costs and limitations</h2><p>Free registration does not make every step cost-free. Time, internet access, withdrawal thresholds, network fees, regional restrictions, and cryptocurrency price changes can affect the outcome.</p><h2>Are faucets a reliable income source?</h2><p>No. Rewards are generally small and variable and may be worth less than the time or costs involved. This guide makes no promise of income or profit.</p><p><a href="/en/">Browse the 20 listed faucet services</a></p></main>`;
      return new Response(shell("What Is a Crypto Faucet? Beginner Guide","Learn how crypto faucets work, how to check withdrawals, wallet safety, fees, and common risks.",base+"/en/faucet-guide.html",body),{headers:{"Content-Type":"text/html; charset=utf-8"}});
    }
    if (url.pathname === "/en/free-crypto.html") {
      const body = `<main class="wrap content-section"><a href="/en/">← Back to faucet directory</a><h1>Free cryptocurrency: methods, limits, and safety checks</h1><p>Free crypto usually refers to cryptocurrency rewards offered for participation, tasks, promotions, or use of a service. Faucets are one example, but a free offer is not necessarily free of costs, risks, or conditions.</p><h2>Faucets and reward programs</h2><p>A faucet may offer small rewards for solving captchas or completing tasks. Some services also list surveys, games, or third-party offers. Review each activity separately because it may involve additional data collection, conditions, or financial risk.</p><h2>How to identify suspicious offers</h2><ul><li>Never provide a wallet seed phrase or private key.</li><li>Be skeptical of guaranteed profits or unusually large rewards for trivial work.</li><li>Do not send funds to an unknown address to unlock a withdrawal.</li><li>Check the domain and official communication channels.</li><li>Review withdrawal rules and regional eligibility before signing up.</li></ul><h2>Can you start without an initial deposit?</h2><p>Some services do not charge a signup fee, but time, internet access, and possible withdrawal fees still matter. Compare the minimum withdrawal and network cost with the potential reward before participating.</p><p><a href="/en/">Browse the listed faucet services</a></p></main>`;
      return new Response(shell("Free Cryptocurrency | Methods, Limits and Safety","Understand free crypto offers, faucet rewards, hidden costs, withdrawal conditions, and safety risks.",base+"/en/free-crypto.html",body),{headers:{"Content-Type":"text/html; charset=utf-8"}});
    }
    const legalPages = {
      "/en/about.html": {
        title: "About | Crypto Faucet Guide",
        description: "Learn about the purpose, scope, and limitations of Crypto Faucet Guide.",
        heading: "About Crypto Faucet Guide",
        content: "<p>Crypto Faucet Guide is an independent directory that collects basic information and listed referral links for cryptocurrency faucet services. It is designed to help visitors compare listings and find relevant safety checks in one place.</p><h2>Independent directory</h2><p>This website is not a financial service, wallet provider, investment adviser, or the official representative of the listed services. Listing a service does not mean that it has been independently audited or endorsed.</p><h2>Withdrawal reports</h2><p>Any operator-reported withdrawal experience, if published, should be understood as a personal report and not as independently verified proof or a guarantee for other users.</p>"
      },
      "/en/disclosure.html": {
        title: "Referral Disclosure and Risks | Crypto Faucet Guide",
        description: "Referral link disclosure, possible commissions, and risks of cryptocurrency faucet services.",
        heading: "Referral disclosure and important risks",
        content: "<p>Some links in this directory may be referral links. If a visitor signs up or uses a service through such a link, the website operator may receive a benefit under that service's referral program. This does not increase the visitor's listed reward unless the destination service states otherwise.</p><h2>Independent listings</h2><p>Crypto Faucet Guide is not officially affiliated with the services listed. Names, logos, reward terms, and service availability belong to their respective owners and may change.</p><h2>Risks and changing terms</h2><p>Rewards, withdrawal thresholds, fees, supported networks, and country eligibility are controlled by each destination service. They may change, and accounts may be restricted. Never pay an unknown party to unlock a withdrawal or disclose your wallet seed phrase or private key.</p><p>Nothing on this website is financial, investment, or tax advice. No income, profit, or successful payment is guaranteed.</p>"
      },
      "/en/privacy.html": {
        title: "Privacy Notice | Crypto Faucet Guide",
        description: "Privacy information for visitors to Crypto Faucet Guide.",
        heading: "Privacy notice",
        content: "<p>The current directory does not require visitors to create an account or pay a fee to browse listings and follow external links. The hosting platform and browser may process technical information needed to deliver and secure the website.</p><h2>Administrative panel</h2><p>If the site operator uses the admin panel, the GitHub token entered there is stored in the browser's local storage and sent directly to the GitHub API for repository actions. It is not sent to this website's server. The panel should only be used on a trusted personal device.</p><h2>External links</h2><p>When you visit a listed third-party website, that website's own privacy policy and terms apply. Review them before submitting personal information.</p><h2>Contact</h2><p>For privacy or correction requests, contact the site operator at <a href=\"mailto:Haddad0680@gmail.com\">Haddad0680@gmail.com</a>.</p>"
      },
      "/en/methodology.html": {
        title: "Editorial Methodology | Crypto Faucet Guide",
        description: "How Crypto Faucet Guide collects faucet listings, referral links, and explains verification limits.",
        heading: "How this directory collects and reviews information",
        content: "<p>This directory brings together basic information and listed referral links for cryptocurrency faucet services. A listing is not an endorsement, security audit, or confirmation that a service pays.</p><h2>Information shown</h2><p>Each listing records the service name, asset ticker, short description, and referral URL/code supplied for the directory. Reward amounts, minimum withdrawals, fees, network support, and regional eligibility can change and should be checked on the destination service's official website.</p><h2>What is not independently verified</h2><p>No independently verified withdrawal report or payment proof is currently published for the listed services. We do not assign payout ratings or promise income, profit, account access, or successful withdrawals.</p><h2>Referral links</h2><p>Some links may provide a referral benefit to the site operator. See the referral disclosure for details.</p><h2>Corrections</h2><p>To report outdated or incorrect information, contact the site operator and include the service name and page URL. Never send passwords, private keys, or wallet recovery phrases.</p>"
      },
      "/en/contact.html": {
        title: "Contact | Crypto Faucet Guide",
        description: "Contact the Crypto Faucet Guide operator to report errors or request listing corrections.",
        heading: "Contact and correction requests",
        content: "<p>To report an outdated link, incorrect service detail, or an issue with a listing, email the site operator:</p><p><a href=\"mailto:Haddad0680@gmail.com\">Haddad0680@gmail.com</a></p><p>Please include the service name and the URL of the relevant page. Do not send passwords, wallet recovery phrases, private keys, or other account secrets.</p>"
      }
    };
    if (legalPages[url.pathname]) {
      const page = legalPages[url.pathname];
      const body = `<main class="wrap content-section"><a href="/en/">← Back to directory</a><h1>${page.heading}</h1>${page.content}</main>`;
      return new Response(shell(page.title,page.description,base+url.pathname,body),{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300"}});
    }
    if (url.pathname === "/sitemap.xml") {
      const sites = await loadSites();
      const fixed = ["/","/faucet-guide.html","/free-crypto.html","/about.html","/disclosure.html","/privacy.html","/contact.html","/methodology.html"];
      const english = ["/en/","/en/faucet-guide.html","/en/free-crypto.html","/en/about.html","/en/disclosure.html","/en/privacy.html","/en/contact.html","/en/methodology.html",...sites.map(site=>"/en/sites/"+site.slug+"/")];
      const persian = sites.map(site=>"/sites/"+site.slug+"/");
      const urls = [...fixed,...persian,...english].map(path=>`  <url><loc>${base}${path}</loc></url>`).join("\n");
      return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,{headers:{"Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, max-age=300"}});
    }
    if (url.pathname === "/robots.txt") {
      return new Response(["User-agent: *","Allow: /","Disallow: /admin.html","Disallow: /admin.js","Sitemap: "+base+"/sitemap.xml",""].join("\n"), {
        headers: {"Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300"}
      });
    }
    if (["/","/faucet-guide.html","/free-crypto.html","/about.html","/disclosure.html","/privacy.html","/contact.html","/methodology.html"].includes(url.pathname) || /^\/sites\/[a-z0-9-]+\/?$/i.test(url.pathname)) {
      const response = await env.ASSETS.fetch(request);
      const contentType = response.headers.get("content-type") || "";
      if (response.ok && contentType.includes("text/html")) {
        const html = await response.text();
        const enPath = url.pathname === "/" ? "/en/" : url.pathname === "/faucet-guide.html" ? "/en/faucet-guide.html" : url.pathname === "/free-crypto.html" ? "/en/free-crypto.html" : url.pathname === "/about.html" ? "/en/about.html" : url.pathname === "/disclosure.html" ? "/en/disclosure.html" : url.pathname === "/privacy.html" ? "/en/privacy.html" : url.pathname === "/contact.html" ? "/en/contact.html" : url.pathname === "/methodology.html" ? "/en/methodology.html" : url.pathname.replace(/^\/sites\//, "/en/sites/");
        const headers = new Headers(response.headers);
        headers.delete("content-length");
        const pageHtml = url.pathname.startsWith("/sites/") ? html.replace("</main>", '<p><a href="/methodology.html">روش گردآوری و بررسی اطلاعات این فهرست</a></p></main>') : html;
        return new Response(pageHtml.replace("</head>", '<link rel="alternate" hreflang="fa" href="' + base + url.pathname + '"><link rel="alternate" hreflang="en" href="' + base + enPath + '"><link rel="alternate" hreflang="x-default" href="' + base + enPath + '"></head>'), {status: response.status, headers});
      }
      return response;
    }
    return env.ASSETS.fetch(request);
  }
};