# Changelog

All notable changes to TruLoad Frontend will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.5.0](https://github.com/Bengo-Hub/truload-frontend/compare/v1.4.0...v1.5.0) (2026-12-17)


### Features

* **auth:** offline PIN unlock (Tier 2, opt-in, encrypt-at-rest) ([4c7ddd5](https://github.com/Bengo-Hub/truload-frontend/commit/4c7ddd56e3e31baf41ee21213aaae7b1243b1110))
* **invoices:** capture missing driver National ID inline from Generate Invoice ([913ae32](https://github.com/Bengo-Hub/truload-frontend/commit/913ae3212b756bc66db7ec060209f0d33191cd59))
* **invoices:** capture missing driver National ID inline from Generate Invoice ([1e5df72](https://github.com/Bengo-Hub/truload-frontend/commit/1e5df729e40f69961a49fd7e81726b1e47c665b3))
* **offline:** background sync — resume queue without reopening the app ([a9dcbf4](https://github.com/Bengo-Hub/truload-frontend/commit/a9dcbf4961461ac197a81534da267bf79fa0eec3))
* **offline:** parity-validated offline compliance engine ([231e16c](https://github.com/Bengo-Hub/truload-frontend/commit/231e16c5739eb4f30e99bb3282fb0b1b5779adf3))
* **offline:** parity-validated provisional charges (fee port) ([c90ef7f](https://github.com/Bengo-Hub/truload-frontend/commit/c90ef7f9da9690919afba76bdee354b1c4202344))
* **offline:** send clientLocalId on weighing capture (Phase 4a) ([10c3ffc](https://github.com/Bengo-Hub/truload-frontend/commit/10c3ffc161837cfe9fbdbc9e74bb592a736db4cc))
* **offline:** shared offline/sync ribbon wired to the Dexie queue ([c005ad1](https://github.com/Bengo-Hub/truload-frontend/commit/c005ad16647f6ab8f12ed29632e2ea552399c3b4))
* **offline:** sync engine replays weighing create + capture-weights ([a7fdd7d](https://github.com/Bengo-Hub/truload-frontend/commit/a7fdd7d219932657105a8bd6267218b95f566b42))
* **offline:** sync-status + dead-letter review UI (Phase 4b) ([c7dbcb9](https://github.com/Bengo-Hub/truload-frontend/commit/c7dbcb9b6b02ccd0c935da656c589ae47cca17ba))
* **offline:** wire validated compliance engine into weighing capture ([391e28f](https://github.com/Bengo-Hub/truload-frontend/commit/391e28f61dc8f20b94c4712b6590c003ee02b12b))
* **offline:** workflow Dexie stores + dependency-ordered sync engine (Phase 2-3) ([9dc58ac](https://github.com/Bengo-Hub/truload-frontend/commit/9dc58ac9e5f672e5daff6a22c167254605121cdd))
* **organizations:** adopt CountrySelect + PhoneInputField (Controller-wrapped) ([b73f39c](https://github.com/Bengo-Hub/truload-frontend/commit/b73f39caaf7d580a0f11e98a257a785691eebac4))
* out of court settlement signing, saved signatures, gross vs axle overload split ([9af47f5](https://github.com/Bengo-Hub/truload-frontend/commit/9af47f596a2755eb922806c001612eaac7d07632))
* owner-absent settlements, driver who is the owner, and a working station switcher ([5fcf2e3](https://github.com/Bengo-Hub/truload-frontend/commit/5fcf2e309d801646b74ebad1364de32d61eb9d11))
* **reports,documents,stations:** orderable report columns, share button, station filter by role ([a8fc515](https://github.com/Bengo-Hub/truload-frontend/commit/a8fc51594e09a8f662976b73e2890dcc07847f2e))
* **tariffs:** add Bill To selector for third-party client billing ([e8bf635](https://github.com/Bengo-Hub/truload-frontend/commit/e8bf6358ce00f3526a40e3383297534961accdeb))
* **tariffs:** add cargo type and minimum charge fields to rule form ([a1c8a73](https://github.com/Bengo-Hub/truload-frontend/commit/a1c8a7304735e9b4fb9a7048c9baeeef34f2c789))
* **tickets:** "Awaiting Final Capture" state filter for unfinished auto records ([05268d3](https://github.com/Bengo-Hub/truload-frontend/commit/05268d38e2ddcddd7e896d4b7e56369505ee8a2c))
* **ui:** add a Documents tab to the case page ([0fc35ee](https://github.com/Bengo-Hub/truload-frontend/commit/0fc35ee8c384e7a1df05a1f3e5f537abaaed7cd8))
* **weighing:** ask for a field station while headquarters is selected ([5f63622](https://github.com/Bengo-Hub/truload-frontend/commit/5f636221864233736fbfb27579e0fdcaa86bf410))
* **weighing:** share more setup with TruConnect and type check in CI ([5c10e10](https://github.com/Bengo-Hub/truload-frontend/commit/5c10e104ec795cbbfbc01a93f82731b12507cd2a))
* **weighing:** share setup with TruConnect and report commercial axle captures ([2d7d463](https://github.com/Bengo-Hub/truload-frontend/commit/2d7d4633e93277af442bca3c96d43624a68e426c))


### Bug Fixes

* **auth,loading:** sessions renew again, and tenant domains serve static files ([ce8f0c5](https://github.com/Bengo-Hub/truload-frontend/commit/ce8f0c5b56b1adbb023df930dc69a01a2f769cd4))
* **auth:** preserve session offline instead of bouncing to login ([5568502](https://github.com/Bengo-Hub/truload-frontend/commit/55685020ac3651c015f09267799a091e4ead6ecf))
* **cases,filters:** case documents open again; System Admins see every station ([fd49596](https://github.com/Bengo-Hub/truload-frontend/commit/fd4959632ab65b0b298b87402b003371fab315cf))
* clear every type error so tsc passes ([3ec22bf](https://github.com/Bengo-Hub/truload-frontend/commit/3ec22bf5db46260c6acf0ba8b16e30ef5929e573))
* **dashboard,reports:** System Admins start on all stations and can switch ([467a0a4](https://github.com/Bengo-Hub/truload-frontend/commit/467a0a4b33dd4e16be4a2c0a13c5a414d574386c))
* **deps:** patched releases of next, axios, ws and postcss within their major versions ([09439a7](https://github.com/Bengo-Hub/truload-frontend/commit/09439a77afc2a39c34cdacf874c68a138f82ac62))
* **payments:** open eCitizen payment page directly (remove checkout modal) ([f4b9522](https://github.com/Bengo-Hub/truload-frontend/commit/f4b9522cc29e18e54acaa3a0275ceb31bdae2981))
* route server-side subscription proxy calls via in-cluster DNS ([504d989](https://github.com/Bengo-Hub/truload-frontend/commit/504d989b7bdfd5ef1a29a79335da1d7556f3041f))
* **secrets:** seal truload-frontend-env instead of applying it each deploy ([5d922ac](https://github.com/Bengo-Hub/truload-frontend/commit/5d922acc21df8913193cc253020e86053b9311e9))
* **truload-ui:** correct permissions endpoint, tenant-scope accounts list, add remote backup destination form ([fc4ba63](https://github.com/Bengo-Hub/truload-frontend/commit/fc4ba63363bbdbaa9e4bdbc7ef7121a9d9a3d41a))
* **truload-ui:** hide Generate Invoice when pending exists, role-perm/shift CRUD, receipt path + void fields, wire orphan endpoints ([41d2c69](https://github.com/Bengo-Hub/truload-frontend/commit/41d2c698f1fb6af0ac8498aa5b163b2d048f22f5))
* **ui:** make Reconcile modal responsive — bigger, scrollable, column layout ([665611d](https://github.com/Bengo-Hub/truload-frontend/commit/665611d0b4ecd719d5c4ca2d92280ec47f5644c5))
* **weighing:** sync details with TruConnect only when Next is pressed ([dfde894](https://github.com/Bengo-Hub/truload-frontend/commit/dfde8947d71fb9a2772ebbb11a62b5dc49091f4c))

## [1.4.0](https://github.com/Bengo-Hub/truload-frontend/compare/v1.3.0...v1.4.0) (2026-06-07)


### Features

* add AppUrl field to Organization CRUD UI ([b40669a](https://github.com/Bengo-Hub/truload-frontend/commit/b40669a687b893454ca5648d7b35b3751373017c))
* **cases,docs:** preview-first documents, restore weight-ticket button, modern case-detail redesign ([aacf39e](https://github.com/Bengo-Hub/truload-frontend/commit/aacf39e9da5dceff35bd47415123c5b7ce0d8b3c))
* **cases:** View Prohibition Order button (preview) on case overview ([00f7bff](https://github.com/Bengo-Hub/truload-frontend/commit/00f7bff61f86817a386156ca7efed997065ced92))
* commercial capture step — entity selectors, modal wiring, weighingScaleType ([3a73632](https://github.com/Bengo-Hub/truload-frontend/commit/3a736320bb8ed2a3331ff9f02eee199bb145d051))
* **commercial-weighing:** GAP-1, BUG-2, QD-1, NOTIF-1, SIDEBAR-1, INTEGRATIONS-1 frontend ([cb202f9](https://github.com/Bengo-Hub/truload-frontend/commit/cb202f9e79f7e3b173103c0916d40f7e98c4d5c1))
* **commercial:** two-pass resume flow, billing page fix, and subscription 402 redirect ([13a28d3](https://github.com/Bengo-Hub/truload-frontend/commit/13a28d3ff90b7f48e9a2ac61a28adc6ce5fe2bed))
* **dashboard:** rename card to Total Weighings, axle tolerance UI, hostname middleware ([7875e94](https://github.com/Bengo-Hub/truload-frontend/commit/7875e9468b9312a3a5ddfdcd44c57ef46edd0397))
* driver form shows transporter selector + CreateDriverRequest.transporterId ([9a07e61](https://github.com/Bengo-Hub/truload-frontend/commit/9a07e61f684bb4c36cc0aca28495a5754f022ab8))
* multi-currency dashboard — all money stats/charts now respect selected currency and KES/USD act split ([33038ef](https://github.com/Bengo-Hub/truload-frontend/commit/33038efa5f740b05e27c44c0f47a595c2cfbaa50))
* **notifications,auth:** Invoice Paid workflow toggle + return-URL on auth redirect ([e1d0c71](https://github.com/Bengo-Hub/truload-frontend/commit/e1d0c71ccb43ac7c6045ccbe15aeb5de43a81913))
* **notifications:** add notifications config page, update API client, and domain changes ([8efb558](https://github.com/Bengo-Hub/truload-frontend/commit/8efb558aff915a8c54a76cfe56c3338bfffd57f6))
* **notifications:** add SMTP config form to Email tab ([0e003ce](https://github.com/Bengo-Hub/truload-frontend/commit/0e003ce682d4b40699fd9ead3a576b4ab5c24e56))
* **notifications:** revamp settings page — modern responsive layout ([066cc59](https://github.com/Bengo-Hub/truload-frontend/commit/066cc5916dbca2498c56a0d2d688b2594c0a45f3))
* **notifications:** workflow group default recipients + per-workflow CC UI ([a77ab0a](https://github.com/Bengo-Hub/truload-frontend/commit/a77ab0a3635aa91d00363e71eec0f9c42cbbfcf6))
* **org:** add structured address fields to org form and types ([463ef4c](https://github.com/Bengo-Hub/truload-frontend/commit/463ef4cca62370e8cd40c0cd4bee85539a4b82e5))
* platform pages removal, hard delete, integrations refactor, tenant scoping ([2ce8447](https://github.com/Bengo-Hub/truload-frontend/commit/2ce844732aab9cee17c92b3cadf92fecbc789a7b))
* **portal:** PORTAL-1 — subscription-aware UI gates and history limit banner ([b444324](https://github.com/Bengo-Hub/truload-frontend/commit/b4443247163efad3f9fb545b67be3d7bdd52b43f))
* **portal:** team management UI, bulk ZIP download, bulk vehicle CSV import ([c2dc049](https://github.com/Bengo-Hub/truload-frontend/commit/c2dc049519a52dce6d34686820fc76d5165d1ace))
* **pwa:** add PWA update detection, dynamic manifest, safe-area layout, expiry-first auth hydration ([1004ec6](https://github.com/Bengo-Hub/truload-frontend/commit/1004ec64dbe2c5ba7b82dbda540bb0c2aa88b3ac))
* **settings:** responsive sidebar nav replacing broken dynamic grid tabs ([715a158](https://github.com/Bengo-Hub/truload-frontend/commit/715a1583fee6bd69c3a03014ebc19a20b87b4bd4))
* **subscription:** add isServiceCharge/isDemo bypass + bump shared-ui-lib to v0.1.10 ([0f37912](https://github.com/Bengo-Hub/truload-frontend/commit/0f3791248f507b37f6bd02816bda69a2e1ab6139))
* **webauthn:** add biometric fingerprint login to truload-frontend ([218c1e0](https://github.com/Bengo-Hub/truload-frontend/commit/218c1e0beb280a4f6065ac58915a1e0ffbf09c53))


### Bug Fixes

* **auth:** exclude all /auth/ endpoints from tenant routing headers ([0d28ac5](https://github.com/Bengo-Hub/truload-frontend/commit/0d28ac545c74cfa2a05c745ea95f7dadbf6117b6))
* **biometric:** normalize snake_case token response from WebAuthn authenticate ([4bc6e7e](https://github.com/Bengo-Hub/truload-frontend/commit/4bc6e7e2f539d323c55d4ad4160e32c400be5c60))
* **documents:** preview case documents instead of force-downloading ([#16](https://github.com/Bengo-Hub/truload-frontend/issues/16)) ([24bde7e](https://github.com/Bengo-Hub/truload-frontend/commit/24bde7ea2ce25595a1879720d2889502fb0a10b8))
* **email:** normalize recipient inputs (comma + line-by-line) to one shape ([829ff9e](https://github.com/Bengo-Hub/truload-frontend/commit/829ff9e5f09ec7de9fb15dc8c7d1ba32974ef1f4))
* enforce fetch roles and permissions by use case ([e0b9177](https://github.com/Bengo-Hub/truload-frontend/commit/e0b91772a203add25bc99727ad37a959351a7e76))
* **integrations:** remove redundant AppShell wrapper and notification channels tab ([44e28d5](https://github.com/Bengo-Hub/truload-frontend/commit/44e28d51a3d698f59800a1e0d01939f6eb433e44))
* **multi-tenant:** send X-Org-Slug header for superusers based on URL context ([f78930e](https://github.com/Bengo-Hub/truload-frontend/commit/f78930e63608e6c2ce7d98d8733f13b7e0677856))
* Overview Revenue stat now sourced from receipts (collected) not weighing transaction fees (assessed) ([4f0f899](https://github.com/Bengo-Hub/truload-frontend/commit/4f0f89998649aa056df9901cf3c928fa18d4277f))
* **payments,cases,drivers:** payment result page, case drawer + escalation chooser, driver ID + prefill ([#15](https://github.com/Bengo-Hub/truload-frontend/issues/15)) ([d6243bb](https://github.com/Bengo-Hub/truload-frontend/commit/d6243bb1a393331213d896e0c53d0c39c0d34c66))
* **payments:** reconcile alternate refs, eCitizen redirect mode, driver ID enforcement, payment settings UI ([607831c](https://github.com/Bengo-Hub/truload-frontend/commit/607831c9a4024446a1d799311ae36ef4c80a8af1))
* proper permission mapping for users ([9f34162](https://github.com/Bengo-Hub/truload-frontend/commit/9f3416288954379b272f20bc86dc88af8d5981da))
* **proxy:** add kuraweightest.masterspace.co.ke to hostname-slug map ([b516b85](https://github.com/Bengo-Hub/truload-frontend/commit/b516b858988df1b8e860c0ac74944e9eb6874964))
* **proxy:** merge hostname slug injection into proxy.ts, remove conflicting middleware.ts ([f20222a](https://github.com/Bengo-Hub/truload-frontend/commit/f20222a915b20d815ff5093182105c3527eb91c2))
* **reconcile:** add editable M-Pesa ref field, cap amount at invoice total ([767e891](https://github.com/Bengo-Hub/truload-frontend/commit/767e891714b1705e4413622853a101946bb98698))
* regenerate pnpm lockfile + add subscription banner and layout gating ([f2d0b58](https://github.com/Bengo-Hub/truload-frontend/commit/f2d0b58516d64d66fb2e8201965ccde1c0ff574e))
* replace email provider config tab with integration status + test button ([752a55a](https://github.com/Bengo-Hub/truload-frontend/commit/752a55af4851f3576bc462cd4f3ea697d7e6d53e))
* replace useCanDelete with domain permissions in tenant pages ([5ed60a7](https://github.com/Bengo-Hub/truload-frontend/commit/5ed60a7bbacad2a142efceb2254c28e0efcc0874))
* restore formatKES in FinancialTab — explicit KES stat cards need KES formatter not selectedCurrency ([5d5e55b](https://github.com/Bengo-Hub/truload-frontend/commit/5d5e55bebe8011b76797ed8a238984dab17c4f31))
* **ui:** remove duplicate notifications provider tab, format processing time, remove repo link ([3730d7a](https://github.com/Bengo-Hub/truload-frontend/commit/3730d7a17b130426d05a8dfb8ed3daf3393c96b0))
* wire API vehicle makes to dropdown and make it searchable ([60f8bd3](https://github.com/Bengo-Hub/truload-frontend/commit/60f8bd38fbe10e2cc3710ebe7d6fe2f78b605e2b))

## [1.3.0](https://github.com/Bengo-Hub/truload-frontend/compare/v1.2.0...v1.3.0) (2026-04-22)


### Features

* billing page, manual reconcile dialog, commercial payment integration ([569b4d9](https://github.com/Bengo-Hub/truload-frontend/commit/569b4d9fe27f69d79a1602005b3608a7b28e01d6))
* **commercial:** commercial mode UI gating, ticket drawer, filters, and settings tab ([e6b6ae7](https://github.com/Bengo-Hub/truload-frontend/commit/e6b6ae7450f06ad570cd64bd129b62a31bb7e81f))
* sheet drawer pattern for all detail views + commercial weighing stepper ([e059905](https://github.com/Bengo-Hub/truload-frontend/commit/e05990510ff0e19e24f8bb150b31cfb6a9c9eae0))
* tare register UI, tolerance settings page, commercial sidebar entries ([015b27c](https://github.com/Bengo-Hub/truload-frontend/commit/015b27c307a604b9680dabfd15b31074fda4ba10))


### Bug Fixes

* **ci:** sync pnpm-lock.yaml with @bengo-hub/shared-ui-lib dependency ([056b677](https://github.com/Bengo-Hub/truload-frontend/commit/056b677c5678c9d6356a49f76a489969635f10af))
* **commercial:** show drivers, cargo-types, and origins/destinations tabs in commercial mode ([0c55006](https://github.com/Bengo-Hub/truload-frontend/commit/0c55006be329a1ae86f81f563a6f8e2c56144b16))

## [1.2.0](https://github.com/Bengo-Hub/truload-frontend/compare/v1.1.0...v1.2.0) (2026-04-17)


### Features

* add commercial dashboard, ticket views, and transporter portal ([a390496](https://github.com/Bengo-Hub/truload-frontend/commit/a390496bc69d8c07ea14328568fb18b7a683224c))

## [1.1.0](https://github.com/Bengo-Hub/truload-frontend/compare/v1.0.0...v1.1.0) (2026-04-15)


### Features

* **rbac:** gate destructive delete UI behind platform superuser ([f984237](https://github.com/Bengo-Hub/truload-frontend/commit/f9842374629729ee6c9dc99bd9f83c3d014618df))

## 1.0.0 (2026-04-14)


### Features

* Add case financial summary and third-party integration management UI ([9338f5f](https://github.com/Bengo-Hub/truload-frontend/commit/9338f5f264405256231fc97caaf853ba6c8df1f8))
* add GitHub Actions deployment workflow ([06d31dd](https://github.com/Bengo-Hub/truload-frontend/commit/06d31dda9493a51ae70946e771626bd8eba07ffe))
* **admin:** move security/backup/audit from platform to tenant ([31ee63e](https://github.com/Bengo-Hub/truload-frontend/commit/31ee63e98620d25a5c357deed20ba54664f97697))
* **analytics:** add AI query export functionality ([e0d27e9](https://github.com/Bengo-Hub/truload-frontend/commit/e0d27e990569aad0034b4d8e8c4334f1482fd849))
* auth pages ([6a0c9aa](https://github.com/Bengo-Hub/truload-frontend/commit/6a0c9aafaea57fe8825e5f4baf9c8befa65e0978))
* BI & AI Reports and Analytics ([cb2a908](https://github.com/Bengo-Hub/truload-frontend/commit/cb2a908d63571eae762d4aa826c7f8509b06a9df))
* case management UI improvements - warrants, diary, parties, responsiveness ([10c9f1d](https://github.com/Bengo-Hub/truload-frontend/commit/10c9f1dc6cecd130e48b66a546c51b6d8cb50dae))
* case-register ([bc6428b](https://github.com/Bengo-Hub/truload-frontend/commit/bc6428b6ac00f041270f9d94dd5aae4975ab4c16))
* conviction history ladder display + habitual offenders report ([3ed9c8c](https://github.com/Bengo-Hub/truload-frontend/commit/3ed9c8c333dde4cb8d064c7f846ac5dc7f242295))
* enhance weighing workflow and vehicle management ([7d04452](https://github.com/Bengo-Hub/truload-frontend/commit/7d044525b3e76bd50dd608c372ab4a47b2acd2b3))
* frontend org slug based routing ([ea8350f](https://github.com/Bengo-Hub/truload-frontend/commit/ea8350fb400c16e5e18b7fd9a1301c3060e48c01))
* implement weighing capture location dropdowns and version display ([0791ce9](https://github.com/Bengo-Hub/truload-frontend/commit/0791ce9e31cc62558d51e98ac9342bf35e6e2e9b))
* modular base provisioning ([1d52093](https://github.com/Bengo-Hub/truload-frontend/commit/1d52093d93df20fec14a91825ecdedbc97560207))
* polish features, ui refining ([75063d0](https://github.com/Bengo-Hub/truload-frontend/commit/75063d0cc5029c57d59b1c29903ad1f1678a69fd))
* pwa ([bdedb39](https://github.com/Bengo-Hub/truload-frontend/commit/bdedb3901cd9b4cf9bb9daca74b229cf30ad13b5))
* real-time signalr feature ([24726c9](https://github.com/Bengo-Hub/truload-frontend/commit/24726c9555c44f61eacbaed9fa1c09bcdd6039e5))
* redesign vehicle information card and fix WebSocket priority ([a52dbce](https://github.com/Bengo-Hub/truload-frontend/commit/a52dbce5b6cd53fbe90597f35faa0bb198f4f815))
* replace TreasuryCheckoutDialog redirect with iframe embed pattern ([8439f31](https://github.com/Bengo-Hub/truload-frontend/commit/8439f31881350fdf8ef61e883f4399b478d423f6))
* skip devENV.yml in CI/CD and update API domain ([98a9ddd](https://github.com/Bengo-Hub/truload-frontend/commit/98a9ddd870a52f93359d1f57051f792cbd3fd462))
* update plan for DA integration ([c34f549](https://github.com/Bengo-Hub/truload-frontend/commit/c34f549e2f5d739bdb66584217a28693e62dd067))
* wait for ArgoCD sync before health check ([86281f8](https://github.com/Bengo-Hub/truload-frontend/commit/86281f88309823f7d84fdd13ac34206b84f03e92))
* weghing location features ([83edee8](https://github.com/Bengo-Hub/truload-frontend/commit/83edee83bd6e1c7308c9ed15aa8097782c56f437))
* weighing workflows and screens ([5d8359f](https://github.com/Bengo-Hub/truload-frontend/commit/5d8359f8916629f04e48f3969c51a055f2baf537))
* **weighing:** add yard management and enhanced weighing features ([2689a0f](https://github.com/Bengo-Hub/truload-frontend/commit/2689a0f0818f9bffb5862758571bea6969be2415))


### Bug Fixes

* ac let const error ([e45dedf](https://github.com/Bengo-Hub/truload-frontend/commit/e45dedf1f59b41e71881937308ba2ffe33151f52))
* ac let const error ([fcb2013](https://github.com/Bengo-Hub/truload-frontend/commit/fcb2013fb819f3839f582b1905b470f93ff62522))
* align deployment workflow with erp-ui pattern ([58e3c2d](https://github.com/Bengo-Hub/truload-frontend/commit/58e3c2d87ded8eb71c221b7ee681b7be926acda5))
* always notify middleware of axle captures for MCGS cumulative tracking ([37b2dc0](https://github.com/Bengo-Hub/truload-frontend/commit/37b2dc08bee037d4c4d751f1c445f76f97df7b55))
* auth flow ([e76be60](https://github.com/Bengo-Hub/truload-frontend/commit/e76be60767ec1660eb662136574cb190286feb9f))
* auto-retry deploy when secrets just synced + remove GIT_SECRET debug check ([2b5cf1f](https://github.com/Bengo-Hub/truload-frontend/commit/2b5cf1f7b0c840ce8eaa3814b306f5d1c93426c8))
* backup schedules ([6f20ee5](https://github.com/Bengo-Hub/truload-frontend/commit/6f20ee582471c7d1e2f47035076ab6692c3e58df))
* build issues ([22f2da7](https://github.com/Bengo-Hub/truload-frontend/commit/22f2da749d9c839cdc2659d065b80087f5468210))
* case management navigation and workflow access after escalation ([7b8ab0f](https://github.com/Bengo-Hub/truload-frontend/commit/7b8ab0f958c2490382fb953e0e13e49fbcbc9d17))
* case worflows ([42cea8a](https://github.com/Bengo-Hub/truload-frontend/commit/42cea8a239a64180b1ea070e3f20236379d088a5))
* clone devops-k8s repo before helm values update ([ccf1a2e](https://github.com/Bengo-Hub/truload-frontend/commit/ccf1a2ef06d8b5bfe4de85181c3b0afe0ea663e2))
* compliance consistency — pass config ID to backend, use DB tolerances everywhere ([f108329](https://github.com/Bengo-Hub/truload-frontend/commit/f108329c98258b0ea34007af9d845ee3f18bed9b))
* compliance enforcement ([2c7ada3](https://github.com/Bengo-Hub/truload-frontend/commit/2c7ada352cbf1b4e4d11cbc0acd1cad50c507fed))
* compliance enforcement ([34fc80e](https://github.com/Bengo-Hub/truload-frontend/commit/34fc80e191f84fa1e343b01167a337320a325a15))
* cors, weighing, currency issues ([61b0b91](https://github.com/Bengo-Hub/truload-frontend/commit/61b0b911b41c4f07ca5f22bcabb504f67045aff7))
* create environment secret for frontend pods ([901a94b](https://github.com/Bengo-Hub/truload-frontend/commit/901a94bf37655ccd43e8a6a3c71d17bd5be258e3))
* Create minimal environment secret ([901a94b](https://github.com/Bengo-Hub/truload-frontend/commit/901a94bf37655ccd43e8a6a3c71d17bd5be258e3))
* detect and re-sync empty-valued deployment secrets ([0f28010](https://github.com/Bengo-Hub/truload-frontend/commit/0f280107e37de1d2f51e9d07e21ed55950e1f3f2))
* docker build issue ([1fbd00e](https://github.com/Bengo-Hub/truload-frontend/commit/1fbd00edcf65a76f6badca46eba9d302b2a84b01))
* eliminate hardcoded dollar signs in frontend displays ([4b9cf83](https://github.com/Bengo-Hub/truload-frontend/commit/4b9cf837937eadc37f652a98a6a8cda6c42c8d20))
* Ensure correct repository case in deploy workflow (Bengo-Hub not bengo-hub) ([8585b26](https://github.com/Bengo-Hub/truload-frontend/commit/8585b26256a7afb1a8657d79cbf207be28fddc9b))
* **favicon:** correct icon references to use existing assets ([842dbd5](https://github.com/Bengo-Hub/truload-frontend/commit/842dbd5d6331c27a7a5ad863da8892e1664a2dcd))
* **financial:** use AppShell centralized layout for invoices and receipts pages ([0a23c48](https://github.com/Bengo-Hub/truload-frontend/commit/0a23c48795bba14f08db6ec504b01413a1a00132))
* **frontend:** add empty turbopack config and use corepack for pnpm to avoid Turbopack build error and corepack downloads ([27157bf](https://github.com/Bengo-Hub/truload-frontend/commit/27157bfb512e6f3bcebc89842b8fadc2451c0d19))
* frozen lock file ([e7ba140](https://github.com/Bengo-Hub/truload-frontend/commit/e7ba14019567fe95d112dcccfe309f835f90d2ae))
* harden station-scoped data filtering and statistics reactivity ([3b12ef5](https://github.com/Bengo-Hub/truload-frontend/commit/3b12ef53bd62d38fa0cac4046daf027729c3635e))
* honor currency and payment date in financial UI ([1a3a17d](https://github.com/Bengo-Hub/truload-frontend/commit/1a3a17d102018c9fd05fed7a849bc36ed1784fed))
* integrations and e2e tests ([914d13b](https://github.com/Bengo-Hub/truload-frontend/commit/914d13b57d1de888a303d778ea98d8a5dbc8a318))
* module access polish and bug fixes ([904201b](https://github.com/Bengo-Hub/truload-frontend/commit/904201b6d6fd8b8cca5bae8f94de5f69a789d30f))
* node modules ([05433b2](https://github.com/Bengo-Hub/truload-frontend/commit/05433b28ea7315c40d8478f0c1cc7069b5af98fa))
* polish case sub files logic ([e454ae9](https://github.com/Bengo-Hub/truload-frontend/commit/e454ae93e2e58379e5e0f1910311dcf06373c71b))
* polish features ([1dd247a](https://github.com/Bengo-Hub/truload-frontend/commit/1dd247a8be8455b00d3c26dff2864fa61752e30f))
* polish report features ([3b9ba01](https://github.com/Bengo-Hub/truload-frontend/commit/3b9ba0118bc7dd882b121e8626cdee47086abfb5))
* prevent image tag scientific notation in yq - use strenv() instead of env() ([b224c40](https://github.com/Bengo-Hub/truload-frontend/commit/b224c405e8badc46fd9bd02a9050cba77c8a64b0))
* RBAC and permissions ([d526a02](https://github.com/Bengo-Hub/truload-frontend/commit/d526a02f2f9913c5b49ec2e9d5e04856519a9b08))
* refresh system version more frequently in UI ([0bd84b9](https://github.com/Bengo-Hub/truload-frontend/commit/0bd84b9193f99d309aa7a48f74d9a710ae629e7a))
* remove duplicate NTAC Number field from transporter setup and weighing forms ([59932b0](https://github.com/Bengo-Hub/truload-frontend/commit/59932b07cd432d25d3fc93a62a2bcca9b50d9659))
* remove unsupported experimental.forceSwcTransforms config ([3f363d9](https://github.com/Bengo-Hub/truload-frontend/commit/3f363d9a13be8ec6a5042eb9689762c32656f71a))
* reports module select issue ([4ab0d9d](https://github.com/Bengo-Hub/truload-frontend/commit/4ab0d9d47b0f481787cd666bfd45bd7fc84db168))
* restore REQUIRED_SECRETS indentation in deploy.yml ([fe9fc49](https://github.com/Bengo-Hub/truload-frontend/commit/fe9fc497b471067192032b32fa8cd42a6925a381))
* Sprint 22 - integrations, health name, exchange rates, superset SDK ([786294e](https://github.com/Bengo-Hub/truload-frontend/commit/786294e2d05cc1a5f45db7b763a3d64e19b3dd89))
* standardize deployment pipeline with robust token resolution ([ef2a0f2](https://github.com/Bengo-Hub/truload-frontend/commit/ef2a0f2606bb89c655a8117ec7fe2a66c11fbf93))
* streamline conviction history and reconcile reference defaults ([4ffc034](https://github.com/Bengo-Hub/truload-frontend/commit/4ffc0344740b7dcfdfc68fa65391e3621441bb84))
* types patch ([eba9482](https://github.com/Bengo-Hub/truload-frontend/commit/eba9482fe0062e05674d24ede460140c501f91cb))
* **types:** add missing authentication type definitions ([da6556c](https://github.com/Bengo-Hub/truload-frontend/commit/da6556c73cb8b2b6354bfd28b71c1bab4f6c140c))
* **types:** update user type properties to match frontend usage ([55c20c3](https://github.com/Bengo-Hub/truload-frontend/commit/55c20c3a944896fcd528d45a04b82fbd4e5e0248))
* warrant form redesign, subfile cards, diary activity feed, weight ticket preview ([1a82f0b](https://github.com/Bengo-Hub/truload-frontend/commit/1a82f0bf46190083389048c7a363e643796caf96))
* weighing transaction capture plate issue ([6d9ae74](https://github.com/Bengo-Hub/truload-frontend/commit/6d9ae743b9473ca28946bc4785633ce854737e14))
* weighing workflow, axle state persistence, and middleware comms ([fad1a0f](https://github.com/Bengo-Hub/truload-frontend/commit/fad1a0faf220627d8084ecc3abe1d64fb944c9e9))
* **workflow:** handle kubeconfig as base64 OR raw YAML to avoid base64 errors ([66cb3b4](https://github.com/Bengo-Hub/truload-frontend/commit/66cb3b4f57fe06b4296ab30a8442a2897049c96e))
* **workflow:** retry/verify secret sync when partial to avoid false timeout ([962f01d](https://github.com/Bengo-Hub/truload-frontend/commit/962f01d0d37abb0751bd5dccb32a08b7f0b29307))
* **workflow:** robust kubeconfig handling (decode or raw) to avoid base64 errors ([d1f14e3](https://github.com/Bengo-Hub/truload-frontend/commit/d1f14e3c08324e806ab9e10647ad9c7ac47d180d))

## [Unreleased]

### Fixed (Sprint 22.1 - Production Bug Fixes - 2026-02-18)

#### Weighing Workflow
- **Backend WebSocket removed**: Removed `getBackendWsUrl()` from `useMiddleware.ts`; always connects to local TruConnect middleware (no failed `wss://` connection attempts in production)
- **Frontend ticket number generation removed**: Removed `generateTicketNumber()` from `useWeighing.ts` and `mobile/page.tsx`; backend now generates ticket numbers via `DocumentNumberService` using configurable naming conventions
- **Double transaction prevention**: Added `createTransactionMutation.isPending` guard in `initializeTransaction`; disabled "Next" button during loading to prevent double-click
- **Axle capture error handling**: Improved error messages with specific checks for no session, already-captured axle, and no scale weight reading

#### Financial Pages
- **Currency formatting crash**: Added `currency || 'KES'` fallback in `useCurrency.ts` and `ReconcileDialog.tsx` to prevent `Intl.NumberFormat` crash when currency code is undefined

#### UI Improvements
- **PDF preview dialog**: Increased dialog size from `max-w-3xl` to `max-w-[90vw]` (portrait) and `max-w-[95vw]` (landscape); height from `h-[85vh]` to `h-[90vh]` for much larger document preview
- **Vehicle make dropdown**: Added `vehicleMakes` and `onRefreshVehicleMakes` props to `VehicleDetailsCard`; wired `useVehicleMakes` query hook for API-driven makes with refresh button (falls back to hardcoded list)

### Added (Implemented - Feb 2026)
- Initial Next.js 16 project setup with App Router
- PWA support with next-pwa and Workbox
- Offline-first architecture with IndexedDB queue (Dexie.js)
- Shadcn UI component library integration
- TanStack Query v5 for server state management
- Zustand for global state management
- Tailwind CSS styling framework with custom configuration
- TypeScript strict mode configuration
- Middleware for authentication and route protection
- Docker support with multi-stage builds
- Kubernetes deployment configuration
- CI/CD pipeline via GitHub Actions
- ESLint and Prettier configuration
- Environment variable management (.env.example)

### Implemented Features (Feb 2026 Audit)

#### Authentication (90% Complete)
- JWT token management with secure httpOnly cookies
- Login/logout flows with backend integration
- Token refresh mechanism
- Protected route components with RBAC
- Session persistence across page refreshes

#### User Management (100% Complete)
- Accounts tab with full CRUD
- Roles tab with assignment
- Permissions tab with management
- Organizations tab with hierarchy
- Stations tab with configuration
- Departments tab with setup

#### Shift Management (100% Complete)
- Work shift CRUD operations
- Weekly schedule configuration
- Break time tracking
- Start/end time management

#### Axle Configurations (100% Complete)
- AxleWeightConfigGrid with inline editing
- CRUD operations for axle weight references
- Form validation with React Hook Form
- Permission-based access control

#### Weighing Operations (90% Complete)
- Weighing Operations Hub with tabbed interface
- Multideck Weighing Page (3-step workflow) - **Backend wired**
- Mobile/Axle-by-Axle Weighing Page - **Backend wired**
- 32 weighing components (Compliance, Scale Test, Modals)
- Scale Test Management with history
- Weight Tickets listing with search/filter
- ✅ Transaction creation via useWeighing hook
- ✅ Weight capture and submission to backend
- ✅ Entity creation (Driver, Transporter) mutations wired
- ✅ Decision panel (Tag, Yard) actions wired to backend
- ✅ TruConnect WebSocket for real-time weights
- ✅ Vehicle details sync to backend transaction
- TODO: Wire PDF document generation endpoint

#### Yard Management (100% Complete)
- Vehicle yard entry listing with pagination
- Status filtering and updates
- Release workflow with authorization
- Real-time data fetching

#### Tags Management (100% Complete)
- Automatic and manual tag creation
- Tag categories and filtering
- Tag closure workflow
- Tag export interface

#### Dashboard (30% Complete)
- Stat cards (weighings, overloaded, users, cases)
- Basic chart components
- Dashboard filters
- TODO: Superset SDK integration

### Pending Features (Not Started)
- Case Register UI (0%) - Backend 100% ready
- Special Release UI (0%) - Backend 100% ready
- Prosecution UI (0%) - Backend not started
- Document Generation UI (0%) - Wire PDF endpoints
- Advanced Analytics (0%) - Superset SDK embedding
- Vehicle Inspection forms (0%)
- Offline queue with background sync
- NL query UI for analytics

### Completed in Phase 2 (Feb 4, 2026)
- ✅ Production build fixed (TypeScript type errors resolved)
- ✅ TruConnect real-time WebSocket integration
- ✅ Weighing submit APIs wired to backend
- ✅ Mobile weighing page fully integrated
- ✅ Multideck weighing page fully integrated
- ✅ Entity creation modals wired to mutations

### Known Issues
- Security settings UI not wired to backend
- PDF document generation endpoint not yet exposed

## [0.2.0] - 2026-02-02

### Changed
- Updated documentation with current implementation status
- Refined project structure for better module organization
- Enhanced type definitions for API contracts
- Improved collaboration guidelines and coding standards

### Added
- Collaboration guidelines document
- Security policy documentation
- Updated contributing guidelines with frontend-specific patterns
- Code of conduct aligned with backend

## [0.1.0] - 2025-10-28

### Added
- Project initialization with Next.js 16
- Basic folder structure (app/, components/, lib/, stores/)
- Documentation framework (README, Implementation Plan, Integration Guide)
- Build and deployment scripts
- Package.json with core dependencies
