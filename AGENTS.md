<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Habit tracker
- All app data lives in browser localStorage via src/lib/store.tsx; no backend. Why: the user requires data to stay on the device only.
- Dates are YYYY-MM-DD strings in India time (istDate in src/lib/habits.ts). Why: days run midnight to midnight IST.
- Streak and CSV logic stays pure in src/lib/habits.ts with tests in src/test/habits.test.ts. Why: rules are easy to verify.
- src/lib/sample-data.ts is generated from the uploaded sample log and is seeded on first open only.
- Reward claims and Cold Day dates live in the device-only app data; pure helpers reconcile milestone claims and redemption so reloads and repeated ticks cannot reclaim the same milestone.
- Cold Day dates apply across all habits, and streak/CSV helpers consume them without modifying completion logs so freezes never fabricate completed tasks.
- Weekly and monthly reports share the existing review route and pure src/lib/reports.ts helpers; period summaries keep Cold Days separate from completions so switching views never changes stored data.
