export async function analyzeProfile({ name, role, edu, skills }) {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, role, edu, skills }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Verification engine returned status ${response.status}.`);
  }

  return data.report;
}
