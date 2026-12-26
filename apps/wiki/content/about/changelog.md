---
title: Changelog
summary: What changed in Quorum over the last few days.
section: about
order: 3
aliases: changes, updates, release notes, patch notes, what is new
toc: top
---

Quorum has no versions. It changes all the time, and this page lists the latest days, newest first, so you can see what moved since you last played. A page on this wiki can lag behind the game by a few days. Older days are in the [full changelog](/about/changelog/all).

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

## Monday, 21 December 2026

### Changed

- Add the changelog entry for 2026-12-20 ([f9fa592](https://github.com/elianiva/quorum/commit/f9fa59258d68dbee19a192a9b3b5bc32edf8d3b6))

## Sunday, 20 December 2026

### Changed

- Attach the Inbox and Inspector panels to the board frame ([344677b](https://github.com/elianiva/quorum/commit/344677b9f6cc0405357a599a9ea386373f082c26))
- Add the changelog entry for 2026-12-19 ([05550c5](https://github.com/elianiva/quorum/commit/05550c5d519bc59fbfc32e28ebf1d2d9bbfb40b3))

## Saturday, 19 December 2026

### Changed

- Add the changelog entry for 2026-12-18 ([9e8e704](https://github.com/elianiva/quorum/commit/9e8e7041908e8bd0b890c1f44081d12511eb7c43))
