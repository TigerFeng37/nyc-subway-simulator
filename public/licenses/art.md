# Images and marks

Every advertiser, product, business and slogan in the game is fictional. The authors do not represent any transit operator, and the project has no affiliation with the MTA.

- `public/art/car-ads.png` (2 x 4 cards, 1024 x 512 each) and `public/art/posters.png` (2 x 2 posters, 627 x 627 each) are placeholder, type-only advertisements rendered by `scripts/art/ads.mjs`. They can be replaced with generated artwork that keeps the same grid (see the GPT-6 Astra prompt pack in the project files).
- `public/art/facades.png`, `boulevard.png` and `riverside-trees.png` are generated images for buildings, streets and riverbanks. They are left over from the original game and are due to be replaced with New York scenes.
- `public/art/photo/*.webp` are per-line introduction images left over from the original game and are due to be replaced with renders of the New York trains.
- Route bullets on trains and station signs are drawn in code (`src/train/nyc.ts`) as plain circles and diamonds in the public GTFS route colours. Station name tablets are drawn in code with an original border pattern.
- `public/mark.svg` is the game icon.

Original images and marks are not covered by the MIT licence of the code. Ask the rights holder before redistributing them on their own or using them in another work. Third-party material follows its own terms.
