import { defineRailway, project, service } from "railway/iac";

// Preview-only safety guard; production requires a separate reviewed migration.
export const partial = "web";
export default defineRailway((ctx) => {
  if (ctx.environment !== "preview") throw new Error("Preview-only migration: production requires a separate review");
  const web = service("web", {
    build: { buildEnvironment: "V3", builder: "RAILPACK" },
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
