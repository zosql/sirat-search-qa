# Recruitment Philosopher | QA milestone 1
20 December 2026 IST. Synthetic fixtures only; do not promote to production.
Base QA commit 16a141d5dcb57b24b5653b67dde6fe92dfb8c1f3. Design system v1.3.
Public QA URL: /sirat-search-qa/blog/. Existing homepage and commercial code intentionally unchanged. No production analytics scripts. Noindex on every HTML page; noindex is not access control.
 
## Build
Python 3, no runtime dependencies. Run from repository root:
`python blog-build/build.py blog-build/fixtures/articles.json .build-output/blog`
Copy the QA image fixture from blog/assets/qa-visual/sample.png to blog-build/fixtures/assets/qa-visual/sample.png if not present. Only synthetic input permitted by QA status. Do not store private drafts, source Docs identifiers, register rows, tokens or customer evidence here. Output only reviewed public-safe fields. Note the builder intentionally rejects unsupported markup rather than silently losing content. No Docs export adapter connected yet.
 
## Workflow
Private Google Doc -> private Sheet register -> restricted export and preview -> owner approval -> public-safe HTML/assets snapshot -> QA -> reviewed production PR. Real Google Docs HTML ZIP mapping, owner approval credentials, private staging repository, mobile workflow, consent analytics and integration tests remain to implement/verify. Service anchors must be checked against live source before release; no real tracking, paid actions or customer submissions performed. Production sitemap candidate and llms candidate must be merged/approved (never overwrite existing content blindly). Root crawler policies unchanged.
 
## Test evidence
Local Python validation passed six negative cases (duplicate slug, unsafe link, script markup, absent image, invalid date, unpublished status), three QA metadata/no-tracker/hero checks and XML parse. Browser launch failed because Chromium executable was unavailable. No visual, screen reader, zoom, real-device, conversion or live Pages acceptance asserted. Owner approval required for production.
 
## Rollback
Revert the isolated QA commit or remove the added blog and blog-build paths. No existing production file altered.

## Owner decisions after milestone 1
Direct Publish is the owner's editorial approval: no mandatory preview or second click after initial platform release approval. Run automatic fail-closed validation and retain last known good on error. Private Google Docs integration is still not connected.
Manual first-publication date + original HTTPS link are paired fields; first date drives displayed date, archive, structured datePublished and RSS. Website publication remains separate operational metadata. No PDF or DOCX downloads. Browser-copy deterrent on reading surface, print stylesheet suppresses blog page content, citation link copying retained. Native public HTML and search index remain discoverable; these controls cannot prevent source viewing, scraping, screenshots or repository copies.
Rights notice: permission withheld for AI training, search and attributed citation permitted. robots-root-candidate.txt is not active; must merge at host root, not a project subdirectory. Host root repo lookup returned 404; no root change made. Google-Extended also limits grounding outside Google Search. No legal guarantee.
Static checks passed original-date/link validation, invalid URI rejection, schema and RSS dates, no download controls and print CSS presence. Browser interaction and live deployment still unverified.
