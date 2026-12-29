# Revera Designs (demo)

Demo site for [Revera Designs](https://www.instagram.com/revera.designs/), the studio founded by [Niki Kapoor Taneja](https://www.instagram.com/niki_kapoor_taneja/).

The idea is Niki's own rule, posted on Threads on 15 September 2026: proportions matter more than colour, pattern or style. One room goes through the page in that order: sizes, light, colour.

## Run it

    npm install
    npm run dev        # http://localhost:3000
    npm run build && npm start

There is no database and no secret key, so it deploys to Vercel as it is.

## Where things are

| What | Where |
| --- | --- |
| Email, links, booking message, projects, paint colours | `lib/site.ts` |
| Rules behind "Measure your own room" | `lib/sizes.ts` |
| Light and paint mixer (WebGL) | `lib/roomgl.ts` |
| Room measurements and the lines drawn on it | `lib/room.ts` |
| Intro film, scroll frames, light layers | `public/room`, `public/seq`, `public/seq-s` |
| Blender scripts that made the room | `render/` |

## Before it goes live

- The fee for a Design on Call is marked `[Niki to confirm]` in `components/Call.tsx`.
- "New slots open from the first week of January 2027" goes out of date. Change `SLOTS` in `lib/site.ts`.
- The living room is a 3D model, not a Revera project. Replace it or keep the footer note.
- Video covers come from Niki's YouTube channel. Get permission before publishing.
- The form writes an email or a message to paste into Instagram. It does not store anything.
- `robots: { index: false }` in `app/layout.tsx` hides the demo from Google. Remove it at launch.

3D furniture and textures: [Poly Haven](https://polyhaven.com), CC0. Typeface: Mona Sans.
# Spray-max
