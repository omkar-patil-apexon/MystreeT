# Design strategy

MyStreeT is a quiet, approachable sneaker edit. Let the product name, illustration, size and price do the work. Keep the same typography, spacing, focus treatment, corner radius and action hierarchy across shopping and administration.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| Paper | `#fbfaf7` | Page background |
| Ink | `#202821` | Headings and primary text |
| Forest | `#254f3d` | Main actions, links and selected sizes |
| Muted | `#687068` | Supporting text |
| Mint | `#e4eade` | Product/confirmation surfaces |
| Border | `#dedfd6` | Dividers and quiet outlines |
| Error | `#9d322b` | Validation/destructive actions |
| Radius | 6px (9px for larger panels) | Consistent, restrained shape |

Manrope headings and DM Sans body text are bundled locally under the SIL Open Font License; license files are in `frontend/public/fonts`. Georgia provides a small editorial accent. Original vector sneaker illustrations are lightweight, work offline and intentionally indicate demo merchandise. They do not imply exact manufacturer photography.

## Layout and controls

The catalog pairs a restrained two-column hero with a filter toolbar and four-column grid. The grid becomes two columns on phones. Product pages put imagery beside a clear size selector and stock count. Shopping pages reuse an item list plus order-summary sidebar, stacking on phones. Administration uses a semantic table with an inline editor and a native deletion confirmation dialog.

Primary actions use forest-green fill. Secondary actions use outlined or text buttons. Size options show pressed state. Quantity steppers have named increment/decrement controls and bounds. Address forms use appropriate autocomplete values. Payment choices are radio cards with explicit mock-payment language. Buttons disable during submissions to reduce duplicate requests.

## States and accessibility

Every data page provides loading, failure and empty states. Form labels stay visible; no field relies on placeholder text alone. Server errors appear near the form in an alert. Successful bag/product updates use status messages. Unavailable products are marked and checkout revalidates them. Broken images use a local fallback.

The app includes semantic headings/navigation/tables, meaningful image alternatives, visible focus rings, a skip link, native keyboard-operable controls, native dialog focus containment, touch-friendly primary controls and reduced-motion support. Layouts are checked at desktop and 390px phone widths. Full third-party WCAG certification is not claimed.

The footer and checkout explain the demo's mock payments. Internal implementation details stay in developer docs rather than the main shopping flow.
