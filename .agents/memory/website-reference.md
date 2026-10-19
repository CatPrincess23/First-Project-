---
name: Updated website reference
description: Which website to use when discussing the user's updated Whimsical Writer design.
---

The user identified https://whimsicalwriter.vercel.app/documents as their updated website and asked us to make sure we are viewing that version.

**Why:** Earlier visual work used the Replit preview; the user subsequently updated the external website.

**How to apply:** Consult the supplied live website for visual reference. Do not assume the workspace code or canvas preview matches the external deployment, or that editing local code updates Vercel.

Keep the locally designed landing page as the public entry page. “Let’s get started” must open the sign-in / continue-as-guest page, not the dashboard directly. Only after sign-in or choosing guest should visitors enter the updated gold app.

**Why:** The user clarified that the gold dashboard is the destination after the landing page, not a replacement for it. An earlier whole-app sync incorrectly removed the landing page.

**How to apply:** Preserve the landing page during future syncs. Keep the entry flow as landing page → sign-in or continue as guest → updated gold dashboard. Preserve Replit's managed preview configuration. Keep the user's existing external Clerk instance; do not provision a different user store merely because the local preview lacks credentials.

The user also requires the Build preview to open on the landing page, not the sign-in screen.

**Why:** They repeatedly reported seeing sign-in in Build even while the landing page was visible on the canvas.

**How to apply:** Verify the actual preview entry experience rather than assuming that a successful screenshot of the root route fixes an already-open preview. Preserve normal sign-in and callback routes.
