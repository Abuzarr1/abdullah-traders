# Abdullah Traders

Static website for **Abdullah Traders** (Lahore, Pakistan) — industrial procurement and sourcing for electrical, automation, hydraulic, piping, filtration, sensor, and tool components.

Built with plain HTML, CSS, and JavaScript (no build step).

**Live site:** https://abuzarr1.github.io/abdullah-traders/

## Project Structure

- `index.html` — Main landing page, request-for-quote (RFQ) form, and product catalog
- `404.html` — Fallback error page
- `css/style.css` — Site styles
- `js/config.js` — Business contact details, brands list, and form submission endpoint/key
- `js/products.js` — Product categories and product families rendered in the catalog
- `js/main.js` — Catalog filtering, quote row management, form validation, WhatsApp/copy helpers, and Web3Forms submission
- `favicon.svg` — Site icon
- `netlify.toml` — Optional Netlify configuration
- `robots.txt` — Search engine crawler rules

## Configuration

- **Business & form settings (`js/config.js`):** Update contact numbers, email, hours, location, and `brands`. For GitHub Pages or other static hosts, configure `formEndpoint` (`https://api.web3forms.com/submit`) and your Web3Forms `accessKey`. (Leave both empty if hosting on Netlify Forms.)
- **Product catalog (`js/products.js`):** Edit `window.CATEGORIES` and `window.PRODUCTS` to add, update, or remove product families.

## Local Preview

Run any static file server from the repository root, for example:

```zsh
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Deployment

Published with **GitHub Pages** from the `main` branch (`/ (root)`). Pushing changes to `main` automatically updates the live site.
