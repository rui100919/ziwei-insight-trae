# Railway IaC web migration

This named `web` partial only owns the existing web build/start/health-check settings in the approved preview and production environments. Environment variables are unmanaged. Source, domains, volumes and databases must not be changed.

The environment guard restricts the file to the approved preview and production IDs in this project. Existing production CDN settings are explicitly retained; source, domains and variables remain untouched. Use Railway CLI 5.80.3+ and Node 22+ with `npm ci`.

Preview migration: verify the linked environment is `preview`, confirm `railway config migrate status`, run `railway config plan` and inspect it. Apply only with 0 resources added/destroyed and changes limited to the existing web service deployment configuration. Keep plan artifacts local (do not commit them). Confirm the actual preview deployment succeeds before any separately authorized production migration. For production, review a pinned plan targeting the precise production ID; verify no CDN, domain, source, variable or other resource changes. Apply the reviewed configuration before pushing deletion of the root legacy JSON to main. Validate the old revision deployment and the new revision deployment separately.

No Config File path was set in preview, so no cutover or migration snapshot was necessary. The legacy root file was removed only after copying its applicable settings. Railpack is already the live builder; `npm start` supplies the standalone copy and host binding.

Rollback: if needed and authorized, keep the prior deployment running (or redeploy the recorded pre-migration revision), revert this QA commit using a normal forward revert, review a `railway config partials release web --dry-run` and restore the prior web service settings in preview only. Never release ownership or roll back production without a separate reviewed plan. Do not delete any services, domains, databases or volumes.
