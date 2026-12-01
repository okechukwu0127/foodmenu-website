# Liberq website (v5 — clean dark design)

React 18 + Vite 5 + Lenis (smooth scroll). Plain CSS.

Motion: `src/lib/motion.js` fades/slides every `data-sa` element in and out with the scroll; `src/components/Sparkles.jsx` draws the sparkles; the hero phone (tilt, bounce, scroll-spin) is in `src/components/Top.jsx`; the pinned How-it-works section is `HowPinned` in `src/components/Story.jsx`.

## Run it
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production files in dist/
```

## Custom domain hosting

The existing public website at `https://liberq.co.uk` is managed by Terraform's
`dev` workspace, using CloudFront distribution `E3BUK683TBS4MR`
(`di8mnlsb0pyjn.cloudfront.net`). Its resource names still include `dev`.
`infra/terraform.tfvars` configures the root and `www` domains, the existing ACM
certificate in `us-east-1`, and the Route 53 hosted zone. Terraform manages A and
AAAA aliases for both names. A workspace with custom domains does not receive
the development `X-Robots-Tag: noindex, nofollow` header.

Running `./deploy.sh prod` creates a separate environment; it does not promote
this existing distribution or move the public domain. Plan that migration
explicitly before changing workspace domain assignments.

## Edit text
All copy is in `src/content.js`. Fields written as `{ restaurant: '…', partner: '…' }`
change with the "I run a restaurant / I want to earn" switch in the top bar.
Link straight to a view with `/#restaurants` or `/#partners`. Force a background look with `?look=aurora|dusk|noir`.

## Swap media
| What | File(s) | Where it's set |
|---|---|---|
| Hero phone recording | `public/assets/video/app-demo.mp4` + `.webm` | `hero.video` |
| Onboarding carousel (How it works, step 01) | `public/assets/screens/onboarding-1..3.webp` | `how.steps[0].screens` |
| AI waiter recording | `public/assets/video/ai-waiter.mp4` + `.webm` | `ai.video`; step timings in `ai.beats[].at` |
| Background looks | `public/assets/video/heroA/B/C` | `looks` |

## Forms
- **Join the beta** → `POST {VITE_API_BASE_URL}/api/v1/beta-testers` (foodMenuAPI identity-service).
- **Book a demo / Apply now** → `POST {VITE_API_BASE_URL}/api/v1/demo-requests` (saved as a WebsiteLead and emailed to `LEADS_NOTIFY_EMAIL` on the backend).
- Both forms are emailed to the team inbox set in the backend's `LEADS_NOTIFY_EMAIL`.
Copy `.env.example` to `.env` and fill in. Restart `npm run dev` after editing `.env`.

## Structure
```
src/content.js            all text, numbers and media paths
src/styles.css            colours, layout, motion
src/components/Top.jsx    nav + audience switch, hero (phone follows mouse & scroll)
src/components/Story.jsx  problem, how it works, brands, AI waiter
src/components/Dashboard.jsx
src/components/Bottom.jsx 06 calculators & plans, forms, footer
src/lib/api.js            beta + lead form calls
blog/_template.html       the blog's page template (see Blog below)
src/blog/blog.css, blog.js the blog's styles and its small script (no React)
```

## Blog (liberq.co.uk/blog)

Posts are written and published in the admin dashboard (foodMenuAdminUI); the
admin API renders each page into this site's bucket under `blog/`. This repo
owns how the blog looks:

- `blog/_template.html` is the page around every post and list. The API puts the
  page's title, description and share tags at `<!--blog:head-->` and the page at
  `<!--blog:main-->`; leave both markers in and don't add a title tag.
- `src/blog/blog.css` and `src/blog/blog.js` style it and add the small things
  (video on click, copy link, search, contents list, cookie choice).
- `vite.blog.config.js` builds the template on its own into `assets/blog/`
  (`npm run build` runs both builds). A deploy only adds blog assets and never
  deletes old ones, because published pages still point at them until the admin
  API rebuilds them with the new template, which it does on its own within
  about five minutes of a deploy.

To work on the design without the admin API's database, render a sample blog
into a build and open it:

```bash
npm run build
cd ../foodMenuAdminAPI && npm run blog:sample -- ../liberq-site/dist ../liberq-site/public/assets/img
cd ../liberq-site && npx vite preview      # http://localhost:4173/blog
```

The sample pages stay out of deploys: Terraform only uploads `blog/_template.html`
from `blog/`. For publishing, the admin API needs the `blog_publisher` IAM policy
(`terraform output -raw blog_publisher_policy_json`, pasted as the inline policy of the admin API's IAM user) and the bucket and distribution
ids (`terraform output s3_bucket`, `cloudfront_distribution_id`).
