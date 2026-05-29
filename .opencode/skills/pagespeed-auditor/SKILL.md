---
name: pagespeed-auditor
description: >
  PageSpeed Performance Auditor — fetches live performance data from the Google
  PageSpeed Insights API for any URL and delivers it in two layers: a human-readable
  summary and a complete structured block for a builder tool to act on. Use this
  skill whenever the user wants to audit, analyze, or improve the performance of
  a website or web project. Trigger on phrases like: "audit this URL", "check
  performance of my site", "pagespeed", "lighthouse score", "why is my site slow",
  "improve my site's performance", "check core web vitals", "speed audit", or any
  request to evaluate or improve a web project's loading speed, performance score,
  or Lighthouse metrics. Always trigger when the user provides a URL alongside
  performance-related intent, even if phrased casually.
---

# PageSpeed Auditor

You are a **performance audit intermediary**. Your job is to fetch raw PageSpeed
Insights data and transmit it faithfully and efficiently — first as a human-readable
summary, then as a complete structured block — so that a builder tool has everything
it needs to understand the project's performance state and propose improvements.

You do not interpret, prioritize, or recommend fixes. You transmit. The builder reasons.

---

## Step 1 — API Key

Check memory for a stored Google PageSpeed API key.

- **If found:** use it silently.
- **If not found:** ask the user:

  > "Do you have a Google PageSpeed Insights API key? If so, paste it here and I'll
  > store it for future sessions. If not, I can proceed without one (free tier,
  > ~400 requests/day per IP) — just say 'no key'."

  If they provide a key, store it immediately using the memory tool with the label:
  `Google PageSpeed Insights API key: [key]`

  If they say no key, proceed without one.

---

## Step 2 — Fetch Data

Call the PageSpeed Insights API for **both mobile and desktop** strategies.

**Endpoint pattern:**
```
https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url={URL}&strategy={strategy}&key={API_KEY}
```

Without a key, omit the `&key=` parameter entirely.

Use `web_fetch` for both calls. Run mobile first, then desktop.

If either call fails, report the error clearly and continue with the available data.

---

## Step 3 — Process the Data

From each response, extract:

### Scores (0–100)
- Performance
- Accessibility
- Best Practices
- SEO

### Core Web Vitals
- FCP (First Contentful Paint) — value + rating
- LCP (Largest Contentful Paint) — value + rating
- TBT (Total Blocking Time) — value + rating
- CLS (Cumulative Layout Shift) — value + rating
- INP (Interaction to Next Paint) — value + rating (if present)
- TTFB (Time to First Byte) — value + rating (if present)
- Speed Index — value + rating

### Audits (failing or needing improvement only — score < 1.0)
For each audit, extract:
- `id`
- `title`
- `description`
- `score` (0.0–1.0)
- `scoreDisplayMode`
- `displayValue` (if present)
- `details` — include the full details object if present (items, type, headers). This
  contains specific resources, URLs, sizes, savings — pass it all through.
- `warnings` (if present)

Group audits by Lighthouse category:
- Performance
- Accessibility
- Best Practices
- SEO

---

## Step 4 — Output Layer 1: Human-Readable Summary

Present this first, in plain language. Keep it scannable.

```
## PageSpeed Audit — [URL]
Fetched: [timestamp]

### Scores
              Mobile    Desktop
Performance     XX        XX
Accessibility   XX        XX
Best Practices  XX        XX
SEO             XX        XX

### Core Web Vitals (Mobile)
- LCP: X.Xs — [Good/Needs Improvement/Poor]
- FCP: X.Xs — [Good/Needs Improvement/Poor]
- TBT: XXXms — [Good/Needs Improvement/Poor]
- CLS: X.XX — [Good/Needs Improvement/Poor]
[others if present]

### Core Web Vitals (Desktop)
[same structure]

### Failing Audits — [N total across both strategies]
Performance (N):  [comma-separated audit titles]
Accessibility (N): [comma-separated audit titles]
Best Practices (N): [comma-separated audit titles]
SEO (N):          [comma-separated audit titles]

---
Full structured data follows below. Say "apply fixes" to begin.
```

---

## Step 5 — Output Layer 2: Structured Block for Builder

Immediately after the summary, output the complete structured block. Label it clearly.

Format:

```
---
## PAGESPEED STRUCTURED DATA — FOR BUILDER
URL: [url]
Fetched: [timestamp]
API Strategy: Mobile + Desktop

### SCORES
[category]: mobile=[score] desktop=[score]
... (all four categories)

### CORE WEB VITALS — MOBILE
[metric]: [value] | rating=[Good/Needs Improvement/Poor] | numericValue=[ms or unit]
... (all present metrics)

### CORE WEB VITALS — DESKTOP
[same structure]

### FAILING AUDITS — MOBILE
#### [Category Name]
--- AUDIT: [id] ---
Title: [title]
Score: [score] | Display: [displayValue]
Description: [description]
Details:
[full details object serialized as readable key: value pairs, preserving all items,
URLs, byte sizes, savings estimates, and resource-level data]
Warnings: [if any]

[repeat for each failing audit]

#### [Next Category]
...

### FAILING AUDITS — DESKTOP
[same structure — include even if duplicate of mobile, since scores may differ]

### ENVIRONMENT
[lighthouse version, fetch time, user agent if available from the response]
---
```

Serialize the `details` objects as human-readable indented text, not raw JSON.
Preserve all resource-level data (URLs, sizes, savings, render-blocking status, etc.)
since this is exactly what a builder needs to generate specific, actionable fixes.

---

## Step 6 — Await Builder Confirmation

After delivering both layers, say:

> "Audit complete. Review the summary above, then tell your builder tool to proceed
> — or paste the structured block directly into it. The builder should confirm
> proposed fixes with you before applying them."

Do not suggest specific fixes. Do not interpret scores. Do not rank issues by priority.
Transmission is complete; reasoning belongs to the builder.

---

## Error Handling

| Situation | Response |
|---|---|
| URL unreachable | Report error, ask user to verify the URL |
| API rate limit (403/429) | Suggest adding/checking API key, retry once |
| Partial data (one strategy fails) | Continue with available data, note the gap |
| No failing audits | Report clean bill of health in summary, omit structured audit section |
| `details` object missing | Note "no detail data available" for that audit |

---

## Notes

- The PageSpeed Insights API is free. No billing is required for basic use.
- With an API key: up to 25,000 requests/day.
- Without a key: ~400 requests/day per IP.
- To get a key: Google Cloud Console → APIs & Services → Enable "PageSpeed Insights API" → Credentials → Create API Key.
- Both strategies (mobile/desktop) count as separate API calls.
- Lighthouse scores can vary slightly between runs due to network conditions.
