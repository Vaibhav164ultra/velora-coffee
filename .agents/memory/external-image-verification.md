---
name: External image verification
description: Reliable handling of remote photography assets in frontend builds.
---

Verify remote image URLs directly before treating a visual build as complete; image hosts can return 404s for plausible-looking asset paths.

**Why:** A single unavailable remote asset can create a visible fallback block and a browser error even when the rest of the page is healthy.

**How to apply:** Keep a graceful image fallback, but also check the final asset URLs and browser console during the release pass.