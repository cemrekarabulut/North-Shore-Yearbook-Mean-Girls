# Film photo checklist

Use these names under photo-inbox/ or public/media/film/. JPG, PNG and WebP originals are supported. Complete the matching entry in public/media/film/credits.json and run npm run images. One portrait serves both the group card and profile.

| Source path | Target | What to capture | Preferred native pixels |
|---|---|---|---|
| plastics/group.jpg | plastics spread | All four Plastics clearly separated in one frame | Landscape 1600 × 900 or larger |
| regina-george/portrait.jpg | plastics card and profile | Clear in-character close-up of Regina George | Portrait crop 800 × 1000 or larger |
| gretchen-wieners/portrait.jpg | plastics card and profile | Clear in-character close-up of Gretchen Wieners | Portrait crop 800 × 1000 or larger |
| karen-smith/portrait.jpg | plastics card and profile | Clear in-character close-up of Karen Smith | Portrait crop 800 × 1000 or larger |
| cady-heron/portrait.jpg | plastics card and profile | Clear in-character close-up of Cady Heron | Portrait crop 800 × 1000 or larger |
| art-freaks/group.jpg | art-freaks spread | Janis and Damian together | Landscape 1600 × 900 or larger |
| janis-ian/portrait.jpg | art-freaks card and profile | Clear in-character close-up of Janis Ian | Portrait crop 800 × 1000 or larger |
| damian-leigh/portrait.jpg | art-freaks card and profile | Clear in-character close-up of Damian Leigh | Portrait crop 800 × 1000 or larger |
| faculty/group.jpg | faculty spread | A North Shore school-office or classroom scene | Landscape 1600 × 900 or larger |
| sharon-norbury/portrait.jpg | faculty card and profile | Clear in-character close-up of Sharon Norbury | Portrait crop 800 × 1000 or larger |
| ron-duvall/portrait.jpg | faculty card and profile | Clear in-character close-up of Ron Duvall | Portrait crop 800 × 1000 or larger |
| george-house/group.jpg | george-house spread | A George house interior | Landscape 1600 × 900 or larger |
| kylie-george/portrait.jpg | george-house card and profile | Clear in-character close-up of Kylie George | Portrait crop 800 × 1000 or larger |
| june-george/portrait.jpg | george-house card and profile | Clear in-character close-up of June George | Portrait crop 800 × 1000 or larger |
| aaron/group.jpg | aaron spread | Aaron in calculus class | Landscape 1600 × 900 or larger |
| aaron-samuels/portrait.jpg | aaron card and profile | Clear in-character close-up of Aaron Samuels | Portrait crop 800 × 1000 or larger |
| the-guys/group.jpg | the-guys spread | Kevin at a Mathletes event (no shared scene with Jason is required) | Landscape 1600 × 900 or larger |
| jason/portrait.jpg | the-guys card and profile | Clear in-character close-up of Jason | Portrait crop 800 × 1000 or larger |
| kevin-gnapoor/portrait.jpg | the-guys card and profile | Clear in-character close-up of Kevin Gnapoor | Portrait crop 800 × 1000 or larger |

Minimum / ideal counts: Plastics 5/5, Art Freaks 2/3, Faculty 2/3, George House 2/3, Aaron 1/2, The Guys 2/3. Total 14/19.

Existing winter and Halloween shots are listed in PHOTO_QUALITY.md. For replacements use the matching frame key as the input path.

## Verify against the film

- Karen’s round ears, Regina’s white bunny ears, Cady’s veil and teeth, and Gretchen’s pointed headband and glossy sleeves are visible. Gretchen’s animal species is left unspecified.
- The tour names Freshmen and ROTC while showing Cady reading the map. All four tables use distinct drawn emblems until a credited table photograph is available. Optional replacement table photographs must establish the group identity from the same sequence.

### Timeline cues to verify against the film
Approximate editorial slider positions; adjust after reviewing the film.

- Minute 0 — New school
- Minute 6 — A hand-drawn map
- Minute 12 — An invitation
- Minute 17 — Wednesday in pink
- Minute 22 — Calculus class
- Minute 31 — Halloween party
- Minute 36 — The plan
- Minute 51 — Playing the part
- Minute 67 — The house party
- Minute 76 — Pages in the hallway
- Minute 90 — Spring Fling

## Current group and portrait prints

All six group spreads and all thirteen character portraits have credited film photographs. See PHOTO_QUALITY.md for the actual pixel dimensions. The Plastics arrows are calibrated for the hallway photograph. Update their positions when replacing it. The six small square object stickers in public/media/props are decorative artwork.


## Scene edition inventory

Paths below are relative to photo-inbox/. Every shipped source has its own URL and caption in public/media/film/credits.json. For replacements prefer 1280 pixels or more in native landscape width. The pipeline also accepts smaller identified crops.

| Target | Exact files or numbered range | Minimum / ideal | Contents |
|---|---|---|---|
| Halloween | halloween/party-wide.jpg, halloween/arrival.jpg, halloween/regina.jpg, halloween/karen-mouse.jpg, halloween/gretchen-costume.jpg, halloween/cady.jpg | 6 / 6 | Party group, bridal entrance, bunny costume, mouse gesture, pointed headband, exit |
| Winter show | winter/stage.jpg, winter/close-up.jpg, winter/audience.jpg, winter/track-stops.jpg, winter/cady-singing.jpg, winter/audience-joins.jpg, winter/costumes.jpg, winter/gretchen-costume.jpg, winter/karen-costume.jpg | 6 / 8 (9 supplied) | Stage entrance, track interruption, solo, singalong, all four costumes and auditorium reaction. For replacements supply native width ≥1280 px, especially the small collision print and individual costume crops. |
| Wear Pink | pink/group.jpg, pink/first-wednesday.jpg | 2 / 2 plus existing portraits | Lunch in pink, Cady in borrowed polo |
| Lunch Table | lunch-invite/01.jpg through 06.jpg and lunch-refusal/01.jpg through 06.jpg | 4 / 6 per scene | Ordered shots of the meeting and the later refusal |
| Lunch Map | map/janis-tour.jpg, map/janis-damian.jpg, map/plastics.jpg | 3 / 7 | Cady reading her guide and two identifiable tables. For the four remaining tables, provide map/freshmen.jpg, map/rotc.jpg, map/preps.jpg and map/jv-jocks.jpg, each showing that group at its own table in Janis’s tour. Use native width ≥1280 px, add the credit, source and visible details, then run npm run images. |
| Friendship Threads | threads/beat-01.jpg through threads/beat-11.jpg | 0 / 11 extra | Optional narrative stills in chronological order. Existing scene photos are reused where appropriate. |

All six former 480 × 270 scene slots have replacements. Original dimensions and export sizes appear in PHOTO_QUALITY.md. No synthesized enlargement is used.

## Field edition — supplied originals only

Paths are relative to photo-inbox/. Aim for native width ≥1280 px, no upscaling.
Add the credit, source and a caption describing the visible action to
public/media/film/credits.json, then run npm run images.

| Spread | Minimum / ideal additional | Exact filenames and intended subject |
|---|---|---|
| Spring Fling | 6 / 8 | spring-fling/announcement.jpg (announcement), on-stage.jpg (Cady on stage), crowd.jpg (audience), crown-break.jpg (tiara breaking), sharing.jpg (passing pieces), aftermath.jpg (after the presentation). Optional crown-detail.jpg and crowd-reaction.jpg in the same folder. |
| Karen’s Forecast | 0 needed to run, 1 / 2 new host prints | forecast/karen-host.jpg (Karen, suitable close-up), forecast/karen-alternate.jpg (different expression). The delivered host is the credited 1920×1080 lunch-invite/06 cafeteria frame. |
| Lunch gate | 0 / 0 | Existing invitation and refusal strips supply the verdict prints. |

Verify against the film before adding captions: the recipients of particular
shards, exact positions in crowd shots and the interior attributed to each
Toronto school. The eight animated shards are a decorative choice.

### v21 checks against the film

- Discovery copy describes visible costume and hallway details. Coordinates reuse the calibrated crop targets in the film manifest.
- The Weather Studio, SVG wardrobe, character interactions and post-credits card are original scrapbook embellishments.


## v22 film prints

- Spring Fling uses the existing stage portrait of Cady and Mr. Duvall and the existing crowd frame. Both are listed in `public/media/film/credits.json`. Stage sources and the original portraits are included.
- Karen’s television uses `lunch-invite/06`. The photo stays inside the TV frame, separate from the animated sky.
- `objectPosition` in the credits file sets the focal point of cropped prints. Run `npm run images` to carry it into the responsive manifest.
- The four cafeteria tables without verified individual frames use emblems. Cady, Janis and Regina use credited film portraits.

## v23 camera prints

Through Mom’s lens uses the existing `winter/audience`, `winter/track-stops`, `winter/cady-singing`, `winter/audience-joins` and `winter/costumes` entries. The 847 px track-stop original is kept as a smaller print. A higher-resolution copy would only be needed if that print is later enlarged.
