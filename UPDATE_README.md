# Real Capita B2B website — shipment tracking and product-page upgrade

This is an **additive update package**, not a standalone replacement of the complete repository. It is designed for the public IA-MAHIM/B2BRCG repository's existing HTML/CSS/JS frontend. The original repository's complete downloadable archive was unavailable in the working environment; the update uses the published source structure and API methods instead of reconstructing existing assets. Keep your existing `assets/images`, `assets/js/app.js`, `data.js`, `api.js`, `google-config.js`, original CSS, and GitHub workflow files.

## Install on GitHub
1. Back up your current repository (Code → Download ZIP, or commit your existing version).
2. Extract this update ZIP. Copy/merge its contents into your existing B2BRCG repository root. Overwrite the seven HTML entry files, and add `product.html`, `tracking.html`, `assets/css/rc-update.css`, `assets/js/rc-update.js`, and `assets/js/rc-update-config.js`.
3. Do NOT delete the old `assets` directory or GitHub workflow. This update depends on the old files. If you changed any HTML entry files manually, merge their custom changes before committing. The original application JavaScript is unchanged.
4. Commit to `main` using GitHub Desktop or Git; the existing Pages workflow should redeploy. Check Actions for success and open https://ia-mahim.github.io/B2BRCG/index.html . Hard-refresh to load the new files.

## New functions
- Minimal homepage: hero, six category shortcuts, featured products, compact three-link navigation and one floating assistant.
- Product details now use `product.html?id=RC-1001` (and equivalent IDs) rather than a product-detail popup. The detail page has product image, indicative price, MOQ, specifications, sourcing information, saved-product toggle, inline RFQ form, and related products. Existing catalog/quotation controls remain available.
- Shipment tracking: `tracking.html`, sample numbers RCG-1001 (international transit), RCG-1002 (Dhaka warehouse), RCG-1003 (out for delivery). The timeline includes confirmed order, China warehouse, international transit, customs, Dhaka warehouse, out for delivery and delivered.
- Admin creates shipment records with buyer email and purchase order reference, then records forward status changes, current location and notes. The history retains recorded timestamps. Buyer dashboard and sidebar include tracking links. Real buyer privacy requires backend enforcement; browser-side access controls are only illustrative.
- Chatbot: a working **local, rule-based support assistant** answers sourcing, quotation, registration and shipment questions, including the sample tracking numbers. One floating button opens it across pages. No external AI provider is connected by default. A future HTTPS endpoint can be configured in `assets/js/rc-update-config.js` (POST `{message}`, JSON reply `{reply}`). Do not place API keys in frontend files. Use a company-approved backend for AI, authorization, rate limits and data privacy; if cross-origin, configure CORS appropriately. The local assistant continues to work when the endpoint is unavailable.

## Test using the existing demo accounts
- Buyer: buyer@realcapita.demo / Buyer@123
- Admin: admin@realcapita.demo / Admin@123
- Sign in as admin, open Shipment management, update RCG-1002 to Out for delivery. Sign out and sign in as the demo buyer **in the same browser**, then track RCG-1002. The update should be visible. Create a new shipment for the demo buyer and repeat. A new purchase order reference is entered manually because this preview has no live purchase order system.
- All shipment records and existing demo records use browser localStorage, not shared data. A separate device will see its own sample records. Do not enter confidential or real customer information. Actual China-to-Bangladesh tracking needs verified data from staff or carrier/warehouse APIs. No real GPS, supplier API, secure user authentication or AI model is connected.
- For local testing use a static server in the full repository root (e.g. `python -m http.server 8000`), then open `http://localhost:8000/`. This gives consistent browser storage across pages. Public Pages deployment uses the same relative links.

## Production requirements to add to the SRS
- FR-26: display shipment records for authorized buyers, with tracking number, product, current location, lifecycle stage and last update.
- FR-27: authorized staff/admin shall create tracking records linked to confirmed purchase orders and record status/location updates with timestamps and audit history.
- FR-28: expose shipment lookup and tracking history through authenticated backend APIs; prevent cross-company access.
- FR-29: provide an AI-assisted sourcing/help interface, with verified tracking answers drawn only from authorized order data and an escalation path to human support.
- FR-30: display each product on a dedicated linkable detail page with MOQ, specifications and RFQ controls.
- NFR additions: supplier/carrier API outage handling; verified tracking freshness; authorization and auditability of status updates; chatbot data minimization, safe fallback and no fabricated tracking or pricing; responsive and accessible pages.

## Verification scope
The update is written against the public repository structure inspected during this task. JavaScript syntax and the nine HTML entry files were checked. Browser navigation was blocked by the test environment, so interactive and visual testing of the merged repository remains necessary. The actual full repository must still be merged and tested on GitHub Pages; this package does not itself publish to GitHub.
