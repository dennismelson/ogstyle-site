# Image credits

## App screenshots (`screens/`)

Captured 2026-11-22 from the real OGSTYLE app (Android emulator, debug build)
against a **scratch database seeded with demo data only**
(trim-time `SEED_PROFILE=screens`). No real customers, shops, phone numbers or
bookings appear. Names such as "Arjun", "Joseph Antony" and the shop names are
seed fixtures.

- Location was mocked to Kanyakumari town (8.0860, 77.5410). The screens
  profile adds three fictional demo shops there (Cape Gents Hair Studio,
  Sandpiper Ladies Parlour, Sea Breeze Unisex Salon).
- Re-shot 2026-11-22 after the demo shops were renamed: four names in the
  first set matched real businesses in Nagercoil and Kanyakumari on Google
  Maps, and the rest were renamed as a precaution (trim-time
  `seed-data/catalogue.ts` has the naming rule). Shops show their area only,
  with no street address.
- Every shop uses the new-shop defaults: a 10% advance (₹680 → ₹68 online,
  ₹150 → ₹15) with a ₹10 minimum. This applies to the screens captured on
  2026-11-22; `06-choose-time.webp` and `07-review.webp` were re-shot later
  (below).
- `06-choose-time.webp` and `07-review.webp` were re-shot 2026-12-15, the same
  way and with the same demo data, after the booking fee replaced the advance
  (app 0.20.0). They show the booking fee for a ₹680 booking (₹20 online, the
  full ₹680 at the shop) for a customer who has booked before. `07-review.webp`
  is scrolled down so the "Pay now" and "Pay at the shop" lines show; its coupon
  field no longer has a placeholder naming a code, so nothing was blanked.

The shop photos inside the screenshots are free stock photos, listed below.
They are placeholders until real shop photos replace them.

## Shop photos shown inside the screenshots

Each licence was read on the photo's own page on 2026-11-21. None is an
Unsplash+ image. Each was also checked by eye for recognisable faces and brand
names; three candidates were rejected for visible signage, branded products or
posters of faces.

| Used for (seed key) | Photo page | Photographer | Licence |
|---|---|---|---|
| barber1, barber4 | https://unsplash.com/photos/AXurvQTtO3Y | Barney Goodman | Unsplash License |
| barber2 | https://unsplash.com/photos/QmH_pfIuojQ | Waves Barbershop | Unsplash License |
| barber3 | https://unsplash.com/photos/4y50IXfnaIo | Ten | Unsplash License |
| salon1, salon3 | https://www.pexels.com/photo/black-shiny-cabinet-with-cosmetics-at-beauty-shop-13068377/ | Max Vakhtbovych | Pexels License (page states "Free") |
| salon2, unisex2 | https://unsplash.com/photos/_Fy7Kq0w6OI | Barney Goodman | Unsplash License |
| unisex1 | https://unsplash.com/photos/LGXN4OSQSa4 | Benyamin Bohlouli | Unsplash License |

Licence texts: https://unsplash.com/license · https://www.pexels.com/license/
Neither licence requires attribution; it is recorded here anyway.

Staff avatars are not shown: the screens profile clears them (the seed's
pravatar.cc images have no licence we can cite).

## Fonts (`../fonts/`)

Bodoni Moda, Archivo, Noto Sans Tamil, SIL Open Font License 1.1. The licence
files sit beside the fonts.

## Icons

Lucide (https://lucide.dev), ISC License. Inline in `index.html`.

## Share image and touch icon

`og.png` and `apple-touch-icon.png` were made for this site from the fonts and
the Home screenshot above.
