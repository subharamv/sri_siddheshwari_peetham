// 301 www.srisiddheshwaripeetham.com/* -> https://srisiddheshwaripeetham.com/*
// Path and query string are kept. Separate from the main site's Worker, so
// deploying one never touches the other.
//
//   npx wrangler deploy -c www-redirect/wrangler.jsonc

export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = 'https:';
    url.hostname = 'srisiddheshwaripeetham.com';
    return Response.redirect(url.toString(), 301);
  },
};
