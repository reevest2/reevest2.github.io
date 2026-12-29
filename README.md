# reevest2.github.io
https://reevest2.github.io/

Next chapter of the story: in `four-players-one-van.html`, copy one whole `<section class="sec chapter" ...>`, paste it above the line `NEXT CHAPTER`, and give it a new `id`; its number comes by itself.
Then update the lead picture, "Where each player stood" and "What comes next", and save the changed drawings again as PNG in `media/`.

New experiment post: copy the newest `posts/*.txt`, name it `2026-12-30-0600-short-title.txt` (or `-evening-` for the time) and change the words; the script says what is missing.
Then run `node posts/make.mjs`. It makes the page, the PNG (with the Chrome or Edge on the computer) and the list `experiment-posts.html`. `--check` only checks.
Without a drawing, the picture is a road with the four players on it, placed by the middle word of "Where each player stands": van, out, house, town, lab, gym or ?.
For a drawing of your own, add `posts/<same name>.svg` (1200 x 630) and a line `Picture:` that says in words what is on it.
