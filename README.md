# LiXia — website concept

A preview build of the LiXia storefront (lixia.bd, Mohammadpur, Dhaka).

Static site with no build step. Open `index.html` through any static server.

- **Catalogue and prices:** `js/data.js`. Prices are placeholders, except the Sleep Balm (৳750).
- **Delivery fees and bKash number:** the `STORE` object in `js/data.js`.
- **Accounts, cart, wishlist, orders and reviews:** saved in the visitor's browser (`localStorage`) for this preview. A real backend is the next step.
- **Logo:** `js/logo.js` is a vector trace of the official logo files, with the shapes unchanged.

Built with vanilla HTML, CSS and JS. GSAP, ScrollTrigger, Flip and Lenis are self-hosted in `vendor/`.
