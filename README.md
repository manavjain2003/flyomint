This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## CMS integration (flyomint-cms)

All marketing/content on this site is managed in [flyomint-cms](https://github.com/manavjain2003/flyomint-cms) and read through its public API
(`/api/public`). The booking flow (search, booking, payment, login) still uses the booking backend and is unchanged.

### Setup

1. Run the CMS server (`flyomint-cms/server`, default port 5000). On first start it creates the admin user, templates, guides, pages and menus.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_CMS_API_URL` (e.g. `http://localhost:5000/api/public`) and `NEXT_PUBLIC_SITE_URL`.
3. `npm run dev`.

The website does not cache CMS data: every request reads from the CMS, so admin changes appear on the next page load. If the CMS is unreachable the home page falls back to the search box only and content pages show an error page rather than a broken one.

### What is driven by the CMS

| Area | Where |
| --- | --- |
| Logo, favicon, site name, header phone, sticky header, sign-in button | `Navbar`, `app/layout.tsx` |
| Top offer strip, announcement bar, popups, cookie banner, WhatsApp/call buttons, maintenance mode | `app/layout.tsx`, `components/cms/*` |
| Footer (contact, social, footer menu, popular routes / airlines / destinations, payment and certificate logos, app links, SEO text, copyright) | `components/layout/Footer.tsx` |
| Home sections: banners (slider), airline partner logos (in the trust badges section), popular routes (click = flight search), cheapest deals, live offers (copy code), airline logos, why choose us, trust badges, destinations, blog posts, testimonials, FAQs, newsletter, app links. Order, headings and on/off flags come from the CMS | `app/page.tsx` |
| Search box rules (trip types, passenger limits, cabins, special fares, defaults, popular cities, placeholders, errors) | `components/home/Home.tsx` |
| Banners for the domestic, international and offers positions; "Offers page" flight deals | `app/components/cms/RoutePages.tsx`, `app/offers` |
| Travel guides | `app/guides` |
| Blog, offers, airlines, destinations, domestic and international flight routes (listing and detail pages) | `app/blog`, `app/offers`, `app/airlines`, `app/destinations`, `app/domestic-flights`, `app/international-flights` |
| About, privacy, terms, disclaimer, refund, special-fare pages | `app/[slug]` (see `app/lib/cms/pages.ts`) |
| Help center, contact page + enquiry form, FAQs, newsletter (+ confirm/unsubscribe) | `app/help-center`, `app/contact-us`, `app/faqs`, `app/newsletter` |
| SEO (titles, canonical, Open Graph, JSON-LD), sitemap.xml, robots.txt, 301/302 redirects, GA/GTM/Pixel + custom scripts | `app/lib/cms/seo.ts`, `app/sitemap.xml`, `app/robots.txt`, `proxy.ts`, `components/cms/Analytics.tsx` |
| Draft preview (`?preview=<token>` links from the CMS) | guides, info pages, and blog, offer, airline, destination and route detail pages |
| Banner click analytics sent to the CMS (`/track`) | `components/home/BannerSlider.tsx` |

The header keeps the app's own links (Search, My Trips, Support); the CMS "Navigation" menus only drive the footer.
`sitemap.xml` is served as the CMS generates it. CMS links (banners, popups, menus) should point to pages that exist
(`/`, `/offers`, `/blog`, `/help-center`, `/contact-us`, `/faqs`, `/guides`, `/about-us`, ...). Old URLs (`/support`, `/contact`, `/about`, ...) redirect permanently.

### Why something in the CMS may not show on the site

- **Status** must be *Published* for routes, destinations, offers, blogs and guides (new routes, destinations and offers are published by default), and **Active** must be ticked.
- **Popular / Featured** flags choose the items for the home page and footer lists (Popular airlines, Popular destinations, Featured routes). If nothing is flagged yet, the latest live items are shown instead.
- **Deals** need "Home page" ticked under *Show the deal on*, and today must be inside their start/end date.
- **FAQs** need "Home" ticked under *Show the FAQ on* to appear in the home page FAQ section.
- If the CMS is unreachable (wrong `NEXT_PUBLIC_CMS_API_URL`, or no response within 8 seconds) the home page falls back to the search box only.
