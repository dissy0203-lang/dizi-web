# Hearth & Handful

A static storefront built with HTML, CSS, and vanilla JavaScript. No build step or package installation is required.

## Deploy on Vercel

1. Import this GitHub repository (`dissy0203-lang/dizi-web`) in Vercel, or run `vercel` from this project directory.
2. Choose **Other** as the framework preset.
3. Leave the build command and output directory empty/default; the project root contains `index.html`.
4. Deploy. Vercel will serve the static files and apply the security headers in `vercel.json`.

After connecting GitHub, Vercel can create preview deployments for branches and production deployments from the configured production branch.

## Local preview

Open `index.html` in a browser, or serve the folder with any static file server, such as `python3 -m http.server 8000`.

## Before taking orders

This is a frontend demo. It does not process payments, create customer accounts, or submit newsletter signups. Connect a trusted commerce/payment provider and a mailing-list service before collecting customer information or orders. Product images and fonts are currently served by Unsplash and Google Fonts.
