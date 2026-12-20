# Project memory

## Product intent & audience

- Interactive frontend demo of a "brand-in-a-box" platform for fashion solopreneurs. Demo member brand is **Wren & Hollis**, Portland ME: small-batch handmade leather bags, belts and brass jewelry. Woman-founded (founder Wren Ashby), female-centric business.
- **Two separate experiences, Council-first flow**:
  - Demo opens on a **sign-in landing page** only. Karen Giberson signs in with prefilled demo login and lands in the **Accessories Council experience** (Council sidebar and pages only; no member tabs, no brand site, never shows Wren & Hollis).
  - **Member Experience** is a separate mode with its own header and two tabs: **"Website"** (public Wren & Hollis brand site, shop and cart) and **"Accessories Council Community"** (member dashboard + community). Prominent "Back to Accessories Council" button returns to Council in the same state (both experiences stay mounted). Header also keeps "Reset demo" and "Sign out".
  - Council header has "Member Experience" (with arrow icon) next to Reset demo / Sign out.
  - Brand site's "Log in to Clasp" opens the Community tab (already signed in as Wren & Hollis); "Request a site like this" unchanged.
- Target: polished, production-worthy experience, not a wireframe.

## Brand personality & voice

- Refined, editorial, premium aesthetic; natural materials, artisanal, small-batch, female founder narrative.
- Copy tone plain and short; materials vocabulary: vegetable-tanned leather, waxed canvas, solid brass, sterling silver.
- Language rule: **no em dashes in any UI copy**; use commas, periods or colons instead.
- Dashboard/data pages stay functional and clear without clashing with brand polish.

## Visual design & UX direction

- **Website**: product cards, product modal, slide-in cart drawer, checkout modal, lookbook lightbox. Product labels Material / Size / Care. Lookbook "Brass and leather", 9 landscape captions.
- **Imagery**: Pexels stock; hero is the woman founder at her leather bench; supporting shots of her hands/workshop; no men as the face of the brand, no other identifiable faces. Portrait for products, landscape for hero/lookbook.
- **Member sidebar** ("My business" and "Community" groups): Billing page added under My business. Plain-text notes (not pills): a-la-carte/discount note under "My business" heading; "Included for all members. Availability follows what the Accessories Council has turned on." under "Community" heading. Sidebar footer keeps "In partnership with the Accessories Council" line.
- **Billing page (member, Wren & Hollis's own fake data; the 12 member CRM contacts are its customers, never Council data)**, four internal tabs with consistent numbers:
  - Invoices: table (customer, invoice #, amount, issued/due dates, status), New invoice modal with line items and Send invoice toast, row actions Copy pay link / Mark paid / Void. Demo only, nothing sent.
  - Reminders: four toggle rules (7 days before due, on due date, 7 after, 14 after), editable template with live preview, "Send reminders to all overdue" with confirm step.
  - Expenses: log (date, category, amount, vendor, receipt placeholder, status), add form, category totals, small monthly bar chart.
  - Membership dues: status with the Accessories Council (paid through, next renewal, amount) + "Download receipt" toast.
- **No discount badges anywhere in the member experience**: all "Member discount" / "Paid by the Council, optional" pills and the ACCESS legend block removed; no discount amounts or prices shown. Overview opens with a plain card: "A la carte features, offered to members at a discount: Website, Dashboard and sales analytics, CRM, Billing, and Analytics for your own site and socials. Ask us about pricing."
- **Network graph (shared component for member and Council tabs)**: lines and nodes in the same transformed container/coordinate system; line layer sized to the bounding box of all nodes with overflow visible; every line computed from actual node centers; refit on first render and on container resize (ResizeObserver). Toolbar lays view toggle, Reset view and zoom buttons in one wrapping row (no overlap). Member tab legend is click-to-hide; Council legend click-to-isolate.
- **Council sidebar**: fixed full-height column (100vh) with own `overflow-y: auto` and ≥48px bottom padding, independent of main scroll; no parent clips it. Every item uses a 20px icon (incl. Review queue and Communications). Add-on/Included tags in a fixed-width right column lining up across rows; unread badges next to label. Group colors: light green Included, plum add-ons, grey Available on request.
- **Overlay/layering rule**: closed drawers that stay mounted need `pointer-events-none` on wrapper + backdrop; prefer returning `null` for closed modals/lightboxes. Watch z-index vs top bar.
- Stack: Vite + React + JSX, Tailwind, Lucide icons, `@/` alias → `src/` (see `.bolt/prompt`).

## Decisions, constraints & rationale

- "Clasp Community" renamed to **"Accessories Council Community"** everywhere in the member experience (tab label, titles, headings, sidebar groups, copy); "In partnership with the Accessories Council" sidebar footer kept. "The Collective" also renamed to "The Council" earlier; internal code identifiers may remain.
- Content-only swaps must not touch layout, styling, components, navigation, or functionality; preserve product ids, prices, stock, sales, ordering when renaming. Full apparel→accessories swap done (12 products). "Materials" category exists in Directory/Network filters, map legend, and Request-a-site form, but not in Ask/Events request types or CRM forms.
- Three fictional materials members (m28–m30: Coastal Tannery, Foundry Nine, Marlow & Sons) with relationship rows so they appear on the network map.
- Shell state (cart, site page, dashboard page, Community tab) persists across experience switches; no auth, no accounts, no Supabase tables. Side effects in `useEffect`, not `useState` initializers; typecheck and production build must pass.
- "Reset demo" restores everything, including new Billing data and the sign-in entry state.

## Open questions & assumptions

- Data is mock/frontend-only; no backend integration confirmed.
- Billing is demo-only; nothing is actually sent (invoices, reminders, receipts).
- Full dashboard feature scope beyond CRM, channels, Directory, Billing not yet enumerated.
- Older flagged talent portfolio images (t4, t9–t11) pointing at old apparel product photos may still need a swap.