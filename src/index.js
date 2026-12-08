export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/site.html" && url.searchParams.has("id")) {
      const response = await env.ASSETS.fetch(new Request(new URL("/sites.json", url.origin)));
      if (response.ok) {
        const sites = await response.json();
        const site = sites.find(item => String(item.id) === url.searchParams.get("id"));
        if (site && site.slug) {
          return Response.redirect(new URL("/sites/" + encodeURIComponent(site.slug) + "/", url.origin), 301);
        }
      }
    }

    if (url.pathname === "/sitemap.xml") {
      return new Response("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/faucet-guide.html</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/free-crypto.html</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/about.html</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/disclosure.html</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/privacy.html</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/contact.html</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/litepick/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/polpick/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/bnbpick/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/solpick/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/suipick/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/tonpick/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/tronpick/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/freearb/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/dogepick/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/bitpick/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/bchpick/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/freetrump/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/freeshib/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/freebnb/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/freetoncoin/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/freetron/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/usdpick/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/freebtcco/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/freeeth/</loc></url>\n  <url><loc>https://cryptofaucet-guide.hadadd0680.workers.dev/sites/dogedrop/</loc></url>\n</urlset>\n", {
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=300"
        }
      });
    }

    if (url.pathname === "/robots.txt") {
      return new Response("User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /admin.js\nSitemap: https://cryptofaucet-guide.hadadd0680.workers.dev/sitemap.xml\n", {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=300"
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
