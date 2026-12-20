# Recruitment Philosopher | QA milestone 3
20 December 2026 IST. Synthetic fixtures only. Do not promote fixtures to production.
Build: python blog-build/build.py blog-build/fixtures/articles.json blog
Design System v1.3; existing website and intake contracts are frozen.
Dates displayed as D Month YYYY; archives Month YYYY; machine values stay ISO.
AI crawlers/training permitted; prior restriction candidate retired, not deployed.
QA uses noindex and a local-only event queue following explicit analytics opt-in. No GA4 load in QA/test mode. Production mode shares the existing consent key, measurement and first-touch campaign schema. Events: page_view, article_engaged (30 visible consented seconds), article_cta_clicked, article_original_clicked, article_related_clicked, article_share_clicked (successful citation copy), article_search_used (no raw search). No order/revenue events. Existing actual confirmed lead schema is not changed.
Private publisher installation is delivered separately; owner-controlled queue and workflow require runtime authorisation and test. No live production or private source access from this repository.
Rollback via revert of scoped QA commit. Never replace production with QA tree. Browser/real Google export and Actions deployment evidence must be recorded separately.
