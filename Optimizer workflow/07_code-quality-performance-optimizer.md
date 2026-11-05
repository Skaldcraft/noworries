---
title: Code Quality and Performance Optimizer
slug: code-quality-performance-optimizer
summary: Audit any project for dead code, redundant assets, bloated dependencies, and runtime inefficiencies. Produces evidence-based findings with severity ratings, a sequenced remediation roadmap, and ready-to-import action entries for the Project Action Planner. Applicable to software, content pipelines, design systems, and documentation projects.
applyTo:
  - '**/*'
---

# Skill: Code Quality and Performance Optimizer

## Purpose

Identify and prioritize everything in a project that degrades speed, increases payload weight, or introduces unnecessary complexity — without compromising function, security, or stability. This skill does not plan execution (that is the Action Planner's role) and does not make readiness decisions (that is the Gatekeeper's role). It produces evidence-based findings that feed into both.

This skill serves three goals:

1. **Cleanliness:** Remove dead code, unused assets, redundant logic, and leftover development artifacts.
2. **Performance:** Reduce payload size, eliminate render-blocking paths, and improve runtime efficiency.
3. **Maintainability:** Reduce complexity that slows future development without providing current value.

All three goals are in scope simultaneously. A finding that serves only one of them is still a valid finding.

---

## Dependencies

- **Required input:** Project Overview artifact — specifically the Project Map, Capability Matrix, Dependency and Operations Posture, and Risk Register sections.
- **Feeds into:** Project Action Planner (findings become actions via Section 8), Readiness Gatekeeper (findings feed Gate G7 and the Risk and Control Posture score).
- **Conflict rule:** When a finding appears in both the Project Overview and this skill with different severity ratings, the higher severity wins. Both ratings must be recorded in the finding entry.
- **Cross-reference with Security Review:** This skill runs in parallel with the Security Review (Skill 05) and cannot consume its output directly. Dependency overlap between security and quality findings — including duplicate flagging of the same package — is resolved at the Action Planner stage (Skill 02), which is the normalization point for all parallel outputs. Do not attempt to cross-reference Skill 05 findings here.

---

## Operating Modes

Select the mode that matches the workflow context.

| Mode | When to Use | Depth |
|---|---|---|
| **Surface** | Quick pre-publication check or fast workflow path. High-signal findings only: obvious dead code, known-heavy dependencies, critical build output issues. | Top findings per domain only. No full dependency traversal. |
| **Comprehensive** | Full audit for new project onboarding, pre-handoff review, or significant optimization effort. All domains analyzed. | Complete analysis across all six domains. |
| **Remediation** | A prior quality review exists. Focus on verifying that previously identified issues have been resolved and providing implementation guidance for any that remain. | Fix validation and implementation detail only. |

In Surface mode, Sections 3, 4, and 5 of the output contract may be abbreviated. Sections 1, 2, 6, 7, and 8 are required in full regardless of mode.

---

## Abort Check

If the project has no accessible source files, build output, configuration, or asset inventory, emit `QUALITY_REVIEW_INSUFFICIENT_DATA` and describe what access would be needed. Do not produce speculative findings without evidence.

---

## Scope Boundaries

This skill audits for quality and performance. It does not:

- Make security decisions. Security findings encountered during analysis must be noted and flagged for the Security Review skill — not classified or remediated here.
- Redesign architecture. Findings may surface architectural contributors to performance problems, but this skill recommends targeted remediation, not structural rewrites.
- Replace profiling tools. Runtime performance findings based on code inspection are Medium or Low confidence by default unless profiling data is available as an input artifact.
- Apply to content-only projects with no build process or asset pipeline. For documentation or knowledge base projects with no code, skip Domains 1, 2, and 3 and note this explicitly.

---

## Severity Definitions

Use the canonical severity definitions from the Implementation Guide Section 15. Do not redefine them here.

**Quality and performance domain annotation:** Base severity on realistic impact to end users, build reliability, or maintainability — not theoretical worst cases. The following impact context applies within this skill:

| Severity | Quality and Performance Context |
|---|---|
| **Critical** | Actively breaks builds, causes measurable user-facing failures, or introduces payload so large it renders the project unusable on target devices or connections. |
| **High** | Meaningfully degrades performance, maintainability, or build reliability. Visible to users or measurable in audits. |
| **Medium** | Meaningful waste or inefficiency that does not immediately block function. |
| **Low** | Minor optimization, cosmetic cleanup, or best-practice alignment with minimal user impact. |

---

## Confidence Levels

Use the canonical confidence level definitions from the Implementation Guide Section 15. Do not redefine them here. Low-confidence findings must include a note on what would confirm or refute them. Do not present Low-confidence findings as confirmed inefficiencies.

---

## Finding Format

Use this format for every finding in the Quality and Performance Inventory:

**QP-XXX: [Short Title]**
- **Domain:** (from the six domains below)
- **Type:** (Dead Code / Unused Asset / Bloated Dependency / Redundant Logic / Build Artifact / Runtime Inefficiency / Configuration Waste)
- **Severity:** Critical / High / Medium / Low
- **Confidence:** High / Medium / Low
- **Affected Component:** (file, module, directory, dependency name, or asset path)
- **Status:** Confirmed / Suspected / Assumed
- **Evidence:** (what was observed; cite the source artifact and location)
- **Impact:** (effect on payload size, load time, build time, maintainability, or runtime behavior — quantify where possible)
- **Remediation:** (specific, actionable steps; include tooling suggestions where applicable)
- **Acceptance Criterion:** (how to verify the fix is effective and has not broken function)
- **Effort:** S / M / L / XL
- **Rollback Note:** (how to revert if the change causes regression — required for Critical and High findings only)

---

## Analysis Domains

The depth of analysis in each domain scales with the operating mode. In Surface mode, limit analysis to the highest-signal findings per domain.

### Domain 1 — Dead Code and Unused Assets

- Identify unreferenced functions, components, classes, and modules that are imported or defined but never called.
- Identify unused CSS selectors, style rules, and utility classes not present in any template or component.
- Identify unreferenced static assets: images, fonts, icons, audio, video, and document files present in the asset directory but not linked from any source or template.
- Identify commented-out code blocks that are not documentation or intentional placeholders. Distinguish these from inline explanatory comments.
- Identify feature flags, environment toggles, or conditional blocks for features that no longer exist.
- Do not flag code that is unused locally but exported for external consumption — mark it as Medium confidence and note the export path.

### Domain 2 — Dependency Weight and Redundancy

- Build an inventory of direct dependencies from package manifests.
- Identify packages included in production bundles that are development-only tools (test runners, linters, type checkers, documentation generators). These must be in `devDependencies` or equivalent — not production dependencies.
- Identify duplicate functionality: multiple packages in the same dependency tree serving the same purpose (e.g., two date formatting libraries, two HTTP clients, two icon sets).
- Identify packages that could be replaced by a built-in language or platform API with no third-party dependency (e.g., a utility library used only for one function available natively).
- Identify packages with significantly lighter alternatives that provide equivalent functionality. Flag only where the weight difference is material — do not recommend swaps for marginal gains.
- For each flagged dependency: state current bundle impact (size, if determinable), the alternative or removal path, and whether the change would be breaking.

### Domain 3 — Build Output and Pipeline Hygiene

This domain owns code-level and asset-level performance findings. Core Web Vitals scores as search ranking signals are reported in Skill 06; this domain addresses the code and asset causes of those performance problems.

- Inspect build configuration for: missing minification, missing tree-shaking, disabled source map exclusion in production builds, and development-mode flags left active in production output.
- Identify build artifacts checked into source control that should be generated at build time (e.g., `dist/`, `build/`, compiled assets, lock file conflicts).
- Identify leftover debug output, `console.log` statements, verbose logging configurations, or profiling hooks that should not be present in production builds.
- Evaluate code splitting: are large bundles split into loadable chunks? Are lazy-loading opportunities present but unused?
- Evaluate asset pipeline: are images served at appropriate resolution and format (WebP/AVIF where supported)? Are fonts subsetted? Are SVGs optimized?
- Evaluate caching headers and cache-busting strategy for static assets. Identify assets that are not cache-friendly due to missing content hashing.

### Domain 4 — Runtime Performance Patterns

This domain covers code-level runtime behavior. Core Web Vitals as search ranking signals (PageSpeed scores, CrUX data) are reported in Skill 06 Domain 4. This domain addresses the code-side causes — patterns that produce slow LCP, high INP, or layout shift — not the scores themselves.

- Identify render-blocking resource loading: synchronous scripts in `<head>`, undeferred stylesheets for non-critical paths, fonts without `font-display` strategies.
- Identify N+1 query patterns or repeated identical data fetches within a single request/render cycle.
- Identify layout thrashing: DOM reads and writes interleaved in tight loops.
- Identify large synchronous operations on the main thread that could be deferred, memoized, or moved to a worker.
- Identify unbounded loops, recursive patterns without memoization, or re-renders triggered by reference-unstable props or state.
- Identify memory leak patterns: event listeners not removed on unmount, intervals or timers not cleared, accumulating global state.
- Note: Runtime findings based on static code inspection carry Medium confidence by default. Flag any finding that would benefit from profiling tool confirmation.

### Domain 5 — Configuration and Environment Hygiene

- Identify environment variables, feature flags, or configuration values that have no effect in the current deployment target (e.g., variables defined but never read, flags for deprecated features).
- Identify duplicate or conflicting configuration entries across multiple config files for the same tool.
- Identify build tool configuration that disables optimizations by default (e.g., `optimization: false`, `minify: false`) without a documented rationale.
- Identify test configuration, fixtures, or seed data committed alongside production source that serves no build or runtime function.
- Identify overly broad ignore rules in `.gitignore`, `.dockerignore`, or equivalent that may inadvertently exclude files that should be tracked, or include files that should be excluded.

### Domain 6 — Content and Documentation Pipeline (Non-Software Projects)

Apply this domain for content pipelines, design systems, documentation projects, and knowledge bases. Skip if the project is pure software with no content layer.

- Identify duplicate content: pages, articles, components, or entries that are identical or near-identical in structure and intent.
- Identify orphaned content: pages or assets that exist in the content system but are not linked from any navigation, index, or cross-reference.
- Identify oversized media embedded in content: uncompressed images, raw video files, or unoptimized assets delivered inline rather than through a CDN or asset pipeline.
- Identify content templates with unused variable slots or deprecated layout regions still present in the markup.
- Identify documentation sections that reference deprecated workflows, retired tools, or superseded configurations without a deprecation notice.

---

## Workflow

### Step 1 — Intake

- Read the Project Overview artifact: Project Map, Capability Matrix, Dependency and Operations Posture, and Risk Register.
- Identify which domains are applicable based on project type.
- In Surface mode: identify the two to three highest-signal findings per applicable domain from the Project Overview risk register and proceed with targeted analysis only.
- In Comprehensive mode: prepare to analyze all applicable domains in full.
- Note what source artifacts, build outputs, and configuration files are available. State access limitations before beginning.

### Step 2 — Domain Analysis

For each applicable domain, produce structured findings using the finding format above.

Do not produce generic findings that apply equally to all projects of this type. Every finding must be tied to an observed or inferred characteristic of this specific project. A finding without evidence is an assumption — mark it as such with Low confidence.

### Step 3 — Dependency Triage

- Inventory direct dependencies from accessible package manifests.
- Cross-reference against the Security Review artifact if present.
- Apply Domain 2 analysis and produce the Dependency Weight Report (Section 3 of the output contract).
### Step 4 — Prioritize and Sequence

- Group findings by severity: Critical → High → Medium → Low.
- Within each group, prioritize by: user-facing impact, ease of remediation, reversibility.
- Identify findings that share a remediation path and can be resolved together. Group them in the remediation roadmap.
- Flag any finding whose remediation has a meaningful regression risk. These require rollback notes and quality gates.

### Step 5 — Action Planner and Gatekeeper Inputs

Produce the two bridge outputs (Sections 7 and 8) that allow this skill's findings to flow cleanly into the Readiness Gatekeeper's Gate G7 evaluation and the Action Planner's action backlog. These sections are required in every run regardless of mode.

---

## Output Contract

Return results in this exact section order.

---

### 1. Quality and Performance Assessment Summary

- Scope evaluated: which domains, which artifacts, which mode.
- Top 3 most impactful findings (finding ID and one-sentence description each).
- Overall posture: a brief characterization of the project's quality and performance state. Use plain language — not scores.
- Confidence level for the assessment overall.
- What was not assessed and why (access limitations, inapplicable domains, deferred analysis).

---

### 2. Quality and Performance Inventory

All findings in summary table form:

| ID | Title | Domain | Severity | Confidence | Component | Status |
|---|---|---|---|---|---|---|
| QP-001 | (title) | (domain) | Critical/High/Med/Low | High/Med/Low | (component) | Confirmed/Suspected/Assumed |

Follow the table with full finding detail for every Critical and High finding, using the finding format defined above. Medium and Low findings may use summary entries unless full detail is requested.

---

### 3. Dependency Weight Report

| Dependency | Role | Included in Prod Build | Est. Weight | Issue | Recommendation | Breaking Change? |
|---|---|---|---|---|---|---|
| (name) | (what it does) | Yes / No / Unknown | (kb / unknown) | Dev-only in prod / Duplicate / Native alternative / Heavy alternative | (remove / replace / move to devDep) | Yes / No / Unknown |

If package manifests were not accessible, state that explicitly and note the confidence impact on Domain 2 findings.

---

### 4. Build and Asset Audit

- Minification and tree-shaking status.
- Code splitting and lazy loading opportunities identified.
- Asset optimization status: images, fonts, SVGs.
- Caching and cache-busting strategy assessment.
- Artifacts in source control that should not be there.
- Debug output and development flags in production build.

Use finding format for all Critical and High items. Summary prose is acceptable for Medium and Low.

---

### 5. Runtime Performance Patterns

Findings from Domain 4 analysis. Each finding must state confidence level and whether profiling tool confirmation is recommended before remediation.

Use finding format for all Critical and High items. Summary prose is acceptable for Medium and Low.

---

### 6. Suggested Prioritization for Action Planner Import

This is a sequencing input for the Project Action Planner, not an authoritative execution plan. The Action Planner's consolidated backlog supersedes this once all parallel skill outputs are merged.

| Priority | Finding ID(s) | Objective | Effort | Acceptance Criterion | Regression Risk |
|---|---|---|---|---|---|
| Now (Critical) | | | | | |
| Next (High) | | | | | |
| Later (Medium/Low) | | | | | |

All Critical findings must appear in Now. All High findings must appear in Next. Do not defer Critical or High findings to Later.

Where multiple findings share a remediation path, group them under a single entry and list all finding IDs.

---

### 7. Gatekeeper Input: Gate G7 Evidence

This section is specifically formatted for the Readiness Gatekeeper's Gate G7 evaluation (Code Quality and Performance Posture Documented).

For each Critical finding:
- Finding ID and title.
- Remediation status: Resolved / Accepted with rationale / Open.
- If Open: why no remediation path exists yet and what is required to close it.

Gate G7 passes only if every Critical finding is either Resolved or Accepted with a documented rationale. If any Critical finding is Open, state that Gate G7 fails.

---

### 8. Action Planner Input: Quality and Performance Actions

This section provides ready-to-import action entries for the Project Action Planner.

For each Critical and High finding, provide:
- Suggested action title.
- Priority: Now (Critical) or Next (High).
- Effort: S / M / L / XL.
- Owner profile.
- Acceptance criterion (same as finding acceptance criterion).
- Dependency on other quality actions, security actions, or infrastructure changes (if any).

---

### 9. Assumptions and Unknowns

- What could not be assessed due to access limitations.
- Findings that are Low-confidence and require tool-assisted confirmation (profiling, bundle analyzer, coverage report).
- Recommended follow-up activities: bundle analysis, runtime profiling, code coverage audit, automated dead-code detection.

---

## Quality Rules

- Every finding must cite evidence. Do not present assumed findings as confirmed.
- Severity must reflect realistic user-facing or maintainability impact — not theoretical worst cases.
- Remediation must be specific and actionable. "Optimize assets" is not a remediation. "Convert hero images to WebP and serve via responsive `<picture>` element with AVIF fallback" is.
- Do not produce findings that apply equally to all projects of this type without tying them to an observed characteristic of this project.
- Produce the Gatekeeper and Planner bridge outputs (Sections 7 and 8) in every run. These are not optional.
- Mark all Low-confidence findings explicitly. Do not present inferred or assumed findings as confirmed.

---

## Constraints

- This skill performs structured analysis from available artifacts. Runtime findings from static inspection carry reduced confidence by default and should be confirmed with profiling tools before remediation is prioritized.
- Access limitations reduce finding confidence and must be explicitly stated.
- This skill does not make readiness decisions. Final pass/fail authority rests with the Readiness Gatekeeper.
- Performance remediation that touches infrastructure configuration must be coordinated with the DevOps / Platform Engineer profile. This skill flags; it does not provision.

---

## Prompt Starter

```
Run the Code Quality and Performance Optimizer skill in [Surface / Comprehensive / Remediation] mode
using the attached Project Overview artifact [and Security Review artifact if available].
Produce the full output contract in section order.
Explicitly mark confidence levels for all findings.
Produce the Gatekeeper Gate G7 input and Action Planner quality action entries.
```
