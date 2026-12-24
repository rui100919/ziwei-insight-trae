# Railway IaC preview migration

This named `web` partial only owns preview web build/start/health-check settings. Environment variables are unmanaged. Source, domains, volumes and databases must not be changed.

The production guard intentionally prevents applying this preview file to production. Use Railway CLI 5.80.3+ and Node 22+ with `npm ci`.

Preview migration: verify the linked environment is `preview`, confirm `railway config migrate status`, run `railway config plan` and inspect it. Apply only with 0 resources added/destroyed and changes limited to the existing web service deployment configuration. Keep plan artifacts local (do not commit them). Confirm the actual preview deployment succeeds before any separately authorized production migration.

No Config File path was set in preview, so no cutover or migration snapshot was necessary. The legacy root file was removed only after copying its applicable settings. Railpack is already the live builder; `npm start` supplies the standalone copy and host binding.

Rollback: if needed and authorized, keep the prior deployment running (or redeploy the recorded pre-migration revision), revert this QA commit using a normal forward revert, review a `railway config partials release web --dry-run` and restore the prior web service settings in preview only. Never release ownership or change production without a separate reviewed plan. Do not delete any services, domains, databases or volumes.
