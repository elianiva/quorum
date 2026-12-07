---
title: Changelog
summary: What changed in Quorum over the last few days.
section: about
order: 3
aliases: changes, updates, release notes, patch notes, what is new
toc: top
---

Quorum has no versions. It changes all the time, and this page lists the latest days, newest first, so you can see what moved since you last played. A page on this wiki can lag behind the game by a few days. Older days are in the [full changelog](/about/changelog/all).

## Sunday, 6 December 2026

### Changed

- File a CVE only when no patch for it waits ([1fdba2e](https://github.com/elianiva/quorum/commit/1fdba2e5763de85c1f612fee3caab348c6bb7522))
- Hold deploys while any incident runs ([e7fdd04](https://github.com/elianiva/quorum/commit/e7fdd046bf7f8ab3af9ddd0af9700429d1a7886a))
- Stop reporting errors from Dark Reader and browser-injected scripts ([48b3c5e](https://github.com/elianiva/quorum/commit/48b3c5e174ae5e0a7ea2e7842cc45318589d3c0d))
- Add the changelog entry for 2026-12-05 ([fa27f01](https://github.com/elianiva/quorum/commit/fa27f011f1debfcd56791130614c73c705f2a145))

## Saturday, 5 December 2026

### Changed

- Reload once per build when a deploy removes a chunk, and do not report it ([cc6d85e](https://github.com/elianiva/quorum/commit/cc6d85e9c3bab5285b100ad38d6a6f484ddb26b1))
- Model Links, scaling, and data tiers, and fix the bugs the models found ([e720655](https://github.com/elianiva/quorum/commit/e7206552ca47e358a6968463def97d7e6c404d6d))
- Check the state machines with spock instead of TLA+ and everystate ([1166099](https://github.com/elianiva/quorum/commit/116609954335de8ba8c3e4f28fd3e41787a99daf))
- Add the changelog entry for 2026-12-04 ([fa135f4](https://github.com/elianiva/quorum/commit/fa135f4b4331ab5cddd10ee338c6a667de52e9f2))

## Friday, 4 December 2026

### Changed

- Found a Company in one click from the first-run title ([eb2ce36](https://github.com/elianiva/quorum/commit/eb2ce36bb33cf43aef4b67bf5acdd6f87beaa66f))
- Name the Research when Users cannot reach a second host yet ([0ffbf67](https://github.com/elianiva/quorum/commit/0ffbf67681cc37d053003e7cc9065e63358bac08))
- Start analytics, Sentry, the app badge, and seat presence in the Effect UI app ([c8ff88f](https://github.com/elianiva/quorum/commit/c8ff88f15e1be76125a4a464271946c0ec597e94))
- Add the changelog entry for 2026-12-03 ([4a6b67c](https://github.com/elianiva/quorum/commit/4a6b67cb481f70dffc6d7a72adf3fa54d35a006e))

## Thursday, 3 December 2026

### Changed

- Polish the Sandbox menu and compact HUD ([7cefde4](https://github.com/elianiva/quorum/commit/7cefde444c44032dc328e40482da40b83329f904))
- Declare Sandboxes in the content language ([af02d90](https://github.com/elianiva/quorum/commit/af02d9055d2c995ea6a1b3fa3f85348ddfb285f5))
- Rebuild the Sandbox as open scenarios, one per incident ([17429b8](https://github.com/elianiva/quorum/commit/17429b8c136a82590fda99c8074bfeaae79d7f19))

## Tuesday, 1 December 2026

### Changed

- Add the changelog entry for 2026-11-30 ([182e0dc](https://github.com/elianiva/quorum/commit/182e0dcea15edc935b275edaf2875ac783a2c177))

## Monday, 30 November 2026

### Changed

- Rest every shelf key on its row's center line ([8864c6d](https://github.com/elianiva/quorum/commit/8864c6d47b514014cfff647d02a5b55d283c090f))
- Show shelf items as rows in one list, with the key as the only control ([7046456](https://github.com/elianiva/quorum/commit/7046456aaea31d0e563fb272bd19c719c5e8badb))
- Add small Engineering tasks that a live incident or a served kind opens ([c6b5bfe](https://github.com/elianiva/quorum/commit/c6b5bfed76dcc459e135e633b5bb8b26586b62b6))
- Show each Product lever on its Feature's shelf and name its step ([cf86e85](https://github.com/elianiva/quorum/commit/cf86e8533e55af4f8812ad03c2e3fd07446baa77))
- Show the Team backlog as a belt over shelves of cartridges ([650b35c](https://github.com/elianiva/quorum/commit/650b35cc2dd004355c75c34dd8c06e724e6c5bf4))
- Split large Features into stages that ship in smaller releases ([1636a79](https://github.com/elianiva/quorum/commit/1636a79dcf4234a4ee9b6b89e4276f2866b0ba0d))
- Reconnect the Room socket from the board page, so an online Company runs again ([5aacbcc](https://github.com/elianiva/quorum/commit/5aacbcce5c888f50158642dbae44608d659a7579))
- Allow the Cloudflare beacon, add the mobile web app meta, keep an unbounded capacity JSON-safe ([cdde308](https://github.com/elianiva/quorum/commit/cdde3086ffdcbe1d377c1c4beddd2ec0ada3c642))
- Allow undo and redo in a Room by sending the restore as an Intent ([7e9c04e](https://github.com/elianiva/quorum/commit/7e9c04eebb945871b65fe90a8dff9dbdfd60c6f5))
- Start the founding form's trunk below the node ring, on one shared rail ([9534ccc](https://github.com/elianiva/quorum/commit/9534ccca35cec430abdaa4c45975b6a908e816fa))
- Center the title menu vertically on the screen ([d4baaad](https://github.com/elianiva/quorum/commit/d4baaad7717ef08102ea04dbd195a856a58a65b6))
- Keep the parent menu whole beside an open column, and quiet the install offer ([8f44964](https://github.com/elianiva/quorum/commit/8f44964653115fa90e746dcb49514fccef848dd7))
- Stop clearing the browser cache on the first page load ([c8a2f36](https://github.com/elianiva/quorum/commit/c8a2f364078afedb999884ce0b8dd8855e23bd09))
- Show the Company story at an Exit and when the Company runs out of Cash ([50cdaf9](https://github.com/elianiva/quorum/commit/50cdaf9b5bca8374af7b1b21505459f5d9797732))
- Remove the Playbook ([cc8ddf3](https://github.com/elianiva/quorum/commit/cc8ddf3f5f825114c8dac538708b47d49f0279b9))
- Close the Research screen on the system back gesture on phones ([96e8202](https://github.com/elianiva/quorum/commit/96e820200df99529149d100ef7d04ad060986989))
- Add a close button to the Research header on phones ([2ab52f8](https://github.com/elianiva/quorum/commit/2ab52f84a2d9f39ad30cd1bfb7c5c72215301304))
- Let mobile bottom sheets scroll as one region with the footer pinned (#82) ([83fc916](https://github.com/elianiva/quorum/commit/83fc916f5184dd9ce1d5f58c05d06bfa37d678f0))
- Let the Read replicas Study start once reads move off the Database ([748f636](https://github.com/elianiva/quorum/commit/748f63640be27e0e761025a393823bb299f90942))
- Add R&D roadmap so the Autopilot boosts research and patches first (#80) ([60f6b99](https://github.com/elianiva/quorum/commit/60f6b9982d03a488d9563cd5eff05e3bea6810a6))

## Sunday, 29 November 2026

### Changed

- Synthesize the one-shot sounds from physical models of rack hardware ([ad8cac1](https://github.com/elianiva/quorum/commit/ad8cac1cb0c4ca4b4daa32b0ae76650382f0122c))
- Play music from the board, with a Music volume setting ([2aab15f](https://github.com/elianiva/quorum/commit/2aab15f4a8ba32171c10f3a251149d81b9e9cc6f))
- Remix the one-shot sounds in one key and at measured loudness ([45f980a](https://github.com/elianiva/quorum/commit/45f980a05d10e39f40c48fee89a30f4be208b4f3))
- Play the clock-in sound again when the game boots ([d6e07e2](https://github.com/elianiva/quorum/commit/d6e07e2c5a4f75c91b715b1472f3c1c2d468c851))
- Start in the saved language (#73) ([ddbd01f](https://github.com/elianiva/quorum/commit/ddbd01ff8d9e8d0909a9f79e4b4bcecda87c448d))
- Add the changelog entry for 2026-11-27 (#72) ([085fd9e](https://github.com/elianiva/quorum/commit/085fd9e759dda33f0c8b46f828077c9b9b5f93f2))
- Add the changelog entry for 2026-11-26 (#71) ([87e9ee9](https://github.com/elianiva/quorum/commit/87e9ee921699149ab8ba2d4e1b1736e64df7ffdc))
- Add the changelog entry for 2026-11-28 (#76) ([10c30b2](https://github.com/elianiva/quorum/commit/10c30b2ecf69c94cda40ee299ef27dffcc571726))
- Rework the Research sidebars and open Research in the free Sandbox ([857e33f](https://github.com/elianiva/quorum/commit/857e33f0e502bade03c999ab9b08801260b881ee))
- Pause the clock in the menu, drag Up next cards to reorder, and say when to take each Research item ([f729cc3](https://github.com/elianiva/quorum/commit/f729cc3bbf8bab777c7f1a61c03af409c9e33ab2))
- Run the new models and update the verify-simulation coverage ([32b0c0b](https://github.com/elianiva/quorum/commit/32b0c0bace0f1b031dbc3069260420aab7bdced4))
- Fix agent sync and Company phase bugs the models found ([f32832f](https://github.com/elianiva/quorum/commit/f32832f54b01394defb3b3d110f60f9f99c7e959))
- Fix the Mirror, migration and data move bugs the models found ([69ed23c](https://github.com/elianiva/quorum/commit/69ed23c449a5578393f6db3d02523d79984e2a24))
- Keep a reconnecting player's seat and gate Room owner actions ([439717c](https://github.com/elianiva/quorum/commit/439717c5e441b107785f28f1c439e59e7a38c7d0))
- Stop the game while the clock is paused ([a76055b](https://github.com/elianiva/quorum/commit/a76055bdfae5b8e732cc7442b2441fb163c7f9a3))
- Check the TLA+ models with everystate instead of TLC ([4de431c](https://github.com/elianiva/quorum/commit/4de431cb103fd5c9fde5a6ac6a69e53e2c5b2c9f))
- Translate the board's card row names and fixed row values ([8644bc2](https://github.com/elianiva/quorum/commit/8644bc2d6c9a4505451493928005f2910330c7b3))
- Switch the game to a language picked in its settings ([b953f46](https://github.com/elianiva/quorum/commit/b953f461c0d12d3c14c1aa653298fbafbde0f63b))
- Load the saved founder, sandbox store and companies on every game route ([2e620ec](https://github.com/elianiva/quorum/commit/2e620ecc06be9605e76dde2c210d80823f005845))
- Apply the saved language after a reload ([37ec32e](https://github.com/elianiva/quorum/commit/37ec32e7bf8042d76d19e8652ec43071bdb3ad4e))
