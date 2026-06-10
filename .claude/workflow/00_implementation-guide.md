# Workflow Implementation Guide
**Version:** 1.0  
**Scope:** Project Review, Import, Pre-Publication, and Handoff Workflows  
**Compatible with:** Antigravity, Cursor, Windsurf, Claude, and any agent-capable tool

---

## 1. What This Workflow Is

This is a structured, multi-skill workflow for reviewing, auditing, and handing off projects of any type — software, content, design systems, data pipelines, documentation, or mixed-format work. It is designed to run as a chain of specialist skills, each producing a structured artifact that feeds the next.

The workflow produces:
- A grounded analysis of the project as it actually is
- A sequenced, actionable plan for improvement or transition
- A readiness decision that gates forward movement
- A transfer-ready package for any receiving team or builder
- Optional: security depth analysis and SEO/discoverability recommendations

---

## 2. Shared Glossary

These terms carry specific meaning throughout all skill files. Use them consistently.

| Term | Definition |
|---|---|
| **Builder** | Any agent, AI assistant, developer, or automated system executing a skill. Not a named person. |
| **Skill** | A single executable workflow unit with a defined input, process, and output contract. |
| **Artifact** | A structured output produced by a skill. Artifacts are the inputs to downstream skills. |
| **Finding** | An observed, evidence-based conclusion about the current state of the project. Distinguished from assumptions. |
| **Action** | A discrete unit of work derived from one or more findings. Has a defined scope, effort, and acceptance criterion. |
| **Package** | The consolidated set of artifacts assembled for transfer to a receiving team or builder. |
| **Owner Profile** | A role-based responsibility assignment. Never a named individual. See Section 5. |
| **Confidence** | A three-level signal — High (verified), Medium (inferred), Low (assumed) — attached to findings and scores. |
| **Hold** | A gatekeeper decision that blocks forward movement and triggers a targeted revision loop. |
| **Proceed** | A gatekeeper decision allowing full forward movement. |
| **Conditional** | A gatekeeper decision allowing limited forward movement under defined controls. |
| **Abort** | A workflow stop issued when minimum input quality is not met. Distinct from Hold. |
| **AEO** | Answer Engine Optimization. Structuring content to be surfaced as direct answers in AI-powered search interfaces (Google AI Overviews, Bing Copilot, Perplexity, etc.). |
| **GEO** | Generative Engine Optimization. Structuring content so it is cited, quoted, or surfaced by large language models in generative responses. |
| **E-E-A-T** | Experience, Expertise, Authoritativeness, Trustworthiness. Google's core trust framework applied in content quality evaluation. A foundational signal for both traditional and AI-mediated search ranking. |
| **AI Discoverability** | The combined readiness of a project to be found, cited, and accurately represented by AI-powered search and generative engines. Encompasses AEO, GEO, E-E-A-T, structured data for AI surfaces, and AI bot crawlability. This is a workflow-wide thread — it is assessed in Skill 01, actioned in Skill 02, gated in Skill 03, noted in Skill 04, and executed in Skill 06. |
| **Dead Code** | Source code, assets, dependencies, or configuration that exists in the project but has no effect on its runtime behavior, build output, or published content. A target of Skill 07 analysis. |
| **Payload Weight** | The total size of assets, scripts, and data delivered to an end user or build target. Excessive payload weight is a finding category in Skill 07. |

---

## 3. Skill Inventory

| # | File | Role | Required |
|---|---|---|---|
| 1 | `01_project-overview.md` | Discovery and structural analysis | Always |
| 2 | `02_project-action-planner.md` | Planning and sequencing | Always |
| 3 | `03_readiness-gatekeeper.md` | Readiness evaluation and gate decision | Always |
| 4 | `04_handoff-packager.md` | Transfer package assembly | When handing off |
| 5 | `05_security-review.md` | Security and vulnerability analysis | When risk is present |
| 6 | `06_post-delivery-seo-optimizer.md` | SEO, AEO/GEO, and discoverability execution | When any public-facing content, web property, or developer-facing documentation exists |
| 7 | `07_code-quality-performance-optimizer.md` | Dead code, payload weight, and runtime performance analysis | When any software, asset pipeline, or content system with a build process exists |

---

## 4. Execution Paths

### 4.1 Full Workflow (Recommended Default)

```
[01 Project Overview]
        |
   ┌────┴──────────────┐
   |                   |
[05 Security]   [07 Quality/Perf]   ← run in parallel with 02; all three consume Overview artifact
   |                   |
   └────┬──────────────┘
        |
[02 Action Planner]   ← consumes Overview + Security + Quality/Perf artifacts
        |
[03 Readiness Gatekeeper]
        |
   ┌────┴─────────────────────┐
   |                          |
[Proceed / Conditional]      [Hold]
   |                          |
[04 Handoff Packager]    [Revision Loop] → back to 02 with gatekeeper report
   |
[06 SEO Optimizer]   ← only if web/documentation output exists
```

### 4.2 Fast Review Path

Use when time is constrained or a quick signal is needed.

```
[01 Project Overview — Fast Mode]
        |
[02 Action Planner — Fast Planning Mode]
        |
[03 Readiness Gatekeeper]
```

Skip skills 04, 05, 06, and 07. Document that full analysis is deferred.

**Gate calibration for Fast Review Path:** Skills 05 and 07 are absent by design on this path, which means Gates G4, G6, and G7 cannot be fully evaluated. The Gatekeeper must apply the following rules when running on Fast Path inputs:

- Gates G4, G6, and G7 are evaluated at reduced confidence due to absent specialist inputs. Record the absence as "deliberately deferred — Fast Review Path" for each affected gate.
- If the only failing or unresolvable gates are G4, G6, and G7, the Gatekeeper must issue **Conditional** rather than Hold, with the deferred skills listed as mandatory conditions to be completed before full Proceed is granted.
- If any of G1, G2, G3, or G5 fail independently, the normal Hold logic applies regardless of path.
- Document the Fast Path explicitly in the Evaluation Summary so downstream builders know the full gate set was not evaluated.

### 4.3 Security-Only Path

Use when a project has already been reviewed but a specific security concern has surfaced.

```
[05 Security Review — Risk-Focused Mode]
        |
[03 Readiness Gatekeeper — partial input, marked reduced confidence]
```

### 4.4 Re-Entry Path (After Hold)

Use when a project was previously issued a Hold and revisions have been made.

```
[03 Readiness Gatekeeper — re-review mode]
    Input: previous gatekeeper report + revised artifacts
```

Maximum re-entry cycles: **2**. If a project reaches a third Hold without resolution, the workflow must emit an `ESCALATION_REQUIRED` signal and halt. A human decision authority must review before any further cycles.

---

## 5. Owner Profiles

Use these role labels across all skill outputs. Do not assign named individuals.

| Profile | Scope |
|---|---|
| **Technical Lead** | Architecture decisions, cross-cutting concerns, final technical sign-off |
| **Backend Engineer** | Server logic, APIs, data layer, integrations |
| **Frontend Engineer** | UI components, client-side logic, accessibility |
| **DevOps / Platform Engineer** | Infrastructure, CI/CD, deployment, environment configuration |
| **Security Engineer** | Vulnerabilities, compliance mapping, secrets management |
| **QA Engineer** | Testing, validation, acceptance criteria verification |
| **Product Owner** | Scope, priority decisions, stakeholder communication |
| **Documentation Lead** | Content structure, internal discoverability, knowledge base |
| **Receiving Builder** | The agent or team accepting the handoff package |

---

## 6. Effort Calibration

Use these definitions consistently when sizing actions. Validate with the receiving team.

| Size | Duration | Coordination |
|---|---|---|
| **S** | ≤ 1 day | Single contributor, no external dependency |
| **M** | 2–5 days | 1–2 contributors, minor coordination |
| **L** | 1–2 sprints | Team coordination required, some dependencies |
| **XL** | Multi-sprint | Architectural or organizational change, significant risk |

---

## 7. Conflict Resolution Rules

When the same finding is assessed differently by two skills (e.g., action planner rates it Medium, security review rates it Critical):

1. **The higher severity always wins** for risk register and gatekeeper inputs.
2. **The finding must be flagged as conflicting** with both assessments recorded.
3. **The gatekeeper is the final arbitrator.** It must acknowledge the conflict and explain its decision.
4. No skill output may silently override another's finding. Merge, don't replace.

---

## 8. Abort Conditions

A builder must stop and emit `WORKFLOW_ABORTED` — not a Hold — when:

- No project source files, configuration, or documentation are accessible.
- The available input is insufficient to produce even Low-confidence findings across more than half the required output sections.
- The project type cannot be determined from available context.

An Abort is not a readiness failure. It means the workflow cannot run, not that the project is unready. Document what is missing and what would be needed to re-start.

---

## 9. Parallelization Rules

Skills 02 (Action Planner), 05 (Security Review), and 07 (Code Quality and Performance Optimizer) may run in parallel after Skill 01 (Project Overview) completes.

Rules:
- All three skills consume the Project Overview artifact independently.
- None may begin without a complete Project Overview artifact.
- Results from Skills 05 and 07 must be merged into Skill 02 (Action Planner) before Skill 03 (Readiness Gatekeeper) begins. Skill 02 is the normalization point — it ingests all parallel findings, deduplicates, and resolves conflicts before producing the consolidated action backlog.
- Conflict resolution (Section 7) applies at the merge step. Security severity always takes precedence for the same dependency finding.

All other skills must run sequentially as shown in Section 4.

---

## 10. Mode Selection Guide

Each skill supports multiple operating modes. Use this table to select the right mode based on context.

| Context | Overview Mode | Planner Mode | Security Mode | Quality/Perf Mode |
|---|---|---|---|---|
| New project, full audit | Deep | Delivery | Comprehensive | Comprehensive |
| Existing project, quick check | Fast | Fast Planning | Risk-Focused | Surface |
| Importing from another platform | Transition | Transition | Risk-Focused | Surface |
| Pre-publication check | Fast | Fast Planning | Comprehensive | Comprehensive |
| Post-incident review | Deep | Delivery | Comprehensive | Comprehensive |
| No security concern flagged | Any | Any | Skip | Any |
| AI-first or LLM-facing project | Deep | Delivery | Risk-Focused | Comprehensive |
| Content/documentation only (no build process) | Any | Any | Skip | Skip (note explicitly) |

### AI Discoverability as a Workflow-Wide Thread

AEO, GEO, and E-E-A-T are not post-delivery concerns. They are assessed in Skill 01 (as capability gaps and risk findings), actioned in Skill 02 (as planned work), gated in Skill 03 (Gate G6), noted in Skill 04 (in the transfer summary), and executed in depth by Skill 06. Any project with public-facing content, web properties, or developer-facing documentation must carry AI Discoverability signals through the full chain. Do not defer this assessment to Skill 06 alone.

### Code Quality and Performance as a Workflow-Wide Thread

Code quality and performance signals are not isolated to Skill 07. They are surfaced in Skill 01 (Capability Matrix row and Step 5 observations), normalized and actioned in Skill 02 (preserved in the backlog alongside security findings), gated in Skill 03 (Gate G7), and traced in Skill 04 (Source Traceability table). Any project with a build process, asset pipeline, or software source must carry quality and performance signals through the full chain. Do not treat Skill 07 as a standalone audit that begins and ends in isolation.

---

## 11. Integrating with Antigravity

### Invoking the workflow

Antigravity should invoke each skill sequentially using the prompt starters defined in each skill file. Pass the artifact from each skill as context input to the next.

**Recommended invocation pattern:**

```
Step 1: "Run the Project Overview skill in [mode] for this repository."
Step 2: [In parallel] "Run the Security Review skill in [mode] using the Project Overview artifact."
         [In parallel] "Run the Code Quality and Performance Optimizer skill in [mode] using the Project Overview artifact."
Step 3: "Run the Project Action Planner skill using the Project Overview, Security Review, and Quality/Performance artifacts."
Step 4: "Run the Readiness Gatekeeper skill using the Project Overview, Action Planner, Security Review, and Quality/Performance artifacts."
Step 5a (Proceed/Conditional): "Run the Handoff Packager skill using all upstream artifacts."
Step 5b (Hold): "Run the Project Action Planner in re-entry mode using the Gatekeeper Hold report."
Step 6 (if applicable): "Run the Post-Delivery SEO Optimizer using the Handoff Package artifact."
```

### Context passing

Pass the full artifact from the previous skill as context. Do not summarize or truncate upstream artifacts before passing — the downstream skill requires the full output contract.

### Hold loop enforcement

Antigravity must track the hold cycle count per project. Expose this count in the workflow state. Block further execution on the third Hold and surface the `ESCALATION_REQUIRED` signal to the user.

### Artifact naming convention

Name artifacts using the pattern: `{project-slug}_{skill-slug}_{YYYYMMDD}.md`

Example: `my-app_project-overview_20250310.md`

---

## 12. Integrating with Other Tools

This workflow is tool-agnostic. Any system that can:
- Accept a markdown skill file as a prompt or instruction set
- Pass structured text between steps as context
- Track state across a multi-step chain

...can run this workflow. The prompt starters in each skill file are the integration points.

For single-turn tools (tools that cannot maintain multi-step state), run each skill file independently and pass the output manually as context to the next step.

---

## 13. Output File Conventions

| Artifact | Suggested Format |
|---|---|
| Skill outputs | Markdown (`.md`) |
| Handoff package | Markdown or structured JSON |
| SEO optimizer output | Markdown |
| Escalation signal | Plain text flag in workflow state |

All artifacts should be dated and versioned. Use semantic versioning (`v1.0`, `v1.1`) when an artifact is revised after a Hold cycle.

---

## 14. Workflow Quality Checklist

Before closing a workflow run, confirm:

- [ ] All required skills for the selected execution path have produced artifacts.
- [ ] Skills 05 and 07 both completed before Skill 02 was run (parallelization rule confirmed, or Fast Review Path documented as the reason for skipping).
- [ ] Code Quality and Performance artifact produced (if applicable) and its findings merged into the Action Planner.
- [ ] Conflicts between skill outputs have been resolved and documented.
- [ ] The gatekeeper has issued an explicit decision (Proceed, Conditional, or Hold).
- [ ] If Conditional or Hold: mandatory fixes are documented with owner profiles and acceptance criteria.
- [ ] If Proceed: the handoff package is complete and includes a first-week start guide.
- [ ] Hold cycle count is within the two-cycle limit.
- [ ] All assumptions are surfaced, not hidden.
- [ ] Abort conditions were checked at workflow start.

---

## 15. Canonical Severity Definitions

Use these definitions consistently across all skills. Do not redefine them in individual skill files. Skills may add domain-specific annotations (e.g., exploitability context for security, user-facing impact context for performance) as local notes, but the base definitions below are authoritative.

| Severity | Definition | Default Timeline |
|---|---|---|
| **Critical** | Blocks function, exposes active harm, prevents safe handoff, or renders the project unusable for its intended purpose. | Must be resolved before proceeding, publication, or handoff. |
| **High** | Material risk to operations, quality, security, or continuity. Visible to users or measurable in audits. Requires a plan before handoff. | Fix in Now actions (within current sprint or equivalent). |
| **Medium** | Meaningful gap or inefficiency that does not immediately block function. Addressable in near-term work. | Fix in Next actions (1–2 sprints). |
| **Low** | Minor optimization, hardening, or best-practice alignment with minimal direct impact. | Backlog / Later. |

### Confidence Levels

| Level | Definition |
|---|---|
| **High** | Directly observed in source, configuration, build output, or artifact review. |
| **Medium** | Inferred from architectural patterns, design analysis, or static inspection without execution. |
| **Low** | Assumed based on absence of evidence, common patterns for this project type, or extrapolation. |

Low-confidence findings must include a note on what would confirm or refute them. Do not present Low-confidence findings as confirmed.
