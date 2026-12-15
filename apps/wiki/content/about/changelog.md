---
title: Changelog
summary: What changed in Quorum over the last few days.
section: about
order: 3
aliases: changes, updates, release notes, patch notes, what is new
toc: top
---

Quorum has no versions. It changes all the time, and this page lists the latest days, newest first, so you can see what moved since you last played. A page on this wiki can lag behind the game by a few days. Older days are in the [full changelog](/about/changelog/all).

## Monday, 14 December 2026

### Changed

- Add the changelog entry for 2026-12-13 ([4f67cfe](https://github.com/elianiva/quorum/commit/4f67cfe1932cd73fd6c0fbabd0ad7a5b1072bd6b))
- Draw the board with WebGL only ([47cc8fa](https://github.com/elianiva/quorum/commit/47cc8fa492add481dd9d15897b9b4a0549b4f0d7))
- Draw every board on a page through one shared renderer ([d921e97](https://github.com/elianiva/quorum/commit/d921e976bf71ea35cd1c96ba5a2d6deeaf0052f1))
- Start the board over when its GPU context is lost ([5762647](https://github.com/elianiva/quorum/commit/5762647bbb66c51fc9c74af28130b073fd0274d2))

## Sunday, 13 December 2026

### Changed

- Draw an untouched board at 30 fps and skip MSAA at 2x ([7d7e776](https://github.com/elianiva/quorum/commit/7d7e7769a8698d420d05b367a494f76984f4284b))
- Add the changelog entry for 2026-12-12 ([05e49ac](https://github.com/elianiva/quorum/commit/05e49ac5ebedc3c736d8274e12402ea950ae5024))

## Saturday, 12 December 2026

### Changed

- Add the changelog entry for 2026-12-11 ([181102c](https://github.com/elianiva/quorum/commit/181102c96e19552a8be6db4c64a3ba2934ae48e9))
- Bake every card part into one atlas when the board starts ([6142cf3](https://github.com/elianiva/quorum/commit/6142cf36be4e1ec673818877dd1d51d2d610aba3))
- Share one baked texture per card look across all cards ([5bd2180](https://github.com/elianiva/quorum/commit/5bd21802f45a0aa660ec40bd9464ba1554b85e99))
- Drop the panel sheen where panels join the frame ([a371d7d](https://github.com/elianiva/quorum/commit/a371d7d52cc092000330db7a80ef56918b7957b0))
- Stop clipping shadows, badges, and rings at panel edges ([60a792a](https://github.com/elianiva/quorum/commit/60a792a31fa639352ca2287f6512befa2be483da))
- Line up the free Sandbox controls on one column ([9ee96e9](https://github.com/elianiva/quorum/commit/9ee96e92e399b30f8ede1d23fd9dd8be733c8d80))
- Set the board in a frame that the HUD, toolbar, dock, and inbox join ([305d606](https://github.com/elianiva/quorum/commit/305d606cf7e9de91ed99ca9487f1fe8635e8c38d))
- Wrap each card's top-left corner around a larger badge ([64086b7](https://github.com/elianiva/quorum/commit/64086b74113d6c5f9a6e2032264e479a099f229a))

## Friday, 11 December 2026

### Changed

- Give the glass window the card's own corners and drop its inner top line ([85a3e2a](https://github.com/elianiva/quorum/commit/85a3e2a63618050255243b1e8974779b69dda4b3))
- Give node cards a tinted glass header and a lit keycap badge ([4ff3707](https://github.com/elianiva/quorum/commit/4ff3707033d862a94f3cc065fe6dafe7e48e5f17))
- Add the changelog entry for 2026-12-10 ([82ef4e8](https://github.com/elianiva/quorum/commit/82ef4e88ee810bfe771209cde09cc65c119c9e36))
- Compute the Legacy multiplier from the Venture and Mutators only ([58c2e04](https://github.com/elianiva/quorum/commit/58c2e046c5ed008d9ed4ab0ff3edfa4c66d4e35b))
- Let the founder pick the founding language and rebalance the economy ([ce60676](https://github.com/elianiva/quorum/commit/ce606769e01a03c0deb90f2a522f4bdf67e9fa9e))
- Give the board the same lit shell as the homepage ([c6e564e](https://github.com/elianiva/quorum/commit/c6e564e3c870d01fcf5968acee6d24b52be11797))
- Redraw company logos as glossy app icons and add eight more ([eabfaf4](https://github.com/elianiva/quorum/commit/eabfaf49c5169fb3aa5555725bd4c9f50cfa07fd))

## Thursday, 10 December 2026

### Changed

- Fill the phone screen with every menu page ([606d70b](https://github.com/elianiva/quorum/commit/606d70ba19f189498a8252646a2a3ad46125b052))
- Move the title toolbar and dock into the main menu ([010af30](https://github.com/elianiva/quorum/commit/010af309d7c2633b73c16e0f2d8b228ca5e7c8a1))
- Add the changelog entry for 2026-12-09 ([f385450](https://github.com/elianiva/quorum/commit/f38545011c37c1e55c5708365c662d0f1352ea01))
- Lay out Sandboxes on a label plate under the radio band ([fac0689](https://github.com/elianiva/quorum/commit/fac0689153d8fbfdc06cdb1dbb34912b8f1baeff))
- Group achievements into rows with progress and new marks ([bc3adb8](https://github.com/elianiva/quorum/commit/bc3adb8b5b3cbb7c306e3ef548f8acfc0de5e518))
- Tune Sandbox themes like stations on a radio band ([b3bc670](https://github.com/elianiva/quorum/commit/b3bc6708c79229c0ad4179f1efd50cfdd145401b))
- Share one tactile settings device and calm the title screen ([df79147](https://github.com/elianiva/quorum/commit/df791479ad1730b94d6195b5c9a5eaf6bd75cb2c))
- Give settings rockers their own on and off sounds ([9441c12](https://github.com/elianiva/quorum/commit/9441c128514aa4b9758cec9d7441f13cb3df1dea))
- Draw the title backdrop once and pan it on the compositor ([779dbd1](https://github.com/elianiva/quorum/commit/779dbd17a008fcb1f885d6fc81e7469fd1c58154))
- Run the big board behind a centred title menu ([b514faa](https://github.com/elianiva/quorum/commit/b514faa396704623560b75ac15a2b841f391d7fe))
- Declare the big board as a content Design of a food delivery marketplace ([5cf6572](https://github.com/elianiva/quorum/commit/5cf6572569d008fe0fb6bce8d7bdc691c3970eb1))
- Show a back control on the Sandbox, Challenge, and Research screens ([d460d00](https://github.com/elianiva/quorum/commit/d460d00454a7ca26ac076196aebd201c71c267c0))

## Wednesday, 9 December 2026

### Changed

- Clean up the typescript pack's small rules and deny them (#91) ([92b9e04](https://github.com/elianiva/quorum/commit/92b9e04921c6dc57ba579569de738f0b0eff97f9))
- Add semguard rules and raise Effect diagnostics to errors (#90) ([09c3bfe](https://github.com/elianiva/quorum/commit/09c3bfe4b8241129e32c84bb22c185d670d25641))
- Add the changelog entry for 2026-12-08 ([a89274f](https://github.com/elianiva/quorum/commit/a89274fb958b42e22cf51b3ec3994d7d63ad09e6))

## Tuesday, 8 December 2026

### Changed

- Add the changelog entry for 2026-12-07 ([c44472c](https://github.com/elianiva/quorum/commit/c44472c35831973d96057c02b7f41de9f6f48416))
- Stop answered Sandbox incidents from firing again ([e5a231e](https://github.com/elianiva/quorum/commit/e5a231e2b04d6cd06842902c0f5c565631571e93))
- Let the desktop Inspector scroll as one region with the footer pinned (#84) ([8754bd3](https://github.com/elianiva/quorum/commit/8754bd37558d7577e49e4afb2a41c9dcd8b71202))
- docs: fix broken Gunicorn docs link (#89) ([16ee6b8](https://github.com/elianiva/quorum/commit/16ee6b88ec0b2ba188bce303910377adfb152259))
