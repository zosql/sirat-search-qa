# T-02 · Testimonial engineering | 2026-12-15
QA-only; production not authorised. Baseline main 742e05635f86bb8df773bf29f2410443c6a47085, index blob af85ebcdaf4b2cab5d3eb852a36e1e25ee5a9d19.
- Added nine service-card disclosure controls and dedicated testimonials/ route, shared scoped CSS, separate fixture data and reusable carousel.
- Existing revised shortlist slot counts: 01:2, 02:5, 03:2, 04:2, 05:1, 07:2, 08:3, 09A:1, 10:1 (19 total). No additional slots invented for 00, 06 or 09B.
- All fixtures intentionally non-customer placeholders. No private screenshots, excerpts, identities, source links or evidence IDs copied. Permission register was empty at inspection; actual content and production renderer are separate work.
- Automated precommit source checks: exact additive round-trip of original index; nine unique article insertion targets; QA mode and blank measurement preserved; all existing markup/scripts unmodified. No new analytics events or backend changes.
- Browser/render/keyboard/320px/zoom, Pages deployment, existing calculator/form smoke and event regression not yet verified. Do not mark these passed. Next: open QA main and testimonials route, run visual/interaction regression, then insert only cleared evidence and seek explicit release approval.
- Rollback: revert this commit or restore baseline main with normal Git workflow. Do not alter production.
