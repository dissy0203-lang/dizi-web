# Dizi Keychain

A static storefront for Dizi Keychain digital NFC keychains. TapTags open a shareable profile with links, social accounts, contact details or a portfolio on compatible phones. Built with HTML, CSS, and vanilla JavaScript; no build step is required.

## Deploy on Vercel

1. Import `dissy0203-lang/dizi-web` in Vercel, or run `vercel` in this project directory.
2. Choose **Other** as the framework preset.
3. Leave the build command and output directory empty/default; `index.html` is in the project root.
4. Deploy. Vercel serves the static site and applies the security headers in `vercel.json`.

## Local preview

Open `index.html` in a browser, or run `python3 -m http.server 8000` from this directory.

## Before taking orders

This is a frontend demo. It does not process payments, personalize or encode NFC tags, create profiles, or submit newsletter signups. Connect a commerce/payment provider and the services that provision NFC tags and profiles before accepting customer orders or profile information. Product imagery and fonts currently load from Unsplash and Google Fonts.
