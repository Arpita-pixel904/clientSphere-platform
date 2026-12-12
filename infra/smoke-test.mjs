const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";
const ANALYTICS_URL = process.env.ANALYTICS_URL || "http://localhost:8000";
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

async function checkEndpoint(name, url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(`${name} failed (${res.status}) at ${url}`);
  }
  console.log(`[PASS] ${name} -> ${res.status}`);
  return res;
}

async function runSmokeTests() {
  console.log("Running ClientSphere Cross-Service Smoke Tests...\n");

  await checkEndpoint("Backend Health", `${BACKEND_URL}/health`);
  await checkEndpoint("Backend Readiness", `${BACKEND_URL}/api/observability/ready`);
  await checkEndpoint("Backend OpenAPI Spec", `${BACKEND_URL}/api/observability/docs.json`);

  const loginRes = await checkEndpoint("Admin JWT Login", `${BACKEND_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@clientsphere.io", password: "Password@123" }),
  });
  const { token } = await loginRes.json();

  await checkEndpoint("Authenticated Deals List", `${BACKEND_URL}/api/opportunities`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  await checkEndpoint("Analytics Health", `${ANALYTICS_URL}/health`);
  await checkEndpoint("Analytics Forecast", `${ANALYTICS_URL}/analytics/forecast`);
  await checkEndpoint("Frontend Home", `${FRONTEND_URL}/`);

  console.log("\nAll cross-service smoke checks passed!");
}

runSmokeTests().catch((err) => {
  console.error("\nSmoke Test Failed:", err.message);
  process.exit(1);
});