# Storyboard and interaction guide

Design a personal screening, from the opening credits to a keepsake. Draft the headline, underlying rows, visualization and interaction for each scene before coding. Use a different rhythm for a big reveal, a quiet aside and a dense chart. Let the viewer pause and inspect any claim.

## Choose the scenes

A full diary can support the following sequence. Combine or drop chapters when the evidence is thin. A handful of entries can make a strong short story with a cover, a timeline, a pair of films, a memorable moment and a card.

| Scene | Evidence and treatment |
| --- | --- |
| Opening credits | Use the year, a chosen name if provided and a striking poster from the viewer's top tier. Break ties with an explicit like or a good narrative connection. With no ratings, open on the first screening. |
| The year in tickets | Reveal the number of viewings behind a wall of covers. Distinguish unique films from viewings. Open a searchable diary on tap. |
| Time in the dark | Sum known runtimes per viewing. Pair the shortest and longest verified titles. Show how many entries have a runtime. |
| Calendar | Chart months or weeks and mark active days. Keep empty months visible within the covered period. A bar opens precisely the contributing screenings. |
| An unusual day | Recreate the busiest day's double feature or a streak. Respect ties and avoid asserting same-day order without timestamps. Call a trilogy by name only after verifying the relationship. |
| Genre mix | Compare two recurring genres. Show a surprising overlap by naming an actual example. Count each tag once per viewing. |
| World tour | Highlight production countries, with a filterable list as an accessible alternative to a map. Explain that co-productions can appear in multiple groups. |
| Across decades | Compare release decades or the earliest and latest release. Keep release years separate from dates watched. |
| Directors | Give recurring filmmakers a row of films. Use distinct titles to measure range. Include co-directors. |
| Familiar faces | Follow one actor across roles. State whether the cast data is complete or limited to top billing. |
| Ratings | Show the original score scale and distribution, the mean of rated viewings and the unrated count. Link each score to its films. With no ratings, use another fact such as most active weekday. |
| Top shelf | Feature the viewer's highest actual scores, even when no film received a perfect rating. Distinguish likes and explicitly named favorites from high scores. |
| Encore | Revisit a flagged rewatch or a work with multiple entries. Compare scores only when recorded for both dates. Otherwise use a meaningful first and last pairing. |
| One personal detail | Tell a tiny story supported by two independent facts, such as discovering a director and watching another of their films the following day. Offer a poster or ticket to inspect the connection. |
| Coming attractions | Give each suggested film a ticket, a short spoiler-free premise, a specific reason tied to this diary and verified film links. Keep recommendations outside the diary, charts and quiz counts. |
| End credits | Return to the opening palette, summarize a few verified numbers and offer a 1080 × 1620 PNG card, replay, a film index and a short quiz. |

## Make the program personal

1. Prefer the viewer's watchlist. Deduplicate candidates and exclude works already seen across **all** available years, including the watched catalog. Confirm remakes and alternate titles. If the history is incomplete, say the choices are absent from the supplied records. If the watchlist is short, distinguish any additional researched suggestions. Respect watchlist-only requests.
2. Match an explicit high score, like or recurring interest to a specific theme, performer, technique or director in the suggestion. Explain that connection in a sentence. Alternate tone, length, eras and countries where the data allows. Check film IDs, credits, release year, runtime, premise and poster alignment.
3. For a year-end program calculate the actual local date range. When asked for every day until New Year, include today and December 31 of the requested year. Advance one calendar day at a time, place one distinct pick on each date and derive all dates, counts and captions from the resulting collection. Avoid using a UTC timestamp for local midnight. Highlight the local day and open its ticket by default. Keep the entire schedule discoverable. For a completed year, use an undated next-watch program unless the user requested a historical calendar.
4. Give the quiz one verifiable answer per question. Derive choices from the viewer's own films or facts. Check for ties, translations that collapse distinct choices, and questions answered by missing metadata. Skip the quiz if the diary cannot support it.

## Build and check the experience

- Choose an original palette, expressive headline face, readable body type and a motif drawn from this diary. Vary the composition across chapters. Keep supporting prose brief and write it in the viewer's voice only if asked.
- Hold the opening and closing screens. Give timed chapters roughly 10–16 seconds, with progress segments and previous/next controls. Support focus return, Escape, accessible labels and a manual path through every scene. Keep taps on posters distinct from swipe gestures.
- Keep stable event keys and separate film keys. Build charts and filters from the same rows. Derive chapter count, duration, quiz and PNG from the final dataset. Never use positional references to someone else's diary.
- Inline fonts, artwork, styles and scripts in the offline build. A Vite single-file build with local asset imports is one option. Load fonts and decode images before exporting the card. Draw a fallback for every missing poster.
- Test with a repeated film, two entries on one date, a missing score, a missing poster and an empty optional group. Verify the first and last recommendation dates, no gaps or duplicates, and the local midnight boundary. Check the longest translated heading, longest title, keyboard-only navigation, an open dialog during playback, blocked audio and the downloaded image.
- Inspect the final bundle, including metadata and social previews. Exclude unrelated dates, reviews, private notes, full watchlists and identifiers that the viewer did not choose to share.
