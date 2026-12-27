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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Photos and the logo are CDN assets: import the `.asset.json` pointers through `src/lib/images.ts`, never raw image files. Why: keeps the repo light and gives every image one alt text and label.
- Site-wide facts (contact number, project list, disclaimers) live in `src/lib/site.ts`. Why: one place to change when the owner confirms details.
- Owner-editable settings live in the single-row `site_settings` table, read publicly through `src/lib/site-settings.functions.ts` and written only by admins (`user_roles` + `has_role`). Why: the public site renders them during SSR without a session.
- Admin access is granted by email through the private `admin_emails` table and a sign-up trigger, never by hardcoded checks in app code.
