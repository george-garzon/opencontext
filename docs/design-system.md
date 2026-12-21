# OpenContext website design system

The site uses a compact menu-bar header, neutral reading surfaces, rounded controls, and user-provided transparent product illustrations. Demo readings and sample memory cards do not represent user data.

## Typography

OpenRunde is self-hosted in `website/app/fonts/open-runde/` at weights 400, 500, 600, and 700. The SIL Open Font License remains in that directory. Font files come from the [official font project](https://github.com/lauridskern/open-runde); there are no external font requests.

| Role | Size / line height | Weight |
| --- | --- | --- |
| Desktop hero | 36 / 40 px | 500 |
| Section and CTA heading | 30 / 36 px | 500 |
| Introductory copy | 18 / 28 px | 400 |
| Body | 16 / 24 px | 400 |
| Controls and footer links | 14 / 17.5 px | 400–500 |

## Tokens

`website/app/design-system.css` owns the `--oc-*` palette and `--ui-*` semantic aliases. Components reuse these tokens for UI elements and accents. Surfaces range from white to cool gray, with dark neutral text and restrained blue, green, purple, and amber illustration accents. Rounded panels use 24px corners; controls use 12px corners. Focus indicators and stronger text roles keep interactive and tinted surfaces readable.

The closing CTA opens the source-build dialog. The grouped footer links to implemented features, documentation, and project resources. The header's appearance control affects the header and hero; sample readings track the preview's actual in-page state.

## Landing-page artwork

The original supplied PNGs live in `website/public/images/`: `memory-archive.png` for the hero, `shared-memory.png` for shared project knowledge, `private-memory.png` for privacy, and `cta-background.png` for the closing CTA. Transparency and source colors are preserved. The hero image loads eagerly; supporting artwork loads lazily. The closing decoration is hidden on smaller screens, keeping copy and buttons clear. The interactive memory preview has its own section below the hero and integration strip.
