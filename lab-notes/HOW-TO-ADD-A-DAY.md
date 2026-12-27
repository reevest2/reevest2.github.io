# How to add a day to the Lab notes

One day is one small text file. No program has to be run.

1. Copy the newest day file in this folder. Name the copy after the day: `2026-12-27.txt` (year, month, day).
2. Change the words in it.
3. Open `days.txt` and add the date on a line of its own. The order does not matter; the page sorts it, newest first.
4. Check it (below), then publish the site as usual.

## The fields

| In the file | What to write |
|---|---|
| `Headline:` | One line, about ten words at most |
| `Number:` | One number, digits only if you can |
| `Number means:` | One or two sentences that say what the number is |
| `## What we learned today` | Three to five lines, each starting with `- `, each one thing |
| `## Something that surprised us` | A few sentences |
| `## What broke, and what we did about it` | A few sentences. A failure is welcome here |
| `## Picture` | Leave this part out if you have no picture |
| `Dots:` | A picture of dots that sort themselves: `13 settled by a rule \| 15 everyday values`. Use a plain upright line between groups, up to four groups |
| `Before:` | The sentence above the dots before they are sorted |

The page adds by itself: the date, and the line that says everything was tried on our own examples only.

## The limits, for every entry

- No names of people.
- Nothing about anybody's job, employer or private product.
- Never the name of the tabletop game, or its books. Say "Two Fighters".
- No details of protected or hidden tests: not what is in them, where they are, or how they are guarded.
- No open weakness that somebody could use. Say "a safety check found nine faults; all are being closed", not how a fault works.
- No inside numbers: no change numbers, no codes, no file names.
- Every claim is true on that day. If you cannot check it, leave it out.
- Nothing that says or hints that it works on other people's products. So far it was only tried on our own examples.

Go through the entry line by line against this list before you publish.

## How to check it before publishing

1. In a terminal, in the site's folder, run `python -m http.server 8080 --bind 127.0.0.1`
2. Open `http://127.0.0.1:8080/lab-notes.html`. The new day is at the top.
3. Open `http://127.0.0.1:8080/lab-note.html?day=2026-12-27&check=1` with the new date. With `check=1` the page lists anything missing or too long. "Nothing missing" means the form is right; it cannot tell whether the words are true.
4. Look at it in a narrow window too, for phones.
