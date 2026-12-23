# Contributing

Thanks for helping keep this list accurate. You can suggest a platform, or a correction, with a pull request or an issue.

## What to include

Every suggestion must have:

1. **The submit page URL**, meaning the page where a maker adds or launches a product.
2. **Pricing**, with a link to the platform's own page that shows it. If the platform doesn't show a price, write "Unclear".
3. **How you checked the link type.** Open an existing listing, inspect the `<a>` tag that points to the product's own site, and tell us the listing URL and its `rel` value.
   - `Nofollow`: `rel` contains `nofollow`, `ugc` or `sponsored`.
   - `Dofollow`: the link goes straight to the product's site and `rel` has none of those.
   - `Unknown`: you couldn't inspect a listing, or the link goes through a redirect. Please don't guess.

If you run the platform, say so. That's fine.

## What gets closed

- Pull requests that only add paid or dead sites.
- Sites that are parked, redirect elsewhere or have closed submissions.
- Link-selling, link-swap and "we submit you to 100 directories" services.
- Affiliate links or URLs with tracking parameters.

## Making a pull request

1. Edit `data/platforms.json`. Don't edit `README.md` or anything generated in `docs/` by hand.
2. Add one object:

   ```json
   {
     "name": "Example",
     "url": "https://example.com",
     "category": "Launch platforms",
     "description": "One factual line about what it is",
     "pricing": "Free + paid boost",
     "price": "$20 to skip the queue",
     "link_type": "Unknown",
     "notes": "Account needed. Free queue is about 3 weeks",
     "last_checked": "2026-12-23"
   }
   ```

   - `category`: the exact heading of a section in the README.
   - `pricing`: `Free`, `Free + paid boost`, `Paid only` or `Unclear`.
   - `link_type`: `Dofollow`, `Nofollow` or `Unknown`.
   - `price`: leave it as `""` if there is nothing to show.
   - Position matters: inside a category, the more useful platforms come first. The script puts free ones above paid ones for you.
3. Run `node scripts/build-readme.js` (Node 18 or newer, nothing to install) and commit the changed files.
4. In the pull request, include the three things listed under "What to include".
