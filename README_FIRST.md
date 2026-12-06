# Real Capita — free local smart assistant (v3)

## Install
This is a merge-in update for the existing B2BRCG repository, not a standalone website. Copy everything inside `website-update/` into the repository root, replacing matching files. Retain original app.js, data.js, api.js, Google configuration, CSS, product images and GitHub Pages workflow. If you customized an HTML page, merge those changes before replacing it. Commit to main, let Pages deploy, and hard refresh. The included HTML entry files use a new version query for the updated assistant script. No API key, AI model, paid service, or additional hosting is needed. The assistant does not call an AI API. You may delete any old optional ai-backend folder from your own copy if you previously added it; it is not part of this ZIP.

Website: https://ia-mahim.github.io/B2BRCG/index.html

## Try the assistant
- Find a solar panel in 20k
- Solar panels under 20,000 taka
- Find batteries within ৳15,000
- Show products under 50k
- What about under 15k? (refines the previous search)
- Which one is cheaper? (uses the previous budget)
- Find solar panels with a total budget of 20k
- Show 2 pieces within 40k (after a product search)
- সোলার প্যানেল ২০ হাজার টাকার মধ্যে
- Help me start a business
- Track RCG-1002

The assistant searches actual records returned by the existing catalog adapter (`RC_API.getProducts({})`), with a fallback to original sample data. No new sample solar panels or invented inventory have been added. It recognizes common English amounts and selected Bengali product names and amount formats, not unrestricted Bengali conversation. A normal product budget filters unit price; business-planning, total-order or quantity requests filter minimum goods cost or requested quantity cost. It excludes unknown prices from budget results, shows MOQ and minimum goods cost, and warns when a matching unit price is affordable but the minimum order exceeds the budget. Prices are indicative, in BDT, and exclude shipping/customs/other expenses. Related results are labelled separately, not sold as exact matches. Only the first five results are displayed. Conversations reset when the page is reloaded or the reset button is pressed. No arbitrary general-purpose AI answers are provided; unsupported questions receive a short explanation of supported capabilities.

## Existing features preserved
All nine HTML pages, minimal homepage, standalone product page, RFQ workflow, buyer and admin dashboards, company profile, local shipment tracking, and floating assistant are included. The previous update README describes shipment management and its limitations. This remains a browser-local demo, not real shared shipment or account storage. Demo buyer: buyer@realcapita.demo / Buyer@123; demo admin: admin@realcapita.demo / Admin@123. Do not enter real confidential data.

## Verification
JavaScript syntax and isolated catalog-engine tests were checked with synthetic fixtures (not actual stock/prices). The live repository has not been modified and full merged browser testing remains necessary. The original website files required by this additive update are not included.
