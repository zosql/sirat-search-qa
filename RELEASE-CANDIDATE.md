# Testimonial production release candidate (not deployed)

Frozen QA: 17bd3300c122c1ea2aa00bdb4fd502e244cb5b17
Production baseline and rollback: cba1bde6dcf1e253b86d2e4610f2d6225de2fedd

This branch is a staging package, NOT an environment to serve. The candidate homepage uses the existing production configuration verbatim, including production analytics. Do not deploy this branch to the QA website.

Transfer only index.html, sitemap.xml, testimonials/index.html, assets/testimonials.css, assets/testimonials.js, assets/testimonials-data.js, and the 39 assets/testimonials/ original files into the production repository following owner approval and a fresh main-head lease check. All homepage modifications are additive and reversible; removing the new mounts, two links and three asset tags exactly reconstructs the production baseline. No new analytics events or collection on the dedicated gallery. Existing gallery behaviour and original image blobs unchanged. 25 featured, 47 placements, 39 images. Prior functional acceptance predates latest gallery. Final visual acceptance, public publication clearance and production smoke tests remain open. No production promotion authorized. Broad Title Case standardization is a proposed separate change, not applied to existing frozen headings.

## Title Case standard · 15 Dec
Owner approved consistent Title Case treatment for Sirat Search headings, navigation labels, accordion and fieldset headings, section kickers and testimonial card titles. Display-only text updates; existing scripts, URLs, service definitions, prices, comparison-table content, source evidence and original image files preserved. Sentence-case body copy unchanged. No JibikaLinks changes in this Sirat Search release. Visual acceptance pending; production remains untouched.
