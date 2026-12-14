# Open-Widgets

**Make your desktop yours.**

Open-Widgets is a free, open-source desktop widget manager. Create a small personal space for checklists, notes, clocks and everyday reminders — with a look that feels like yours.

> Open-Widgets is in early development. The current build is a first UI prototype; native floating desktop widgets and deeper OS integrations are planned next.

## What's in the first preview

- Create and remove checklist, note, clock and daily-thought widgets.
- Check off tasks and track your progress.
- Personalize widget accent colors.
- Switch the dashboard between dark and light appearance.
- Save your widget content locally in the app.
- Discover widget types and manage your workspace.
- Optional project support link in the About page.

## Platforms

The app is built with **Tauri 2, Rust, Vite and vanilla JavaScript**.

| Platform | Planned package |
| --- | --- |
| Windows 10/11 | `.exe` / `.msi` |
| macOS | `.dmg` |
| Linux | `.AppImage` / `.deb` |

Cross-platform packaging is configured in GitHub Actions. Platform builds still need to pass CI and be tested on their target operating systems before being called stable.

## Run locally

Requirements: Node.js 22+, Rust stable and the platform prerequisites for Tauri 2.

```bash
npm install
npm run dev
```

To build the frontend:

```bash
npm run build
```

To run the desktop app in development:

```bash
npm run tauri -- dev
```

To create a native package:

```bash
npm run tauri -- build
```

On Linux, install the Tauri 2 system dependencies for your distribution before building.

## Roadmap

- [x] First dashboard UI and navigation
- [x] Checklist, note, clock and daily-thought widget cards
- [x] Create widgets and personalize accent colors
- [x] Local persistence for widget data
- [x] Dark and light dashboard themes
- [ ] Native always-on-desktop floating widgets
- [ ] Drag, resize and snap widgets
- [ ] Widget position and layout persistence
- [ ] Startup integration and per-platform settings
- [ ] Import and export widget themes
- [ ] More languages
- [ ] Verified Windows, macOS and Linux release builds

## Contributing

Contributions, ideas, bug reports and translations are welcome. Please open an issue before starting a large change so we can discuss the approach.

## Support

Open-Widgets is free to use. If you find it useful, you can optionally support development:

[Support Open-Widgets via PayPal](https://paypal.me/SimonWaltherDev)

Donations are voluntary and never unlock essential features.

## License

Open-Widgets is released under the [MIT License](LICENSE).

Copyright (c) 2026 SimonWalther-Dev. Please retain the copyright and license notice when redistributing the project.
