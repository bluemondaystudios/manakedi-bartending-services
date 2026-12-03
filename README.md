# Manakedy Bartending Services – website

Static, one-page website for **Manakedy Bartending Services** (Makhado, Limpopo) –
*Any event, anytime, anywhere.* Domain: **manakedybartendingservices.co.za**

## Structure
```
index.html            – the whole site (hero, services, how it works, gallery, about, careers, booking)
assets/css/styles.css – styles
assets/js/main.js     – mobile menu, gallery filter + lightbox, booking form → WhatsApp
assets/img/           – optimised WebP photos, logo mark, favicon, social share image
robots.txt, sitemap.xml
```

No build step and no server code. Upload the files to any static host
(GitHub Pages, Netlify, Cloudflare Pages, or cPanel `public_html`).

Currently published with GitHub Pages from `main`. When the custom domain
`manakedybartendingservices.co.za` is ready, set it under **Settings → Pages →
Custom domain** (GitHub then adds the `CNAME` file) and add the DNS records.

## Booking form
The form doesn't need a backend: it builds a message from the fields and
opens WhatsApp to **071 636 8014** with the details filled in.
Change the number in `assets/js/main.js` (`WA_NUMBER`) and in the `wa.me` / `tel:` links in `index.html`.

## Preview locally
```
python3 -m http.server 8000
```
then open http://localhost:8000.

Some photos by Letsaka Studios.
