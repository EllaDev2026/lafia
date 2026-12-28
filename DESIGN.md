# LAFIA: design, limits and AI log

## Design

Four CSV files → row-by-row cleaning → made-up IDs and shifted dates → MySQL → counts only.

- **Ingestion.** Files are streamed, so size is not limited by memory. New data replaces the old data only after
  everything succeeded. No patient ID or answer is written in the code.
- **What we found in the data.** 1,249 observation rows are exact repeats. 27,443 rows use another spelling of a
  unit. Globulin is labelled `g/L` with values of 2 to 3.5, which only make sense in `g/dL`, so we fix the label and
  not the number. 70 prescriptions end before they start: the end date is erased and the row is kept. 2,222 rows are
  dated after death (mostly death certificates): kept and counted. 2,144 rows hold ECG images or traces, which could
  identify someone: the content is removed and the row is kept.
- **Dates.** We keep the calendar day written in the file and never convert time zones.
- **Privacy.** Names, addresses and ID numbers become keyed hashes (HMAC-SHA256). The key is random, stays on the
  computer and is never published. Columns we do not need (city, GPS position, birthplace, costs) are not stored.
- **Date shifting (bonus).** All dates of one patient move by the same 1 to 365 days. The 18th birthday is shifted
  too, so the age test stays exact and the answer is still 66.
- **Our own feature: the difference guard.** Refusing counts under 10 is not enough. If one question returns 66 and
  a near-identical one returns 65, subtraction reveals one person. LAFIA remembers the groups already counted and
  refuses a new one that differs by 1 to 9 patients. The idea comes from the last sentence of the privacy question
  in the brief: we built what it only asked us to describe.

## Check of the answer

A separate Python script, using the raw files and none of the LAFIA code, also gives 66 (382 patients with diabetes,
215 of them on metformin, all adults when they started).

## Limits, and what we left out

- The difference guard compares questions two by two. Three or more combined questions can still leak, and a refusal
  is itself a small hint. A real service would add accounts, a question budget per researcher, and random noise.
- The guard depends on the order of questions, and starts again when data is reloaded.
- The login is a demonstration. Real use needs verified accounts and encryption.
- Medical codes other than those in the brief appear in English. Brand names we do not know are kept as written.
- A lab code missing from our unit list keeps its original unit.

## AI log (draft, to be reviewed by the author)

- **Used for:** Claude Code wrote most of the code, tests and this document, from the author's instructions on the
  screens, the audience and the scope.
- **What it got wrong:** it first filled the dashboard with invented numbers; it assumed every text value was short,
  and the load crashed on ECG images; an error message printed data rows; a style clean-up broke the page layout.
- **What was changed or rejected:** all invented numbers were removed; repeated and overloaded screens were
  simplified; a rule that also compared each count with the total number of patients was dropped, because it could
  refuse correct answers on a small folder.
