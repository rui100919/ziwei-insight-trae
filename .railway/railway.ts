import { defineRailway, project, service } from "railway/iac";

// Restrict changes to the two approved environments in this project.
export const partial = "web";
export default defineRailway((ctx) => {
  if (ctx.projectId !== "22bf17d3-ff21-4624-b8de-ae5a7729981c" || !["bef4df47-86ea-48c6-8d0c-1a2bb1ccde4d", "baf850f1-333d-48c4-854c-331ef65e10a5"].includes(ctx.environmentId)) throw new Error("Unapproved Railway environment");
  const web = service("web", {
    build: { buildEnvironment: "V3", builder: "RAILPACK" },
    // Retain existing production CDN behavior; preview has no CDN configured.
    ...(ctx.environment === "production" ? { cdn: { enabled: true, purgeOnDeploy: "all" as const } } : {}),
    start: "npm start",
    healthcheck: "/",
    healthcheckTimeout: 120,
    deploy: { restartPolicyType: "ON_FAILURE", restartPolicyMaxRetries: 5 },
  });
  return project("ziwei-insight", {
    variables: { managed: false },
    resources: [web],
  });
});
