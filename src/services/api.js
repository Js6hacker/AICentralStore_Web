export const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:3000" : "")).replace(/\/+$/, "");

export function webUrl(value) {
  if (typeof value !== "string" || value.length > 2048) return "";
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

let pending;
export function getAI() {
  // Share the request between navigation, search and directory views.
  pending ??= fetch(`${API_URL}/ai`, { signal: AbortSignal.timeout(15000) })
    .then(res => {
      if (!res.ok) throw new Error("Directory unavailable");
      return res.json();
    })
    .then(rows => {
      if (!Array.isArray(rows)) throw new Error("Invalid directory response");
      const tools = new Map();
      for (const row of rows) {
        const website = webUrl(row?.website);
        const name = typeof row?.name === "string" ? row.name.trim() : "";
        const category = typeof row?.category === "string" ? row.category.trim() : "";
        if (!website || !name || !category || tools.has(name.toLowerCase())) continue;
        tools.set(name.toLowerCase(), {
          ...row, website, name, category,
          iconurl: webUrl(row.iconurl) || undefined,
          description: typeof row.description === "string" ? row.description : "",
          enhanced_description: typeof row.enhanced_description === "string" ? row.enhanced_description : ""
        });
      }
      return [...tools.values()];
    })
    .catch(error => {
      pending = undefined;
      throw error;
    });
  return pending;
}

export async function submitAI(form) {
  const res = await fetch(`${API_URL}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(form),
    signal: AbortSignal.timeout(15000)
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.success) {
    throw new Error(data?.error || "Submission failed. Please try again.");
  }
  return true;
}
