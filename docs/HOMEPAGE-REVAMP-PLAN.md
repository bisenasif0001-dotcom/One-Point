# One Point Homepage Audit & Premium Revamp Plan

## Scope

Yeh audit public website ke root homepage `index.html`, uske styles `assets/site/website.css`, homepage behavior `assets/site/page-home.js`, aur shared shell `assets/site/website-core.js` par based hai. Admin dashboard `dashboard/source` alag product surface hai; yeh plan usko cover nahi karta.

Audit source-level hai. Windows browser inspection tool current page ka URL verify nahi kar saka, isliye visual findings code, content aur layout rules se derive kiye gaye hain. Revamp se pehle target browser size par rendered design review karna chahiye.

## Executive assessment

Homepage mein useful functionality aur trust-building ingredients already hain: service search, fee breakdown, application tracking, nine service desks, local Lucknow support, print studio, student services, FAQs, aur Hindi/English language support. Filhaal page ka impression ek customer-facing services brand se zyada technical service platform / operations console jaisa padta hai.

Primary change visual polish se pehle hierarchy aur language ka hai. Pehle visitor ko teen kaam seedhe dikhne chahiye: **service dhoondhna, application shuru karna, ya existing application track karna**. Internal system labels aur repeated telemetry secondary ho jaayein.

## Kya achha kaam kar raha hai

- Hero mein search, service directory aur application tracking ke direct entry points maujood hain.
- Fee preview government/portal fee aur One Point service charge ko alag dikhata hai; yeh strong differentiator hai.
- Categories, popular services, Student Corner, Print Studio, process, trust, FAQ aur final CTA ka coverage achha hai.
- Local center ka address, desk hours aur phone details ek real-world support story de sakte hain.
- Live catalog se category aur service totals hydrate hote hain; data sahi label ke saath dikhaya jaaye to yeh helpful trust signal hai.
- Responsive breakpoints aur reduced-motion handling pehle se hain; redesign mein inhe preserve karna chahiye.

## Main design issues

### 1. Hero mein bahut saare equal-priority elements

Ek hi viewport mein generic headline, paragraph, long search placeholder, popular chips, do CTAs, teen-tab workbench, aur chaar-metric bar compete karte hain. Search ka main task clear hai, lekin usse pehle/saath hi user ko "One Point Central OS", "SYNCED", "LIVE DB PRICING" aur infrastructure status dikhte hain.

### 2. Customer language ki jagah internal product language

"Central OS", "Infrastructure Telemetry", "live DB pricing", "workflow engine", "6-stage pipeline" jaise labels technical credibility dene ki koshish karte hain, lekin aam citizen ke liye yeh extra explanation maangte hain. Inko benefit-led copy se replace karein: fees pehle se clear, document checklist, local operator support, aur application updates.

### 3. Tracking aur live status dohraye gaye hain

Hero workbench mein Quick Track aur Desk Status tabs hain; hero CTA bhi Track Application hai; neeche telemetry band mein ek aur order lookup aur service/gateway status diya gaya hai. Same intent ko baar-baar dikhane se page lamba hota hai aur primary task ki importance kam hoti hai.

### 4. Counts ka scope visitor ko samajh nahi aata

Copy mein 195+, 180+, 181, 162, 08 desks aur 9 desks jaise numbers aate hain. Kuch initial HTML fallback hain aur kuch live data se update hote hain; 8 core desks + Print Studio ka 9 total bhi ho sakta hai. Current presentation yeh distinction explain nahi karti. Ek canonical data source aur clear labels rakhein, jaise “8 citizen/business categories + Print Studio” aur “X active services”.

### 5. Trust signals ko proof aur context chahiye

Security, payment gateway, “Verified” aur live-status claims high visibility par hain. Inhe tabhi highlight karein jab current implementation unhe back kar sake. Testimonial cards mein generic attribution “Verified Citizen Desk Review” jaisi wording ko genuine, permissioned customer proof se replace karein; warna testimonial section ko verified process, fee policy, local desk details aur real support access par focus karein.

### 6. Premium visual language abhi zyada layered hai

Blue-to-gold text gradients, blue/gold ambient glow, mesh, multiple card treatments, mono uppercase labels aur prominent status pills ek saath use ho rahe hain. Yeh “powerful” feel de sakta hai, par restraint aur consistency kam karta hai. Premium fintech inspiration ko clean typography, precise number layout, strong contrast, polished fee card aur disciplined spacing se lana chahiye—not har panel ko dashboard widget banakar.

### 7. Hindi/English experience ko ek saath complete karna hoga

Shared i18n mein hero aur kuch section headings translated hain, lekin dynamic service cards, workbench labels, trust copy aur kai lower-page sections hard-coded English mein hain. Language toggle ke baad end-to-end journey ek hi language mein consistent rehni chahiye.

### 8. Tab controls ki accessibility polish chahiye

Hero workbench buttons `role="tab"` use karte hain, lekin visible markup mein tab-to-panel relationship (`aria-controls` / `tabpanel`) complete nahi dikhta. Redesign mein focus state, keyboard navigation, selected state aur panel relationship ko explicitly define karein.

## Recommended design direction

**Premium fintech-inspired citizen-services platform** — trusted, clear aur modern; actual bank ya financial product jaisa imply kiye bina.

- **Palette:** deep ink/navy anchor, warm off-white surfaces, ek confident cobalt primary action, emerald sirf confirmed/success states ke liye, aur muted gold ko rare accent rakhein. Blue + gold + green ko ek hi hero gradient mein mix na karein.
- **Typography:** existing Plus Jakarta Sans ko headline aur Inter ko body/UI ke liye use karein. JetBrains Mono ko sirf order IDs, prices ya short numeric values tak limit karein.
- **Surfaces:** ek consistent border, radius aur shadow scale; hero ke bahar zyada glass/blur effects nahi. Whitespace aur alignment se premium feel aaye.
- **Imagery:** real print-studio aur local support imagery jahan relevant ho; abstract grid/orb ko background decoration tak limit karein. Hero ka right visual ek crisp customer-facing fee/receipt preview ho.
- **Motion:** subtle hover/reveal only, reduced-motion preference respect ho, aur interaction ke bina user ko hidden content par depend na karna pade.

## Proposed homepage structure

1. **Compact navigation:** Services, How it works, Student, Print Studio, Help; right side par “Track application” aur “Sign in”. Mobile mein service search tak jaldi pahunch.
2. **Benefit-first hero:** ek specific headline, short explanation, dominant service search, 3–4 example service chips, primary “Find a service” action aur secondary “Track application”.
3. **Single trust strip:** itemized fee quote, local assisted support, aur application updates—sirf verified claims.
4. **Hero preview:** ek service ka actual fee card: government/portal fee, One Point assistance charge, total, expected next step, “View service” CTA. Quick Track aur infrastructure telemetry ko yahan se hata kar separate simple route/section mein rakhein.
5. **Service categories:** eight non-studio service desks ko scannable cards mein dikhayein; Print Studio ko separate visual tile rakhein aur total desk count ko clearly explain karein.
6. **Popular services:** price/fee clarity, needed documents ka short hint, duration agar verified ho, aur ek obvious “Get assistance” CTA.
7. **How it works:** 6 backend-sounding steps ko 4 simple customer steps mein group karein: service choose, details/documents share, quote/payment confirm, progress/delivery track.
8. **Special journeys:** Student Corner aur Print Studio ko compact editorial feature cards ke roop mein rakhein; unki detail apne destination pages par rahe.
9. **Trust and local support:** fee policy, privacy/document handling, support hours/location, payment/receipt clarity, aur authentic reviews only.
10. **FAQ + final CTA:** high-intent objections answer karein; footer se pehle ek focused CTA, 2–3 competing actions nahi.

## Execution plan

### Phase 0 — Claims aur content cleanup

- Homepage par har count ka definition aur data source likhein; fallback values ko live labels ke saath mix na karein.
- Payment, encryption, “verified”, availability, duration aur review claims ko current product behavior/real evidence se confirm karein.
- “Private assistance desk, government authority nahi” disclosure ko clear but low-friction placement dein.
- Hero, category, fee, tracking aur CTA copy ko English/Hindi dono mein ek saath finalize karein.

### Phase 1 — Journey aur wireframe

- Desktop aur mobile first-screen wireframe banayein.
- Hero ka ek primary task choose karein: service discovery. Tracking ko ek secondary, easy-to-find route rakhein.
- Hero workbench ke useful fee preview ko retain karke usse simple customer quote card banayein; repeated status widgets merge/remove karein.
- Section order aur page length ko upar diye structure ke saath lock karein.

### Phase 2 — Visual system

- Color, type, spacing, card, button, input, focus aur status tokens standardize karein.
- Cobalt CTA, navy hero, bright readable surfaces aur restrained accent apply karein.
- Price formatting, labels aur CTA placement ko cards ke across consistent banayein.
- Existing brand mark aur service photos ko fit karein; new decorative graphics sirf real information ko support karne ke liye.

### Phase 3 — Homepage implementation

- `index.html`, `assets/site/website.css`, `assets/site/page-home.js` aur i18n strings ko agreed wireframe ke mutabik update karein.
- Ek customer-facing search path, ek fee-preview interaction, ek tracking route, aur ek canonical live catalog source retain karein.
- Mobile order, readable text, 44px-class touch targets, visible keyboard focus aur complete Hindi/English state implement karein.

### Phase 4 — Review and release readiness

- Desktop aur narrow mobile par above-the-fold layout, lower-page rhythm, text overflow aur image crops visually review karein.
- Keyboard-only search, category filters, workbench/fee card, FAQ aur tracking navigation verify karein.
- Final copy ke har live/security/payment/review claim ko product behavior ya owner-approved evidence se match karein.

## Success criteria

- First screen dekhkar visitor ko turant samajh aaye: One Point kis cheez mein help karta hai, main action kya hai, aur price clarity kaise milegi.
- Desktop hero mein ek H1, ek dominant search, ek primary CTA, ek secondary tracking route, ek fee-preview card aur ek compact trust strip ho.
- Mobile par service search aur primary action decorative visual se pehle aayein; content 1-column mein readable rahe.
- Hero aur lower telemetry band mein duplicate tracker/status cards na hon.
- Service/desk counts ek explainable source se aayen aur total vs. category scope clear ho.
- No unsupported “secure/live/verified” claim ya generic testimonial prominently appear kare.
- Hindi select karne par homepage ka main journey Hindi mein complete ho, bina English-only dynamic panels ke.

## Audit references

- Homepage structure and hard-coded copy: `index.html`
- Homepage rendering, catalog counts, workbench behavior and tracking: `assets/site/page-home.js`
- Shared categories and local-business details: `assets/site/website-core.js`
- English/Hindi dictionary: `assets/site/i18n.js`
- Theme, cards, hero layout and responsive breakpoints: `assets/site/website.css`
