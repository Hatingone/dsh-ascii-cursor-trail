# ASCII cursor trail

[English](README.md) | [Русский](README.ru.md)

An ambient visual plugin for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness): as you move the mouse across the workspace, small clusters of ASCII glyphs appear in its wake. The glyphs fly away from the pointer, mostly downward and to the sides, slow down, fade and disappear after about a second.

![An enlarged fragment of the live ASCII trail on a dark background](docs/preview.png)

*An enlarged fragment of the live trail on a dark background. At the default settings the glyphs are tiny — 5.5–9.5 px — and the **Glyph size** slider can make them larger.*

## Features

- A short trail of ASCII characters with several small glyphs at every point.
- Downward-and-sideways flight with gravity, drag and a soft fade.
- A click-through overlay that never blocks the interface.
- Colors sampled from the active DSH light or dark theme.
- Gentle reduced-motion mode: the glyphs still fly, but slower and without spin or wobble.
- Configurable glyph size and opacity, applied live and persisted in your DSH profile.
- Runs entirely locally: no network requests and no access to session content.
- Animation stops while idle; touch input is intentionally ignored.

## Requirements

- DeepSeek Harness `0.3.0-rc.4` or a compatible `0.3.x` release. The package declares `engines.dsh: "^0.3.0-rc.4"` and was developed and tested against `0.3.0-rc.4`.
- A DSH Desktop or Web profile with the Plugins page available.

## Install from GitHub

1. Open **Plugins** in the DSH sidebar.
2. Select **Add plugin** and enter the repository address:

   ```text
   https://github.com/Hatingone/dsh-ascii-cursor-trail
   ```

3. Confirm the installation and turn **ASCII cursor trail** on if it is not enabled automatically.

For a pinned download, paste the release tarball address into the same dialog instead:

```text
https://github.com/Hatingone/dsh-ascii-cursor-trail/releases/download/v1.1.1/dsh-ascii-cursor-trail-1.1.1.tgz
```

The plugin has no build step, install scripts or runtime npm dependencies.

## Settings

Open **Plugins → ASCII cursor trail**. The plugin page contains a toggle and these controls:

- **Glyph size** — 50–200%, default 100%. At 100% the main glyphs are 7–9.5 px and the tiny ones are 5.5–7 px.
- **Opacity** — 10–100%, default 50%.

Move the sliders and select **Save** to apply the change immediately and persist it in the profile. **Discard** restores the saved values, and **Reset to defaults** fills in 100% and 50%.

## How it works

- A Client plugin registers a transparent layer in `shell.overlay` and draws glyphs on a `<canvas>`.
- The overlay has `pointer-events: none`, so clicks reach the interface underneath.
- Colors come from `--dsw-alias-brand-primary`, `--dsw-alias-label-primary` and `--dsw-alias-label-secondary`.
- The layer is registered with a negative order, below the standard menus and notifications.
- When `prefers-reduced-motion: reduce` is active, flight continues at a lower speed without rotation or wobble.
- Only pointer movement from a mouse or pen is observed. Touch input does not start the effect.
- The Host half only validates and saves the two appearance values. The plugin does not read session content or make network requests.

## Development

The package is plain JavaScript with no build step or dependencies to install. The smoke test uses a mocked DOM and Canvas to check registration, rendering lifecycle, flight, live config updates, reduced motion, ignored touch input and cleanup.

```sh
git clone https://github.com/Hatingone/dsh-ascii-cursor-trail.git
cd dsh-ascii-cursor-trail
pnpm test
```

`node test/smoke.mjs` runs the same test without pnpm. To try a local checkout in DSH, pass its absolute directory to **Add plugin**.

The small schema runtime is vendored under [`vendor/`](vendor) so the plugin installs and runs without relying on a package manager's hoisting layout. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for attribution.

## License

[MIT](LICENSE) © 2026 Hatingone
