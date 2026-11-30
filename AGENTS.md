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

## Project architecture
- Preserve the TanStack Start bootstrap; the public portfolio is client-rendered.
- Keep CV-derived public content centralized in `src/lib/portfolio.ts` to avoid duplicated or inconsistent personal information.
- Keep the profile portrait and orbit animation in `src/components/OrbitPortrait.tsx`; respect reduced-motion preferences.
- Do not reintroduce the removed 3D character/model. Profile and project media are supplied by the owner through the admin media area or `public/images/profile.jpg`.
- The development-only `window.__game` exposes state, reset and fixed-step sim for repeatable movement verification without relying on sandbox frame speed.
- No persistent admin or media management service is connected; do not simulate successful saves or uploads with local state. Integration awaits an existing compatible API.
