# Theme scripts — usage inventory

These files are **not** served individually any more. The scripts marked
**Bundled** are concatenated and minified by the Angular build into a single
`app.min-[hash].js` (see `angular.json` → `build.options.scripts`), injected
before `</body>` in the correct order. This folder is excluded from the deployed
`assets/` output.

| File | Status | Why |
|------|--------|-----|
| `jquery-3.7.1.min.js` | **Bundled** | Required by `function.js` and `magiccursor.js`. |
| `bootstrap.min.js` | **Bundled** | Bootstrap data-API (e.g. `data-bs-toggle="collapse"`). |
| `SmoothScroll.js` | **Bundled** | Global smooth mouse-wheel scrolling (visible behaviour). |
| `gsap.min.js` | **Bundled** | Animation engine used by `magiccursor.js`. |
| `magiccursor.js` | **Bundled** | Custom cursor (`.cb-cursor`, `data-cursor` hover states). |
| `wow.min.js` | **Bundled** | `.wow` scroll-reveal animations (with `animate.css`). |
| `function.js` | **Bundled** | Theme init — only WOW start-up and two guarded helpers remain active; dead blocks are commented with explanations. |
| `validator.min.js` | Unused — not bundled | Only called for `#contactForm` / `#appointmentForm`, which do not exist; Angular forms validate themselves. |
| `jquery.slicknav.js` | Unused — not bundled | Mobile menu is implemented in Angular (`app.html`). Never initialised in the Angular app. |
| `swiper-bundle.min.js` | Unused — not bundled | No Swiper slider in any template. (148 KB) |
| `jquery.waypoints.min.js` | Unused — not bundled | Only used by the skill-bar / counter blocks, which never ran. |
| `jquery.counterup.min.js` | Unused — not bundled | Counter animation never ran in the Angular app. |
| `jquery.magnific-popup.min.js` | Unused — not bundled | `.gallery-items` / `.popup-video` were never initialised in the Angular app. |
| `parallaxie.js` | Unused — not bundled | Its initialiser was already commented out in the original `function.js`. |
| `SplitText.js` | Unused — not bundled | `.text-anime-style-*` animations never ran in the Angular app. |
| `ScrollTrigger.min.js` | Unused — not bundled | Only used by the SplitText / `.reveal` animations above. |
| `jquery.mb.YTPlayer.min.js` | Unused — not bundled | No `#herovideo` YouTube background element exists. |
| `skincareproduct.js` | Unused — never referenced | Legacy static-store script; the store is implemented in Angular (`pages/stores`). |

"Never ran" means: in the Angular app `function.js` executes before Angular
renders a page, so `$('.selector')` matched zero elements and each plugin call
was a no-op. Removing these files therefore does not change the UI. Do **not**
re-enable them without testing — pages are now prerendered, so the markup
exists at script time and the effects would start for the first time.

The unused files are kept (not deleted) for reference; they can be removed
safely.
