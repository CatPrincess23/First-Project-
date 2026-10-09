---
name: Tool output integrity
description: Avoid silent content loss when copying large source files through shell callbacks.
---

Do not assume a large shell callback response is complete just because its truncation flag is false. Transfer large text in smaller chunks and verify the resulting bytes against the original file hash.

**Why:** A long, single-line encoded source transfer lost its beginning without reporting truncation, producing invalid source despite a successful write.

**How to apply:** For source synchronization through tool output, split large transfers into bounded chunks and check content integrity before running the app.
