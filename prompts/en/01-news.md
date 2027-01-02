# Scheduled 1-Page Comic

The execution slot is [local date and time], and the time zone is [time zone]. Check the shared runtime rules and previous production records first. Exclude stale slots whose scheduled time has already passed, and never batch-post unprocessed slots.

## Tracking Case, Adopted Revision, and Verification Conditions

- **Identify the case**: Check the date, slot, time zone, work ID, and any existing job before starting. If the same slot is already in progress, do not start a new run.
- **Bind verification conditions**: Record the search window (start and end timestamps), source URL and original publication timestamp, cross-slot deduplication result, adopted revision (PNG and JSON version), skip reason, and serial placement together.
- **Redo only affected checks on change**: If a source figure or fact changes, re-verify the source and script facts. If artwork is edited, re-run only the affected panels, adjacent beats, and final export review. If only distribution copy or links change, keep the adopted page intact and re-check only the copy, spoiler risk, and links.
- **No fabricated records**: Never mark an unsearched topic, an unopened article, or an uninspected image as verified. Report "no candidates found" and "search failure" separately and truthfully.

## Production Steps

1. **Topic discovery and primary verification**: Only when search is authorized, look for topics first published between the specified window start (for example, midnight 15 days before the search date) and the search start time. Open the full text of the primary announcement or a reliable news report and verify the date/time, subject, event, and source URL. Do not confuse an update date with the original publication date, and exclude candidates with conflicting figures. Report no candidates found and search failure separately.
2. **Candidate screening and deduplication**: For each candidate, write one line each for "Opening image / Whose expression changes and how / What is revealed at the end." Check all past slots to exclude the same event, paraphrased versions of the same article, and similar visual highlights or punchlines. Do not reject a candidate merely because it shares a genre. Skip any slot that cannot be told visually.
3. **Separate facts from fiction and write the script**: Clearly separate verified facts from fictional reactions. Never invent quotes or statements for real people, and do not reuse article photos or long text excerpts. Check your original character sheets and write a 1-page script.
4. **Draw and review**: Only when production is authorized, create a 1-page color comic with a title header in Super FURU AI 4-koma System. Do not add a separate cover page. Match reading order, camera angles, and focal panel size to each beat. Review the finished page using [prompts/en/05-review.md](05-review.md).
5. **Save outputs and one next step**: Save the applicable records among the adopted PNG, production JSON, topic and punchline, source and verification timestamp, draft distribution copy, skip reason, and verification conditions. Record **one concrete next step** for handoff or resumption, and do not send.

## Serial Reconciliation and Stop Conditions

For serial publication plans, record the date, existing series, volume/episode, and added page position. When grouping multiple works by day, count episodes and works separately. If a destination's external state is unknown, reconcile without resending. See [publication coverage](../../PUBLICATION.md). Do not send anything during practice.
