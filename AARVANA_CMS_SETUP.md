# Aarvana Estates — CMS upgrade (first integration release)
Baseline: project-revival-main ZIP, commit cd00bd1f4012149d0e11fc8cdad36df699fbac94.

## Existing features preserved
The original admin OAuth providers, role check, site_settings photo/video mode and MP4 link editor, and ProjectsManager CRUD are retained. The old settings editor is under Homepage Builder; the existing project editor is under Projects. The public page URLs, underlying layouts, source assets, original project content and navigation styling are retained. Existing project records are not rewritten. Dharkot remains on its original custom route with editable overlays, section order and supplemental sections. No new or fabricated property claims/images were inserted.

## Setup order (do not overwrite your repository)
1. Back up the Lovable Cloud database and note which Git branch is connected. Existing SQL schema must match the three original migrations.
2. In Lovable Cloud > Database > Manage > SQL editor, open and run the separately supplied AARVANA_CMS_SETUP.sql in a new query, once. All changes are additive and wrapped in a transaction. If it errors, stop and send the exact error; do not reset the database or rerun blindly.
3. In a clone of the existing repository on its connected branch, pull the latest code (fast-forward only). Run git status and ensure a clean working tree. Make a feature branch if desired. Run git apply --check "../AARVANA_CMS_Upgrade.patch", then git apply "../AARVANA_CMS_Upgrade.patch". No direct modification of Lovable-managed migrations, generated Supabase integrations or .env was made. The route tree is generated automatically by Vite as usual.
4. Install dependencies using the existing package manager. On Windows npm.cmd install or npx.cmd --yes npm@11 install (if npm has edgesOut errors). Preserve existing local environment variables; the supplied source ZIP intentionally excludes .env and is not a credential/config backup.
5. npm.cmd run dev; open /admin, use original Google/Lovable account. Email/password sign-in is an additional option if enabled by your Lovable auth project. Review new content drafts; existing public defaults remain until changed. Test locally before commit/push.
6. Review the diff, git add src AARVANA_CMS_SETUP.md, commit and push the connected branch (or open a PR). Do not force-push. The standalone SQL is not an automatic migration.
7. Verify Lovable sync, preview and publish only after testing.

## Implemented code
- Separate responsive sidebar dashboard (20 tabs), original forms preserved.
- Cloud published and draft CMS records, role-protected mutations, public filtered read RPC, activity records, admin email allowlisting (owner removal deliberately deferred).
- Homepage copy editor for original static JSX copy, hero upload URL/media picker, slideshow, ordering/hiding original sections, additional reusable content blocks.
- Existing project CRUD, draft duplication, reorder, upload-image selection, Dharkot original section and copy management, per-project extra sections, video, brochure, link/map, basic SEO and listing/menu/enquiry visibility.
- Gallery management with existing image records as starting defaults, image replacement, categories, captions, alt text, ordering and visibility.
- Cloud media library with file count progress, folder labels, search, URL copy, guarded deletion of unused uploaded assets; media bucket is public by design, never upload confidential files.
- Header links, automatic projects dropdown, logo, CTA, footer links, social links, contact fields, WhatsApp widget, scheduled popups, custom pages and legal page text, brand colours, homepage/project/custom page SEO, sitemap server handler, config JSON export.
- Existing enquiry form retains optional WhatsApp continuation, and now attempts cloud persistence via a consent/length validated RPC with a per-phone submission throttle. If database save fails, display error and offer direct WhatsApp link. Admin list, status, notes, CSV, contact actions and delete.
- Original privacy notice amended only to describe the new storage behavior; owner must review it before publishing.

## Known remaining items / limitations
This is not a fully verified final production CMS. Live schema execution, original login session, upload/delete/storage policies, RLS negative tests, enquiry submission, live publishing and second-device persistence were not exercised against the private Lovable project. No external repository was pushed. The original ZIP contained environment configuration; it was not included in the patch or updated source ZIP.
Some requested advanced features are partial: a full WYSIWYG/desktop-mobile draft preview; arbitrary layout blocks and rich text; dedicated structured editing for every original nested property field (some original constants/text remain); Dharkot as a database project row (legacy dedicated route maintained deliberately); universal slug redirects; per-project gallery editor (shared gallery module uses project slug); nested navigation beyond automatic projects dropdown; multiple contact entry lists; advanced per-page SEO and dynamic robots.txt; actual responsive image compression, upload byte progress, folder moves/rename and guaranteed media replacement; popup positions, sizes and device targeting; true maintenance mode (notice only); owner-managed administrator removal; fully managed database backup/restore; comprehensive spam/bot protection (per-phone throttle only); archival workflow and detailed audit of every media operation. Original text and photo editors are not a free-form design tool. Public bucket objects are intentionally available to anyone with their URL. Review legal copy, authorization settings, media handling and anti-spam requirements before production.
Original published public defaults are retained if the new CMS read fails. This also means previously public default content can appear during outages (not a mechanism for confidential content).
The CSS theme changes are additive; no live desktop/mobile browser visual regression run was performed.

## Test record
- TypeScript noEmit passed.
- Vitest: 21 tests passed in 5 files (original tests plus CMS merge, safe URLs and section ordering).
- Vite/Nitro production build succeeded using ZIP dependency versions available in the workspace; original Lovable auth package 1.3.0 verified against bun.lock integrity and installed for checks.
- Patch application was verified against an untouched extraction of the supplied ZIP.
- Additive SQL was compiled in an isolated PGlite PostgreSQL-compatible database with mock Supabase auth/storage schemas and the original three migrations. Verified draft isolation, publication, admin allowlist, non-admin write denial, anonymous enquiry read denial, consented enquiry insertion, missing-consent rejection, and media reference guard. This is not a test against the live Lovable database or its real storage API.

## Live acceptance checklist
- Existing owner logs in; a non-admin and signed-out session cannot mutate CMS, projects, enquiries or storage.
- Confirm original hero mode and old Add/Edit/Delete/View Page controls work.
- Add one clearly labeled temporary project, create a draft and publish; check menu, homepage and enquiry form in incognito. Unpublish and verify it disappears.
- Change a harmless heading, save draft (public unaffected), publish (public updated), then restore.
- Upload test JPG, MP4 and PDF; select them from Media Library in a content field. Verify a referenced file cannot be deleted. Remove references, delete test upload.
- Test consented non-confidential enquiry and status, CSV, rate throttle; remove test record. Verify anon cannot read enquiries.
- Enable a test popup, check schedule, dismissal, then disable; toggle WhatsApp and social link.
- Verify sitemap and custom page; test mobile layout. Test both normal outage fallback and published-state behavior.
- Confirm existing privacy disclosures accurately describe storage and contact process. Only then publish publicly.
