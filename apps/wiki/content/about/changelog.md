---
title: Changelog
summary: What changed in Quorum over the last few days.
section: about
order: 3
aliases: changes, updates, release notes, patch notes, what is new
toc: top
---

Quorum has no versions. It changes all the time, and this page lists the latest days, newest first, so you can see what moved since you last played. A page on this wiki can lag behind the game by a few days. Older days are in the [full changelog](/about/changelog/all).

## Monday, 28 December 2026

### Changed

- Add the changelog entry for 2026-12-27 ([d4abdf0](https://github.com/elianiva/quorum/commit/d4abdf04b3046daa9b5cf9c11341ba5985b31f14))

## Sunday, 27 December 2026

### Changed

- Let the service worker install, and update without a deadlock (#107) ([16db715](https://github.com/elianiva/quorum/commit/16db7157113972faacd1df005072337ac25448cb))
- Replace the open Company when the player imports a save over it (#111) ([fcde2ee](https://github.com/elianiva/quorum/commit/fcde2ee9b43148bb7acfd73eaab8c436c01347c5))
- Send a keyboard nudge to an online Room (#109) ([7a219c6](https://github.com/elianiva/quorum/commit/7a219c6a808a4fbe5dc7ef3d94983b3f5c3bf320))
- Open the Company when a busy page delays the save database (#110) ([b9dc802](https://github.com/elianiva/quorum/commit/b9dc8026cc06541debbc28c7ed36731e605c8695))
- Fit the camera to a saved Company when it loads onto the board (#104) ([b711da5](https://github.com/elianiva/quorum/commit/b711da559f956a5a72357b3d59b1f574b282d071))
- Keep sending Dashboard samples after a Room holds 600 (#103) ([ef8fc76](https://github.com/elianiva/quorum/commit/ef8fc76a687638302aed6a9cea0189432ecf075c))
- Stop the Inbox and cue rings from animating forever (#105) ([47dd4bb](https://github.com/elianiva/quorum/commit/47dd4bbe2d2f158a51cda320be66be440603b2a2))
- Keep the catalog and PostHog out of the splash's download (#108) ([f4cdc2a](https://github.com/elianiva/quorum/commit/f4cdc2ae7022e11eb10302a73d90066d2ab04213))
- Make an open Dashboard cheaper to keep up to date (#106) ([e29b158](https://github.com/elianiva/quorum/commit/e29b15848384f4edb89173d30b9b1814b14710de))
- Cap the support log at 1M characters so a write no longer stalls play (#99) ([fedda02](https://github.com/elianiva/quorum/commit/fedda023250c82624d567c869981d2e1a2faca99))
- Stop solving twice per Step in Pre-IPO and scanning Links per autoscaled Node (#101) ([8cc4e78](https://github.com/elianiva/quorum/commit/8cc4e785ca8d5d75838a49ef89bbdf3253a2f641))
- Stop checking the whole Game after every board action (#100) ([bd4fc6c](https://github.com/elianiva/quorum/commit/bd4fc6c2c1dfae2b1ab973ed649c94639c2ba2e0))
- Open Companies that the title page could not read (#97) ([059d40d](https://github.com/elianiva/quorum/commit/059d40de52c6cd7dc24a1698b083229f2c96d03a))
- Add the changelog entry for 2026-12-26 ([876a058](https://github.com/elianiva/quorum/commit/876a05819c29dbeeda97cb8ccf8622a7ab15ebf3))

## Saturday, 26 December 2026

### Changed

- Add the changelog entry for 2026-12-25 ([8f59dc0](https://github.com/elianiva/quorum/commit/8f59dc06fcb119bd9cf264d6745a12e21ae842d0))

## Friday, 25 December 2026

### Changed

- Add Iterate, and remove autopilot and its perk ([0a9413c](https://github.com/elianiva/quorum/commit/0a9413ccb519a09c9c27a59ecb522311870bf3d7))
- Show the Team panel as two tabs on narrow windows ([32c9a0d](https://github.com/elianiva/quorum/commit/32c9a0d05ecb86b5e40a46817da82c607a152f11))
- Draw a chart for each DORA metric ([3c77587](https://github.com/elianiva/quorum/commit/3c775872676e7e494957835e778210111d695694))
- Put the research tree in a rounded frame ([48e6f2f](https://github.com/elianiva/quorum/commit/48e6f2fc1e794cc7df96645057f46ec5214bde1c))
- Put the Team work area in a rounded frame ([4b98253](https://github.com/elianiva/quorum/commit/4b982536fe7f1c067846ad8a882da08fcd2c46f5))
- Keep the Team dialog in place when a language card opens ([00678bd](https://github.com/elianiva/quorum/commit/00678bd4c1db2d47ff8cd95be0ab3763edd2d09d))
- Group Features by area and give recurring tasks a meter ([b9eaca0](https://github.com/elianiva/quorum/commit/b9eaca043a20efad6541081a066545643fe67079))
- Show one label when the player drags a feature ([48ccf0a](https://github.com/elianiva/quorum/commit/48ccf0a725ba700e8271d6ac94befa04bd3923ed))
- Retune four Challenges that their reference fix no longer passed ([cd01e4d](https://github.com/elianiva/quorum/commit/cd01e4d9b761f215b45fbe6ae2a6942eff843bea))
- Merge repeated logic in the game, the wiki, and the shared UI ([120df84](https://github.com/elianiva/quorum/commit/120df842a887f9e30481941b0a4fd0d6b0cc2d33))
- Merge repeated logic in the Simulation, qmc, and agent ([edb9e1b](https://github.com/elianiva/quorum/commit/edb9e1b674448694b72b75391712852d77cd13c8))
- Remove unused dependencies and config ([446402b](https://github.com/elianiva/quorum/commit/446402bfe21b9d28b4667f66383cd7cadfc0b8c1))
- Delete dead Simulation, Solver, and qmc code ([e47e233](https://github.com/elianiva/quorum/commit/e47e233fe7f6b7532bc8a86aeaaca566d4351b7b))
- Delete dead code in the web app and the board ([b9b4d3a](https://github.com/elianiva/quorum/commit/b9b4d3a56b9690819c2d5e600783d41af5d6e5b4))
- Delete copy that no screen reads ([b2f2e9a](https://github.com/elianiva/quorum/commit/b2f2e9a563e56a88c847a031ded9dede0c6437d9))
- Translate every refusal and test for new ones ([1a39427](https://github.com/elianiva/quorum/commit/1a394276634ede0b4da7c4070e6819189ab4b4b5))
- Delete the layout harness ([826c428](https://github.com/elianiva/quorum/commit/826c42847ee3fba8aef92d781d91eec0836b45f5))
- Share one panel frame and one button across the game views ([a3e3d6e](https://github.com/elianiva/quorum/commit/a3e3d6ed27b5e95a0675fd9fd108f0dffe7e401b))
- Translate seven refusals that always showed in English ([25c0d47](https://github.com/elianiva/quorum/commit/25c0d47552bc19691924a9a5c7542d8297574f18))
- Draw the error rate chart in every language ([dbee1c3](https://github.com/elianiva/quorum/commit/dbee1c3aa6e088a8a2ef1eccad95255b7d79ccf3))

## Thursday, 24 December 2026

### Changed

- Add the changelog entry for 2026-12-23 ([d29b518](https://github.com/elianiva/quorum/commit/d29b51837c346ed01894db74abcf579796da9721))

## Wednesday, 23 December 2026

### Changed

- Open a prepared board from the URL in development ([85d2ab1](https://github.com/elianiva/quorum/commit/85d2ab1377ea31e34af428f25e77c21c56e09488))
- Tick a Study without a machine event ([8030204](https://github.com/elianiva/quorum/commit/80302044dc185921a32966e0e1640e90aea69885))
- Advance adoption without a machine event ([f9e34d9](https://github.com/elianiva/quorum/commit/f9e34d933dd4dfbb27246a80356852577e9b8649))
- Write a solve's inputs straight into the Solver's memory ([431282d](https://github.com/elianiva/quorum/commit/431282d209606a74cbc2964e4ffd5f988cc074bf))
- Work out each live Feature's exposure once per Game ([7c5eb57](https://github.com/elianiva/quorum/commit/7c5eb57aaa3dfec5252c3a0fa64da6eff3bb9dc0))
- Build the Solver, qmc, and the models with Blood ([6101206](https://github.com/elianiva/quorum/commit/6101206deaa0a76dd0ce34b0847d0289f58b7ab6))
- Add the changelog entry for 2026-12-22 ([4a4716c](https://github.com/elianiva/quorum/commit/4a4716c761b07a76dcc5dda942bd845f72784c97))

## Tuesday, 22 December 2026

### Changed

- Start the board's renderer on the splash ([4673fa7](https://github.com/elianiva/quorum/commit/4673fa70d4b48e550d44b3fb6a88de2df72b7016))
- Render sounds in a worker ([6b50c5b](https://github.com/elianiva/quorum/commit/6b50c5b07ab8726dc66fd042064e56c968155b56))
- Load only what the splash needs before it paints ([052d6d8](https://github.com/elianiva/quorum/commit/052d6d8a6d6627cb749c804c13543f8ecffe6542))
- Copy the card atlas with one GPU copy ([2188000](https://github.com/elianiva/quorum/commit/2188000c98e049aad393700d4a4077659036a100))
- Skip repeated work in the Simulation Step ([82d4958](https://github.com/elianiva/quorum/commit/82d4958f045eaa06e61c6f34b8cbd70279478a3d))
- Add the changelog entry for 2026-12-21 ([fbca2f9](https://github.com/elianiva/quorum/commit/fbca2f93310f7db7e41c4512ca1d4b04273f83d9))
