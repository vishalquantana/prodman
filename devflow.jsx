import { useState, useEffect, useCallback } from "react";

// ─── SAMPLE DATA ────────────────────────────────────────────────────────────
const SAMPLE_PROJECTS = [
    {
        id: "proj-1",
        name: "Novartis GenAI Tool",
        client: "Novartis",
        color: "#0460A9",
        meetings: 4,
        requirements: 12,
        tickets: 18,
        status: "active",
    },
    {
        id: "proj-2",
        name: "ISBx Learning Platform",
        client: "ISB",
        color: "#C4122F",
        meetings: 6,
        requirements: 24,
        tickets: 31,
        status: "active",
    },
    {
        id: "proj-3",
        name: "InsureFlow Analytics",
        client: "MaxLife",
        color: "#1B8A6B",
        meetings: 2,
        requirements: 8,
        tickets: 10,
        status: "planning",
    },
];

const SAMPLE_TRANSCRIPTS = [
    {
        id: "t1",
        projectId: "proj-1",
        title: "Kickoff Meeting",
        date: "2025-12-10",
        participants: ["Dr. Mehra (Novartis)", "Ramesh (QA Lead)", "Priya (Dev Lead)"],
        summary:
            "Defined scope for generative AI tool. Must comply with 21 CFR Part 11. Key features: document generation, adverse event summarization, and automated PV signal detection.",
        extractedCount: 6,
        status: "processed",
    },
    {
        id: "t2",
        projectId: "proj-1",
        title: "Requirements Deep-Dive",
        date: "2025-12-18",
        participants: ["Dr. Mehra (Novartis)", "Anil (Architect)", "Ramesh (QA Lead)"],
        summary:
            "Detailed walkthrough of document generation workflow. Client wants template-based approach with AI suggestions. Changed: PV signal detection now needs real-time alerts instead of batch processing.",
        extractedCount: 4,
        status: "processed",
    },
    {
        id: "t3",
        projectId: "proj-1",
        title: "Sprint 1 Review",
        date: "2026-01-08",
        participants: ["Dr. Mehra (Novartis)", "Ramesh (QA Lead)", "Dev Team"],
        summary:
            "Demo of document generation MVP. Client requested changes to template editor UI. New requirement: audit trail export to PDF. Conflict identified — real-time alerts scope vs. original batch approach needs resolution.",
        extractedCount: 5,
        status: "processed",
    },
    {
        id: "t4",
        projectId: "proj-1",
        title: "Conflict Resolution & Scope Finalization",
        date: "2026-01-22",
        participants: ["Dr. Mehra (Novartis)", "VP Engineering", "Ramesh (QA Lead)"],
        summary:
            "Resolved alert processing conflict — hybrid approach approved: real-time for critical signals, batch for routine. Added: role-based access control requirement. Removed: standalone mobile app (deferred to Phase 2).",
        extractedCount: 3,
        status: "needs_review",
    },
];

const SAMPLE_REQUIREMENTS = [
    {
        id: "REQ-001",
        projectId: "proj-1",
        title: "AI Document Generation Engine",
        status: "stable",
        priority: "critical",
        firstMentioned: "t1",
        history: [
            { meeting: "t1", action: "created", note: "Core feature — generate regulatory documents using AI" },
            { meeting: "t2", action: "modified", note: "Changed to template-based approach with AI suggestions" },
            { meeting: "t3", action: "stable", note: "MVP demo approved, minor UI tweaks requested" },
        ],
        enriched: true,
        acceptanceCriteria: [
            "User can select from 5+ document templates",
            "AI generates draft within 30 seconds",
            "Output complies with 21 CFR Part 11 formatting",
            "Audit trail captures all generation events",
        ],
    },
    {
        id: "REQ-002",
        projectId: "proj-1",
        title: "PV Signal Detection & Alerting",
        status: "conflict_resolved",
        priority: "high",
        firstMentioned: "t1",
        history: [
            { meeting: "t1", action: "created", note: "Batch processing for pharmacovigilance signal detection" },
            { meeting: "t2", action: "modified", note: "Client wants real-time alerts instead of batch" },
            { meeting: "t3", action: "conflict", note: "Scope conflict: real-time vs batch, needs resolution" },
            { meeting: "t4", action: "resolved", note: "Hybrid approach: real-time for critical, batch for routine" },
        ],
        enriched: true,
        acceptanceCriteria: [
            "Critical signals trigger real-time alerts within 60 seconds",
            "Routine signals processed in nightly batch",
            "Alert dashboard shows severity classification",
            "Integration with existing PV database",
        ],
    },
    {
        id: "REQ-003",
        projectId: "proj-1",
        title: "Adverse Event Summarization",
        status: "stable",
        priority: "high",
        firstMentioned: "t1",
        history: [
            { meeting: "t1", action: "created", note: "AI-powered summarization of adverse event reports" },
        ],
        enriched: false,
        acceptanceCriteria: [],
    },
    {
        id: "REQ-004",
        projectId: "proj-1",
        title: "Template Editor UI",
        status: "in_progress",
        priority: "medium",
        firstMentioned: "t3",
        history: [
            { meeting: "t3", action: "created", note: "Client requested changes to template editor during demo" },
        ],
        enriched: false,
        acceptanceCriteria: [],
    },
    {
        id: "REQ-005",
        projectId: "proj-1",
        title: "Audit Trail PDF Export",
        status: "new",
        priority: "medium",
        firstMentioned: "t3",
        history: [
            { meeting: "t3", action: "created", note: "New requirement from Sprint 1 review" },
        ],
        enriched: false,
        acceptanceCriteria: [],
    },
    {
        id: "REQ-006",
        projectId: "proj-1",
        title: "Role-Based Access Control",
        status: "new",
        priority: "high",
        firstMentioned: "t4",
        history: [
            { meeting: "t4", action: "created", note: "Added during scope finalization" },
        ],
        enriched: false,
        acceptanceCriteria: [],
    },
    {
        id: "REQ-007",
        projectId: "proj-1",
        title: "Standalone Mobile App",
        status: "deferred",
        priority: "low",
        firstMentioned: "t1",
        history: [
            { meeting: "t1", action: "created", note: "Mobile access discussed as nice-to-have" },
            { meeting: "t4", action: "deferred", note: "Moved to Phase 2 — not in current scope" },
        ],
        enriched: false,
        acceptanceCriteria: [],
    },
];

const SAMPLE_PERSONAS = [
    {
        id: "p1",
        projectId: "proj-1",
        name: "Dr. Sarah Chen",
        role: "Medical Reviewer",
        avatar: "👩‍⚕️",
        bio: "Senior medical reviewer with 12 years in pharmacovigilance. Reviews 50+ adverse event reports weekly. Needs quick access to AI-generated summaries and real-time critical alerts.",
        goals: ["Review AE summaries quickly", "Get real-time critical alerts", "Export audit-ready reports"],
        frustrations: ["Manual report compilation", "Delayed signal detection", "Complex navigation"],
        features: ["REQ-001", "REQ-002", "REQ-003", "REQ-005"],
    },
    {
        id: "p2",
        projectId: "proj-1",
        name: "Raj Patel",
        role: "QA Compliance Officer",
        avatar: "👨‍💼",
        bio: "Ensures all system outputs meet 21 CFR Part 11 requirements. Needs comprehensive audit trails and validation documentation.",
        goals: ["Validate system compliance", "Generate audit reports", "Monitor data integrity"],
        frustrations: ["Incomplete audit trails", "Manual compliance checks", "Version control issues"],
        features: ["REQ-001", "REQ-005", "REQ-006"],
    },
    {
        id: "p3",
        projectId: "proj-1",
        name: "Admin User",
        role: "System Administrator",
        avatar: "⚙️",
        bio: "Manages user access, system configuration, and role assignments across the platform.",
        goals: ["Manage user roles", "Configure system settings", "Monitor system health"],
        frustrations: ["No centralized access control", "Manual user provisioning"],
        features: ["REQ-006"],
    },
];

const SAMPLE_TICKETS = [
    { id: "TKT-001", reqId: "REQ-001", title: "Implement template selection UI", status: "done", points: 5 },
    { id: "TKT-002", reqId: "REQ-001", title: "Build AI document generation API", status: "in_progress", points: 13 },
    { id: "TKT-003", reqId: "REQ-001", title: "Add 21 CFR Part 11 formatting rules", status: "todo", points: 8 },
    { id: "TKT-004", reqId: "REQ-002", title: "Real-time signal detection engine", status: "in_progress", points: 13 },
    { id: "TKT-005", reqId: "REQ-002", title: "Alert notification system", status: "todo", points: 8 },
    { id: "TKT-006", reqId: "REQ-002", title: "Batch processing pipeline", status: "todo", points: 5 },
    { id: "TKT-007", reqId: "REQ-003", title: "AE summarization model integration", status: "todo", points: 13 },
    { id: "TKT-008", reqId: "REQ-005", title: "PDF export with audit trail", status: "todo", points: 5 },
    { id: "TKT-009", reqId: "REQ-006", title: "RBAC system design & implementation", status: "todo", points: 13 },
];

const PERSONA_FLOWS = {
    "p1": {
        persona: "Dr. Sarah Chen",
        role: "Medical Reviewer",
        avatar: "👩‍⚕️",
        screens: [
            {
                id: "login",
                label: "Login",
                step: 1,
                ascii: `┌────────────────────────────────────────────┐
│                                            │
│           NOVARTIS GenAI Tool              │
│           ─────────────────                │
│                                            │
│   ┌────────────────────────────────────┐   │
│   │                                    │   │
│   │     🏥  Novartis Single Sign-On    │   │
│   │                                    │   │
│   │   Email                            │   │
│   │   ┌────────────────────────────┐   │   │
│   │   │ sarah.chen@novartis.com    │   │   │
│   │   └────────────────────────────┘   │   │
│   │                                    │   │
│   │   Password                         │   │
│   │   ┌────────────────────────────┐   │   │
│   │   │ ••••••••••••               │   │   │
│   │   └────────────────────────────┘   │   │
│   │                                    │   │
│   │   [✓] Remember this device         │   │
│   │                                    │   │
│   │   ┌────────────────────────────┐   │   │
│   │   │       Sign In  →           │   │   │
│   │   └────────────────────────────┘   │   │
│   │                                    │   │
│   │   Forgot password? │ SSO Help      │   │
│   │                                    │   │
│   └────────────────────────────────────┘   │
│                                            │
│        © 2026 Novartis × Quantana          │
└────────────────────────────────────────────┘`
            },
            {
                id: "mfa",
                label: "MFA Verify",
                step: 2,
                ascii: `┌────────────────────────────────────────────┐
│                                            │
│           NOVARTIS GenAI Tool              │
│           ─────────────────                │
│                                            │
│   ┌────────────────────────────────────┐   │
│   │                                    │   │
│   │     🔐  Two-Factor Authentication  │   │
│   │                                    │   │
│   │     A code was sent to your        │   │
│   │     registered device              │   │
│   │                                    │   │
│   │     ┌────┐ ┌────┐ ┌────┐ ┌────┐   │   │
│   │     │  4 │ │  8 │ │  2 │ │  _ │   │   │
│   │     └────┘ └────┘ └────┘ └────┘   │   │
│   │                                    │   │
│   │     ┌────────────────────────────┐ │   │
│   │     │       Verify  →            │ │   │
│   │     └────────────────────────────┘ │   │
│   │                                    │   │
│   │     Resend code │ Use backup code  │   │
│   │                                    │   │
│   └────────────────────────────────────┘   │
│                                            │
└────────────────────────────────────────────┘`
            },
            {
                id: "dashboard",
                label: "Dashboard",
                step: 3,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI          [🔍] [🔔 3]  Dr. Chen ▾      │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  📊   │  Good morning, Dr. Chen                         │
│ *Dash*│  ───────────────────────                        │
│       │                                                 │
│  📄   │  ⚠️  CRITICAL ALERTS (2)                        │
│  Docs │  ┌─────────────────┐ ┌─────────────────┐       │
│       │  │ 🔴 Cardiac clstr│ │ 🟠 Hepatic sig. │       │
│  🔍   │  │ Drug: NVS-2847  │ │ Drug: NVS-1103  │       │
│  AE   │  │ [View] [Ack]    │ │ [View] [Ack]    │       │
│       │  └─────────────────┘ └─────────────────┘       │
│  📈   │                                                 │
│  Sig  │  📊 TODAY'S OVERVIEW                            │
│       │  ┌──────────┬──────────┬──────────┐            │
│  ⬇️   │  │ Pending  │ Approved │ Flagged  │            │
│  Exp  │  │   12     │   38     │    2     │            │
│       │  └──────────┴──────────┴──────────┘            │
│       │                                                 │
│  ──── │  📄 RECENT AI SUMMARIES                         │
│  ⚙️   │  AE-2026-0142 · F/67 · NVS-1103 · 2m ago      │
│  Set  │  AE-2026-0141 · M/54 · NVS-2847 · 1h ago      │
│       │  AE-2026-0139 · M/71 · NVS-2847 · 3h ago      │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "ae-list",
                label: "AE Reports List",
                step: 4,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI          [🔍] [🔔 3]  Dr. Chen ▾      │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  📊   │  Adverse Event Reports                          │
│  Dash │  ───────────────────────                        │
│       │  [All] [Pending] [Flagged] [Approved]           │
│  📄   │                                                 │
│ *Docs*│  🔍 ┌──────────────────────────────────────┐    │
│       │     │ Search by patient, drug, AE type...  │    │
│  🔍   │     └──────────────────────────────────────┘    │
│  AE   │                                                 │
│       │  ┌──────┬──────────┬────────┬────────┬─────┐   │
│  📈   │  │ ID   │ Patient  │ Drug   │ Status │ Gen │   │
│  Sig  │  ├──────┼──────────┼────────┼────────┼─────┤   │
│       │  │ 0142 │ F/67     │NVS-1103│⏳ Pend │ 2m  │   │
│  ⬇️   │  │ 0141 │ M/54     │NVS-2847│⏳ Pend │ 1h  │   │
│  Exp  │  │ 0140 │ F/42     │NVS-1103│✅ Appr │ 2h  │   │
│       │  │ 0139 │ M/71     │NVS-2847│🔴 Flag │ 3h  │   │
│       │  │ 0138 │ F/55     │NVS-0891│✅ Appr │ 5h  │   │
│       │  │ 0137 │ M/63     │NVS-2847│✅ Appr │ 1d  │   │
│       │  └──────┴──────────┴────────┴────────┴─────┘   │
│       │                                                 │
│       │  Showing 1-6 of 142       [< Prev] [Next >]    │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "ae-detail",
                label: "AE Detail View",
                step: 5,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI          [🔍] [🔔 3]  Dr. Chen ▾      │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  📊   │  ← Back to Reports                             │
│  Dash │                                                 │
│       │  AE-2026-0142          Status: ⏳ Pending       │
│  📄   │  ═══════════════════════════════════════        │
│ *Docs*│                                                 │
│       │  PATIENT INFO                                   │
│  🔍   │  Age/Sex: F/67  │  Weight: 62kg                │
│  AE   │  Drug: NVS-1103 │  Dose: 200mg QD              │
│       │  Onset: 2026-01-18  │  Duration: 5 days         │
│  📈   │                                                 │
│  Sig  │  AI-GENERATED SUMMARY                           │
│       │  ┌─────────────────────────────────────────┐    │
│  ⬇️   │  │ ✨ 67-year-old female presented with    │    │
│  Exp  │  │ elevated hepatic enzymes (ALT 3x ULN)  │    │
│       │  │ following 14 days on NVS-1103 200mg.    │    │
│       │  │ No prior hepatic history. Recommend     │    │
│       │  │ monitoring and potential dose adjust.    │    │
│       │  └─────────────────────────────────────────┘    │
│       │  Confidence: 94%   [Edit Summary]               │
│       │                                                 │
│       │  ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│       │  │ ✅ Approve│ │ 🔴 Flag  │ │ ✏️ Edit  │       │
│       │  └──────────┘ └──────────┘ └──────────┘       │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "signals",
                label: "Signal Dashboard",
                step: 6,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI          [🔍] [🔔 3]  Dr. Chen ▾      │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  📊   │  PV Signal Detection                            │
│  Dash │  ───────────────────                            │
│       │  [Real-time] [Batch Results] [History]          │
│  📄   │                                                 │
│  Docs │  🔴 REAL-TIME CRITICAL SIGNALS                  │
│       │  ┌─────────────────────────────────────────┐    │
│  🔍   │  │ ⚡ Cardiac event cluster — NVS-2847     │    │
│  AE   │  │   Cases: 7 in 14 days │ Expected: 2    │    │
│       │  │   PRR: 3.5 │ ROR: 4.1                  │    │
│ *📈* │  │   [Investigate] [Acknowledge] [Dismiss] │    │
│ *Sig* │  └─────────────────────────────────────────┘    │
│       │                                                 │
│  ⬇️   │  📊 SIGNAL TREND (30 days)                     │
│  Exp  │  │                                              │
│       │  │        ╭─╮                                   │
│       │  │  ╭─╮   │ │  ╭─╮                             │
│       │  │──│ │───│ │──│ │──╭─╮──────               │
│       │  │  ╰─╯   ╰─╯  ╰─╯  ╰─╯                      │
│       │  └──────────────────────────                    │
│       │   W1    W2    W3    W4                          │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "doc-gen",
                label: "Doc Generation",
                step: 7,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI          [🔍] [🔔 3]  Dr. Chen ▾      │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  📊   │  Document Generation                            │
│  Dash │  ──────────────────────                         │
│       │                                                 │
│ *📄* │  SELECT TEMPLATE                                │
│ *Docs*│  ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│       │  │ 📋 CIOMS │ │ 📋 PSUR  │ │ 📋 DSUR  │       │
│  🔍   │  │ Form I   │ │ Report   │ │ Report   │       │
│  AE   │  │ [Select] │ │ [Select] │ │ [Select] │       │
│       │  └──────────┘ └──────────┘ └──────────┘       │
│  📈   │  ┌──────────┐ ┌──────────┐                    │
│  Sig  │  │ 📋 IND   │ │ 📋 Custom│                    │
│       │  │ Safety   │ │ Template │                    │
│  ⬇️   │  │ [Select] │ │ [Create] │                    │
│  Exp  │  └──────────┘ └──────────┘                    │
│       │                                                 │
│       │  RECENT DOCUMENTS                               │
│       │  ┌──────────────────────────────────┬──────┐   │
│       │  │ CIOMS Form — AE-0142             │ Draft│   │
│       │  │ PSUR Q4 2025 — NVS-2847         │ Final│   │
│       │  │ CIOMS Form — AE-0139             │ Final│   │
│       │  └──────────────────────────────────┴──────┘   │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "export-audit",
                label: "Export & Audit",
                step: 8,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI          [🔍] [🔔 3]  Dr. Chen ▾      │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  📊   │  Export & Audit Trail                           │
│  Dash │  ───────────────────                            │
│       │                                                 │
│  📄   │  EXPORT OPTIONS                                 │
│  Docs │  ┌────────────────────┐ ┌────────────────────┐ │
│       │  │ 📥 Export PDF       │ │ 📥 Export CSV       │ │
│  🔍   │  │ Audit trail with   │ │ Raw data export    │ │
│  AE   │  │ digital signatures │ │ for analysis       │ │
│       │  │ [Generate PDF]     │ │ [Download CSV]     │ │
│  📈   │  └────────────────────┘ └────────────────────┘ │
│  Sig  │                                                 │
│       │  RECENT ACTIVITY (My Actions)                   │
│ *⬇️* │  ┌──────┬───────────────────┬──────────────┐   │
│ *Exp* │  │ Time │ Action            │ Document     │   │
│       │  ├──────┼───────────────────┼──────────────┤   │
│       │  │09:14 │ Approved          │ AE-0142      │   │
│       │  │08:45 │ Generated CIOMS   │ AE-0142      │   │
│       │  │08:30 │ Reviewed summary  │ AE-0141      │   │
│       │  │Yest. │ Flagged for review│ AE-0139      │   │
│       │  │Yest. │ Exported PDF      │ Audit Q4     │   │
│       │  └──────┴───────────────────┴──────────────┘   │
│       │  ✅ All actions 21 CFR Part 11 compliant        │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "settings",
                label: "Settings",
                step: 9,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI          [🔍] [🔔 3]  Dr. Chen ▾      │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  📊   │  Account Settings                               │
│  Dash │  ────────────────                               │
│       │                                                 │
│  📄   │  PROFILE                                        │
│  Docs │  ┌─────────────────────────────────────────┐    │
│       │  │ Name:  Dr. Sarah Chen                   │    │
│  🔍   │  │ Email: sarah.chen@novartis.com          │    │
│  AE   │  │ Role:  Medical Reviewer                 │    │
│       │  │ Dept:  Pharmacovigilance                │    │
│  📈   │  │ MFA:   ✅ Enabled (Authenticator)       │    │
│  Sig  │  └─────────────────────────────────────────┘    │
│       │                                                 │
│  ⬇️   │  NOTIFICATION PREFERENCES                      │
│  Exp  │  ┌─────────────────────────────────────────┐    │
│       │  │ [✓] Critical signal alerts (real-time)  │    │
│  ──── │  │ [✓] New AE summaries ready for review   │    │
│ *⚙️* │  │ [ ] Daily digest email                  │    │
│ *Set* │  │ [✓] Document generation complete        │    │
│       │  └─────────────────────────────────────────┘    │
│       │                                                 │
│       │  SESSION                                        │
│       │  Last login: Today 08:15 │ IP: 10.0.xx.xx      │
│       │                                                 │
│       │  ┌────────────────────────┐                     │
│       │  │   🚪 Sign Out          │                     │
│       │  └────────────────────────┘                     │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "logout",
                label: "Logged Out",
                step: 10,
                ascii: `┌────────────────────────────────────────────┐
│                                            │
│                                            │
│                                            │
│           NOVARTIS GenAI Tool              │
│           ─────────────────                │
│                                            │
│                                            │
│       ┌────────────────────────────┐       │
│       │                            │       │
│       │   ✅ You have been signed  │       │
│       │      out successfully.     │       │
│       │                            │       │
│       │   Your session has been    │       │
│       │   terminated and audit     │       │
│       │   trail updated.           │       │
│       │                            │       │
│       │   ┌──────────────────┐     │       │
│       │   │   Sign In Again  │     │       │
│       │   └──────────────────┘     │       │
│       │                            │       │
│       └────────────────────────────┘       │
│                                            │
│                                            │
│        © 2026 Novartis × Quantana          │
└────────────────────────────────────────────┘`
            },
        ]
    },
    "p2": {
        persona: "Raj Patel",
        role: "QA Compliance Officer",
        avatar: "👨‍💼",
        screens: [
            {
                id: "login",
                label: "Login",
                step: 1,
                ascii: `┌────────────────────────────────────────────┐
│                                            │
│           NOVARTIS GenAI Tool              │
│           ─────────────────                │
│                                            │
│   ┌────────────────────────────────────┐   │
│   │     🏥  Novartis Single Sign-On    │   │
│   │                                    │   │
│   │   Email                            │   │
│   │   ┌────────────────────────────┐   │   │
│   │   │ raj.patel@novartis.com     │   │   │
│   │   └────────────────────────────┘   │   │
│   │   Password                         │   │
│   │   ┌────────────────────────────┐   │   │
│   │   │ ••••••••••••               │   │   │
│   │   └────────────────────────────┘   │   │
│   │                                    │   │
│   │   ┌────────────────────────────┐   │   │
│   │   │       Sign In  →           │   │   │
│   │   └────────────────────────────┘   │   │
│   └────────────────────────────────────┘   │
│                                            │
└────────────────────────────────────────────┘`
            },
            {
                id: "dashboard",
                label: "Compliance Dashboard",
                step: 2,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI          [🔍] [🔔 1]  Raj Patel ▾     │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│ *✅* │  COMPLIANCE OVERVIEW                             │
│ *Comp*│  ──────────────────                             │
│       │                                                 │
│  📋   │  ┌──────────┬──────────┬──────────┐            │
│  Audit│  │ ✅ Comply │ ⏳ Pend  │ 🔴 Flag  │            │
│       │  │   847     │   23     │    3     │            │
│  👥   │  └──────────┴──────────┴──────────┘            │
│  Users│                                                 │
│       │  VALIDATION STATUS                              │
│  📊   │  21 CFR Part 11 .......... ✅ Compliant         │
│  Rep  │  ALCOA+ Integrity ........ ✅ Compliant         │
│       │  Audit Trail ............. ✅ Complete           │
│  ⬇️   │  Electronic Signatures ... ⚠️  3 Pending        │
│  Exp  │  Data Backup ............. ✅ Last: 2h ago      │
│       │                                                 │
│       │  ⚠️  ACTION NEEDED                              │
│       │  3 documents awaiting e-signature validation    │
│       │  [Review Now →]                                 │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "audit-trail",
                label: "Audit Trail",
                step: 3,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI          [🔍] [🔔 1]  Raj Patel ▾     │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  ✅   │  Audit Trail                                    │
│  Comp │  ───────────                                    │
│       │  [All] [Documents] [Access] [System]            │
│ *📋* │                                                 │
│ *Aud* │  Filter: [Today ▾] [All Users ▾] [All Types ▾] │
│       │                                                 │
│  👥   │  ┌───────┬──────────┬─────────────────┬──────┐ │
│  Users│  │ Time  │ User     │ Action          │ Obj  │ │
│       │  ├───────┼──────────┼─────────────────┼──────┤ │
│  📊   │  │ 09:14 │ Dr.Chen  │ Approved        │AE-142│ │
│  Rep  │  │ 09:02 │ System   │ AI Generated    │AE-142│ │
│       │  │ 08:55 │ Admin    │ Role Updated    │ RBAC │ │
│  ⬇️   │  │ 08:30 │ Dr.Chen  │ Reviewed        │AE-141│ │
│  Exp  │  │ 08:15 │ Dr.Chen  │ Logged In       │ Auth │ │
│       │  │ 08:00 │ System   │ Batch Complete  │ PV   │ │
│       │  │ 07:45 │ System   │ Backup Complete │ DB   │ │
│       │  └───────┴──────────┴─────────────────┴──────┘ │
│       │                                                 │
│       │  Showing 1-7 of 1,247    [< Prev] [Next >]     │
│       │                                                 │
│       │  [📥 Export Full Audit Trail as PDF]             │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "user-validation",
                label: "User Validation",
                step: 4,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI          [🔍] [🔔 1]  Raj Patel ▾     │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  ✅   │  User Access Validation                         │
│  Comp │  ──────────────────────                         │
│       │                                                 │
│  📋   │  ACTIVE USERS (12)                              │
│  Audit│  ┌──────────────┬──────────┬────────┬────────┐ │
│       │  │ User         │ Role     │ Access │ Valid  │ │
│ *👥* │  ├──────────────┼──────────┼────────┼────────┤ │
│ *Usr* │  │ Dr. Chen     │ Reviewer │ Full   │ ✅     │ │
│       │  │ Dr. Kumar    │ Reviewer │ Full   │ ✅     │ │
│  📊   │  │ M. Johnson   │ Reviewer │ Limited│ ⚠️     │ │
│  Rep  │  │ Admin        │ SysAdmin │ Full   │ ✅     │ │
│       │  │ R. Patel     │ QA       │ Audit  │ ✅     │ │
│  ⬇️   │  └──────────────┴──────────┴────────┴────────┘ │
│  Exp  │                                                 │
│       │  ⚠️  M. Johnson: Training certification         │
│       │  expired 2026-01-15. Access restricted.         │
│       │                                                 │
│       │  [Generate Access Validation Report]            │
│       │  [Flag for Re-certification]                    │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "reports",
                label: "Compliance Reports",
                step: 5,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI          [🔍] [🔔 1]  Raj Patel ▾     │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  ✅   │  Compliance Reports                             │
│  Comp │  ──────────────────                             │
│       │                                                 │
│  📋   │  GENERATE REPORT                                │
│  Audit│  ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│       │  │📊 IQ/OQ/ │ │📊 Audit  │ │📊 Data   │       │
│  👥   │  │   PQ     │ │ Summary  │ │ Integrity│       │
│  Users│  │ Protocol │ │ Report   │ │ Report   │       │
│       │  │[Generate]│ │[Generate]│ │[Generate]│       │
│ *📊* │  └──────────┘ └──────────┘ └──────────┘       │
│ *Rep* │                                                 │
│       │  GENERATED REPORTS                              │
│  ⬇️   │  ┌────────────────────────────────┬────┬─────┐ │
│  Exp  │  │ Report                         │Stat│ Date│ │
│       │  ├────────────────────────────────┼────┼─────┤ │
│       │  │ OQ Protocol v2.1              │ ✅ │01/20│ │
│       │  │ Audit Summary Q4 2025         │ ✅ │01/15│ │
│       │  │ Data Integrity Assessment     │ ✅ │01/10│ │
│       │  │ PQ Execution Report           │ 📝 │01/08│ │
│       │  └────────────────────────────────┴────┴─────┘ │
│       │                                                 │
│       │  [📥 Export All] [📧 Email to Stakeholders]     │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "export",
                label: "Export & Sign Out",
                step: 6,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI          [🔍] [🔔 1]  Raj Patel ▾     │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  ✅   │  Export Center                                  │
│  Comp │  ─────────────                                  │
│       │                                                 │
│  📋   │  BULK EXPORT                                    │
│  Audit│  ┌─────────────────────────────────────────┐    │
│       │  │ Select export scope:                    │    │
│  👥   │  │ [✓] Full audit trail (1,247 entries)    │    │
│  Users│  │ [✓] Compliance certificates             │    │
│       │  │ [ ] User access logs                    │    │
│  📊   │  │ [✓] Generated reports                   │    │
│  Rep  │  │                                         │    │
│       │  │ Format: [PDF ▾]  Period: [Q4 2025 ▾]   │    │
│ *⬇️* │  │                                         │    │
│ *Exp* │  │ ┌───────────────────────────────────┐   │    │
│       │  │ │  📥 Export Package (est. 24 MB)   │   │    │
│       │  │ └───────────────────────────────────┘   │    │
│       │  │                                         │    │
│       │  │ ✅ All exports include digital signing  │    │
│       │  │ ✅ 21 CFR Part 11 compliant format      │    │
│       │  └─────────────────────────────────────────┘    │
│       │                                                 │
│       │        ┌──────────────────────┐                 │
│       │        │   🚪 Sign Out        │                 │
│       │        └──────────────────────┘                 │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
        ]
    },
    "p3": {
        persona: "Admin User",
        role: "System Administrator",
        avatar: "⚙️",
        screens: [
            {
                id: "login",
                label: "Admin Login",
                step: 1,
                ascii: `┌────────────────────────────────────────────┐
│                                            │
│           NOVARTIS GenAI Tool              │
│           ─────────────────                │
│                                            │
│   ┌────────────────────────────────────┐   │
│   │     🔐  Admin Portal               │   │
│   │                                    │   │
│   │   Admin ID                         │   │
│   │   ┌────────────────────────────┐   │   │
│   │   │ admin@novartis-genai.com   │   │   │
│   │   └────────────────────────────┘   │   │
│   │   Password                         │   │
│   │   ┌────────────────────────────┐   │   │
│   │   │ ••••••••••••               │   │   │
│   │   └────────────────────────────┘   │   │
│   │   Hardware Key                     │   │
│   │   ┌────────────────────────────┐   │   │
│   │   │ 🔑 Insert YubiKey...       │   │   │
│   │   └────────────────────────────┘   │   │
│   │                                    │   │
│   │   ┌────────────────────────────┐   │   │
│   │   │    Authenticate  →         │   │   │
│   │   └────────────────────────────┘   │   │
│   └────────────────────────────────────┘   │
│                                            │
└────────────────────────────────────────────┘`
            },
            {
                id: "dashboard",
                label: "Admin Dashboard",
                step: 2,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI [ADMIN]    [🔍] [🔔 0]  Admin ▾       │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│ *👥* │  SYSTEM OVERVIEW                                 │
│ *Usr* │  ─────────────────                              │
│       │                                                 │
│  🔐   │  ┌──────────┬──────────┬──────────┐            │
│  Roles│  │ 👥 Users │ 🟢 Online│ ⚠️ Issues │            │
│       │  │   12     │    4     │    1     │            │
│  ⚙️   │  └──────────┴──────────┴──────────┘            │
│  Conf │                                                 │
│       │  SYSTEM HEALTH                                  │
│  📊   │  API Uptime .............. 99.97%               │
│  Logs │  AI Model Response ....... 1.2s avg             │
│       │  Database ................ ✅ Healthy            │
│  🔧   │  Last Backup ............. 2h ago               │
│  Sys  │  Queue Size .............. 3 jobs               │
│       │                                                 │
│       │  RECENT ADMIN ACTIONS                           │
│       │  08:55 — Updated role for M. Johnson            │
│       │  08:30 — Approved new user registration         │
│       │  Yesterday — System config updated              │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "users",
                label: "User Management",
                step: 3,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI [ADMIN]    [🔍] [🔔 0]  Admin ▾       │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│ *👥* │  User Management                                 │
│ *Usr* │  ─────────────────                              │
│       │  [+ Add User] [Bulk Import] [Export List]       │
│  🔐   │                                                 │
│  Roles│  🔍 ┌─────────────────────────────────────┐     │
│       │     │ Search users...                     │     │
│  ⚙️   │     └─────────────────────────────────────┘     │
│  Conf │                                                 │
│       │  ┌──────────────┬──────────┬────────┬────────┐ │
│  📊   │  │ User         │ Role     │ Status │ Action │ │
│  Logs │  ├──────────────┼──────────┼────────┼────────┤ │
│       │  │ Dr. S. Chen  │ Reviewer │ 🟢 On  │ [Edit] │ │
│  🔧   │  │ Dr. A. Kumar │ Reviewer │ 🟢 On  │ [Edit] │ │
│  Sys  │  │ M. Johnson   │ Reviewer │ ⚠️ Rst │ [Edit] │ │
│       │  │ R. Patel     │ QA       │ 🟢 On  │ [Edit] │ │
│       │  │ T. Williams  │ Analyst  │ ⚪ Off │ [Edit] │ │
│       │  │ J. Martinez  │ Analyst  │ ⚪ Off │ [Edit] │ │
│       │  └──────────────┴──────────┴────────┴────────┘ │
│       │                                                 │
│       │  Showing 1-6 of 12         [< Prev] [Next >]   │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "roles",
                label: "Role Config",
                step: 4,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI [ADMIN]    [🔍] [🔔 0]  Admin ▾       │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  👥   │  Role-Based Access Control                      │
│  Users│  ────────────────────────                       │
│       │  [+ Create Role]                                │
│ *🔐* │                                                 │
│ *Rol* │  ┌────────────┬────────────────────────────┐   │
│       │  │ Role       │ Permissions                │   │
│  ⚙️   │  ├────────────┼────────────────────────────┤   │
│  Conf │  │ Reviewer   │ Read, Review, Approve,     │   │
│       │  │            │ Generate Docs, Export      │   │
│  📊   │  │────────────│────────────────────────────│   │
│  Logs │  │ QA Officer │ Read, Audit Trail, Valid-  │   │
│       │  │            │ ate, Export, User Review   │   │
│  🔧   │  │────────────│────────────────────────────│   │
│  Sys  │  │ Analyst    │ Read, Generate Docs        │   │
│       │  │────────────│────────────────────────────│   │
│       │  │ SysAdmin   │ Full Access (all modules)  │   │
│       │  └────────────┴────────────────────────────┘   │
│       │                                                 │
│       │  [Edit Permissions] [View Permission Matrix]    │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
            {
                id: "system",
                label: "System Config",
                step: 5,
                ascii: `┌─────────────────────────────────────────────────────────┐
│  NOVARTIS GenAI [ADMIN]    [🔍] [🔔 0]  Admin ▾       │
├───────┬─────────────────────────────────────────────────┤
│       │                                                 │
│  👥   │  System Configuration                           │
│  Users│  ────────────────────                           │
│       │                                                 │
│  🔐   │  AI MODEL SETTINGS                              │
│  Roles│  ┌─────────────────────────────────────────┐    │
│       │  │ Primary Model: Claude Sonnet 4.5 [▾]   │    │
│ *⚙️* │  │ Fallback:      GPT-4o            [▾]   │    │
│ *Cnf* │  │ Max Tokens:    4096              [▾]   │    │
│       │  │ Temperature:   0.3               [▾]   │    │
│  📊   │  └─────────────────────────────────────────┘    │
│  Logs │                                                 │
│       │  COMPLIANCE SETTINGS                            │
│  🔧   │  ┌─────────────────────────────────────────┐    │
│  Sys  │  │ [✓] Enforce 21 CFR Part 11              │    │
│       │  │ [✓] Require e-signatures                │    │
│       │  │ [✓] ALCOA+ data integrity checks        │    │
│       │  │ [✓] Automatic audit trail logging       │    │
│       │  │ [✓] Session timeout: 30 min             │    │
│       │  └─────────────────────────────────────────┘    │
│       │                                                 │
│       │  [Save Configuration] [🚪 Sign Out]             │
│       │                                                 │
└───────┴─────────────────────────────────────────────────┘`
            },
        ]
    },
};

// ─── ICONS (SVG inline) ─────────────────────────────────────────────────────
const Icons = {
    conversations: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
    ),
    requirements: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
        </svg>
    ),
    tickets: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="9" y1="9" x2="15" y2="9" />
            <line x1="9" y1="13" x2="15" y2="13" />
            <line x1="9" y1="17" x2="12" y2="17" />
        </svg>
    ),
    wireframes: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
    ),
    qa: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    ),
    chat: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    ),
    export: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
    ),
    upload: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
    ),
    conflict: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    ),
    sparkle: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
    ),
    github: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
        </svg>
    ),
    arrow: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
        </svg>
    ),
    projects: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
    ),
    personas: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
    ),
};

// ─── STATUS BADGES ──────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
    const config = {
        stable: { bg: "#0d2818", color: "#4ade80", label: "Stable" },
        new: { bg: "#1a1625", color: "#a78bfa", label: "New" },
        in_progress: { bg: "#1a1a0e", color: "#facc15", label: "In Progress" },
        conflict: { bg: "#2d1215", color: "#f87171", label: "Conflict" },
        conflict_resolved: { bg: "#0d2818", color: "#34d399", label: "Resolved" },
        deferred: { bg: "#1a1a1a", color: "#737373", label: "Deferred" },
        needs_review: { bg: "#2d1f15", color: "#fb923c", label: "Needs Review" },
        processed: { bg: "#0d2818", color: "#4ade80", label: "Processed" },
        done: { bg: "#0d2818", color: "#4ade80", label: "Done" },
        todo: { bg: "#1a1625", color: "#a78bfa", label: "To Do" },
    };
    const c = config[status] || { bg: "#1a1a1a", color: "#888", label: status };
    return (
        <span
            style={{
                background: c.bg,
                color: c.color,
                padding: "2px 10px",
                borderRadius: "99px",
                fontSize: "11px",
                fontWeight: 600,
                letterSpacing: "0.03em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
            }}
        >
            {c.label}
        </span>
    );
};

const PriorityDot = ({ priority }) => {
    const colors = { critical: "#ef4444", high: "#f97316", medium: "#eab308", low: "#6b7280" };
    return (
        <span
            style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: colors[priority] || "#6b7280",
                display: "inline-block",
                marginRight: 6,
            }}
            title={priority}
        />
    );
};

// ─── MAIN APP ───────────────────────────────────────────────────────────────
export default function DevFlowPlatform() {
    const [activeModule, setActiveModule] = useState("projects");
    const [selectedProject, setSelectedProject] = useState(SAMPLE_PROJECTS[0]);
    const [selectedReq, setSelectedReq] = useState(null);
    const [selectedTranscript, setSelectedTranscript] = useState(null);
    const [chatMessages, setChatMessages] = useState([
        { role: "system", text: "I'm your AI PM assistant. Ask me anything about your project requirements, meeting history, or conflicts." },
    ]);
    const [chatInput, setChatInput] = useState("");
    const [selectedPersona, setSelectedPersona] = useState(null);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
    const [enrichingId, setEnrichingId] = useState(null);
    const [validationRunning, setValidationRunning] = useState(false);
    const [validationResults, setValidationResults] = useState(null);

    const projectTranscripts = SAMPLE_TRANSCRIPTS.filter((t) => t.projectId === selectedProject.id);
    const projectRequirements = SAMPLE_REQUIREMENTS.filter((r) => r.projectId === selectedProject.id);
    const projectTickets = SAMPLE_TICKETS.filter((t) =>
        projectRequirements.some((r) => r.id === t.reqId)
    );
    const projectPersonas = SAMPLE_PERSONAS.filter((p) => p.projectId === selectedProject.id);

    const handleChat = useCallback(() => {
        if (!chatInput.trim()) return;
        const userMsg = chatInput.trim();
        setChatInput("");
        setChatMessages((prev) => [...prev, { role: "user", text: userMsg }]);

        setTimeout(() => {
            let response = "";
            const lower = userMsg.toLowerCase();
            if (lower.includes("conflict") || lower.includes("issue")) {
                response =
                    "I found 1 resolved conflict in this project:\n\n**REQ-002 (PV Signal Detection):** Originally scoped as batch processing (Meeting: Dec 10), changed to real-time alerts (Dec 18), identified as conflict (Jan 8), and resolved with a hybrid approach (Jan 22) — real-time for critical signals, batch for routine.\n\nNo active unresolved conflicts remain.";
            } else if (lower.includes("login") || lower.includes("access")) {
                response =
                    "REQ-006 (Role-Based Access Control) was added in the Jan 22 meeting. It's currently a new requirement that hasn't been enriched yet. Would you like me to enrich it with acceptance criteria?";
            } else if (lower.includes("mobile") || lower.includes("app")) {
                response =
                    "The standalone mobile app (REQ-007) was originally discussed in the kickoff but was deferred to Phase 2 during the Jan 22 scope finalization meeting. It's not in the current scope.";
            } else if (lower.includes("status") || lower.includes("progress")) {
                response = `Here's the current status for ${selectedProject.name}:\n\n• ${projectRequirements.length} requirements tracked across ${projectTranscripts.length} meetings\n• ${projectRequirements.filter((r) => r.enriched).length} requirements AI-enriched\n• ${projectTickets.filter((t) => t.status === "done").length}/${projectTickets.length} tickets completed\n• 1 conflict resolved (hybrid alerting approach)\n• 1 feature deferred to Phase 2 (mobile app)`;
            } else {
                response = `Based on the ${projectTranscripts.length} meetings for ${selectedProject.name}, I can help you trace any requirement back to its origin and track changes across meetings. Try asking about specific features, conflicts, or project status.`;
            }
            setChatMessages((prev) => [...prev, { role: "assistant", text: response }]);
        }, 800);
    }, [chatInput, selectedProject, projectRequirements, projectTranscripts, projectTickets]);

    const handleEnrich = (reqId) => {
        setEnrichingId(reqId);
        setTimeout(() => setEnrichingId(null), 2000);
    };

    const handleValidation = () => {
        setValidationRunning(true);
        setValidationResults(null);
        setTimeout(() => {
            setValidationRunning(false);
            setValidationResults({
                passed: 5,
                warnings: 1,
                errors: 0,
                details: [
                    { type: "pass", msg: "No duplicate requirements detected" },
                    { type: "pass", msg: "All critical requirements have acceptance criteria" },
                    { type: "pass", msg: "No circular dependencies found" },
                    { type: "pass", msg: "All conflict resolutions documented" },
                    { type: "pass", msg: "Deferred items properly tagged" },
                    { type: "warn", msg: "3 requirements lack AI enrichment (REQ-003, REQ-004, REQ-005)" },
                ],
            });
        }, 2500);
    };

    // ─── NAV ITEMS ────────────────────────────────────────────────────────────
    const navItems = [
        { id: "projects", icon: Icons.projects, label: "Projects" },
        { id: "conversations", icon: Icons.conversations, label: "Meetings" },
        { id: "requirements", icon: Icons.requirements, label: "Requirements" },
        { id: "tickets", icon: Icons.tickets, label: "Tickets" },
        { id: "personas", icon: Icons.personas, label: "Personas" },
        { id: "wireframes", icon: Icons.wireframes, label: "Wireframes" },
        { id: "qa", icon: Icons.qa, label: "QA Agents" },
        { id: "chat", icon: Icons.chat, label: "PM Chat" },
        { id: "export", icon: Icons.export, label: "Export" },
    ];

    // ─── RENDER MODULE CONTENT ────────────────────────────────────────────────
    const renderContent = () => {
        switch (activeModule) {
            case "projects":
                return (
                    <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                            <div>
                                <h2 style={styles.moduleTitle}>Projects</h2>
                                <p style={styles.moduleSubtitle}>Manage client projects and their development lifecycle</p>
                            </div>
                            <button style={styles.primaryBtn}>+ New Project</button>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
                            {SAMPLE_PROJECTS.map((p) => (
                                <div
                                    key={p.id}
                                    onClick={() => {
                                        setSelectedProject(p);
                                        setActiveModule("conversations");
                                    }}
                                    style={{
                                        ...styles.card,
                                        cursor: "pointer",
                                        borderLeft: `3px solid ${p.color}`,
                                        transition: "transform 0.15s, box-shadow 0.15s",
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = "translateY(-2px)";
                                        e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.3)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = "translateY(0)";
                                        e.currentTarget.style.boxShadow = "none";
                                    }}
                                >
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 12 }}>
                                        <div>
                                            <div style={{ fontSize: 16, fontWeight: 700, color: "#f0f0f0", marginBottom: 4 }}>{p.name}</div>
                                            <div style={{ fontSize: 13, color: "#888" }}>{p.client}</div>
                                        </div>
                                        <StatusBadge status={p.status} />
                                    </div>
                                    <div style={{ display: "flex", gap: 20, marginTop: 16 }}>
                                        <div style={styles.statBox}>
                                            <div style={styles.statNum}>{p.meetings}</div>
                                            <div style={styles.statLabel}>Meetings</div>
                                        </div>
                                        <div style={styles.statBox}>
                                            <div style={styles.statNum}>{p.requirements}</div>
                                            <div style={styles.statLabel}>Requirements</div>
                                        </div>
                                        <div style={styles.statBox}>
                                            <div style={styles.statNum}>{p.tickets}</div>
                                            <div style={styles.statLabel}>Tickets</div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case "conversations":
                return (
                    <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                            <div>
                                <h2 style={styles.moduleTitle}>Meeting Transcripts</h2>
                                <p style={styles.moduleSubtitle}>
                                    {selectedProject.name} — {projectTranscripts.length} meetings tracked
                                </p>
                            </div>
                            <button style={styles.primaryBtn} onClick={() => setShowUploadModal(true)}>
                                {Icons.upload} Upload Transcript
                            </button>
                        </div>

                        {selectedTranscript ? (
                            <div>
                                <button
                                    onClick={() => setSelectedTranscript(null)}
                                    style={{ ...styles.ghostBtn, marginBottom: 16 }}
                                >
                                    ← Back to list
                                </button>
                                <div style={styles.card}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 16 }}>
                                        <div>
                                            <h3 style={{ color: "#f0f0f0", fontSize: 18, margin: 0 }}>{selectedTranscript.title}</h3>
                                            <div style={{ color: "#888", fontSize: 13, marginTop: 4 }}>{selectedTranscript.date}</div>
                                        </div>
                                        <StatusBadge status={selectedTranscript.status} />
                                    </div>
                                    <div style={{ marginBottom: 16 }}>
                                        <div style={{ fontSize: 12, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>Participants</div>
                                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                            {selectedTranscript.participants.map((p, i) => (
                                                <span key={i} style={{ background: "#1a1a2e", color: "#a0a0b8", padding: "3px 10px", borderRadius: 4, fontSize: 12 }}>
                                                    {p}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div style={{ marginBottom: 20 }}>
                                        <div style={{ fontSize: 12, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>AI Summary</div>
                                        <p style={{ color: "#c8c8d0", lineHeight: 1.65, margin: 0, fontSize: 14 }}>{selectedTranscript.summary}</p>
                                    </div>
                                    <div style={{ background: "#0f0f1a", borderRadius: 8, padding: 16 }}>
                                        <div style={{ fontSize: 12, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>
                                            Extracted Requirements ({selectedTranscript.extractedCount})
                                        </div>
                                        {projectRequirements
                                            .filter((r) => r.history.some((h) => h.meeting === selectedTranscript.id))
                                            .map((r) => {
                                                const historyItem = r.history.find((h) => h.meeting === selectedTranscript.id);
                                                return (
                                                    <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #1a1a2e" }}>
                                                        <PriorityDot priority={r.priority} />
                                                        <span style={{ color: "#a0a0b8", fontSize: 12, fontFamily: "monospace" }}>{r.id}</span>
                                                        <span style={{ color: "#e0e0e8", fontSize: 13, flex: 1 }}>{r.title}</span>
                                                        <StatusBadge status={historyItem.action} />
                                                    </div>
                                                );
                                            })}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                {projectTranscripts.map((t) => (
                                    <div
                                        key={t.id}
                                        onClick={() => setSelectedTranscript(t)}
                                        style={{ ...styles.card, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                                        onMouseEnter={(e) => (e.currentTarget.style.background = "#16162a")}
                                        onMouseLeave={(e) => (e.currentTarget.style.background = "#111122")}
                                    >
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                                                <span style={{ color: "#f0f0f0", fontWeight: 600, fontSize: 14 }}>{t.title}</span>
                                                <StatusBadge status={t.status} />
                                            </div>
                                            <div style={{ color: "#888", fontSize: 13 }}>
                                                {t.date} · {t.participants.length} participants · {t.extractedCount} requirements extracted
                                            </div>
                                        </div>
                                        <span style={{ color: "#555" }}>{Icons.arrow}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {showUploadModal && (
                            <div style={styles.modalOverlay} onClick={() => setShowUploadModal(false)}>
                                <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                                    <h3 style={{ color: "#f0f0f0", margin: "0 0 16px" }}>Upload Meeting Transcript</h3>
                                    <div
                                        style={{
                                            border: "2px dashed #333",
                                            borderRadius: 12,
                                            padding: 40,
                                            textAlign: "center",
                                            marginBottom: 16,
                                        }}
                                    >
                                        <div style={{ fontSize: 32, marginBottom: 8 }}>📄</div>
                                        <div style={{ color: "#888", fontSize: 14 }}>Drag & drop transcript file or click to browse</div>
                                        <div style={{ color: "#555", fontSize: 12, marginTop: 4 }}>.txt, .md, .docx, .pdf, or paste text</div>
                                    </div>
                                    <div style={{ marginBottom: 12 }}>
                                        <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 4 }}>Meeting Title</label>
                                        <input style={styles.input} placeholder="e.g., Sprint 2 Review" />
                                    </div>
                                    <div style={{ marginBottom: 16 }}>
                                        <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 4 }}>Meeting Date</label>
                                        <input style={styles.input} type="date" />
                                    </div>
                                    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                                        <button style={styles.ghostBtn} onClick={() => setShowUploadModal(false)}>Cancel</button>
                                        <button style={styles.primaryBtn} onClick={() => setShowUploadModal(false)}>
                                            Upload & Process
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );

            case "requirements":
                return (
                    <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                            <div>
                                <h2 style={styles.moduleTitle}>Requirements Tracker</h2>
                                <p style={styles.moduleSubtitle}>
                                    {selectedProject.name} — Track evolution, conflicts & AI enrichment
                                </p>
                            </div>
                            <div style={{ display: "flex", gap: 10 }}>
                                <button
                                    style={{
                                        ...styles.secondaryBtn,
                                        opacity: validationRunning ? 0.6 : 1,
                                    }}
                                    onClick={handleValidation}
                                    disabled={validationRunning}
                                >
                                    {validationRunning ? "⏳ Validating..." : "🛡️ Run Validation Agent"}
                                </button>
                            </div>
                        </div>

                        {validationResults && (
                            <div style={{ ...styles.card, marginBottom: 20, borderLeft: "3px solid #4ade80" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                                    <span style={{ color: "#4ade80", fontWeight: 700 }}>✓ Validation Complete</span>
                                    <span style={{ color: "#888", fontSize: 13 }}>
                                        {validationResults.passed} passed · {validationResults.warnings} warnings · {validationResults.errors} errors
                                    </span>
                                </div>
                                {validationResults.details.map((d, i) => (
                                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", fontSize: 13 }}>
                                        <span style={{ color: d.type === "pass" ? "#4ade80" : "#facc15" }}>
                                            {d.type === "pass" ? "✓" : "⚠"}
                                        </span>
                                        <span style={{ color: d.type === "pass" ? "#888" : "#e8e8e8" }}>{d.msg}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {selectedReq ? (
                            <div>
                                <button onClick={() => setSelectedReq(null)} style={{ ...styles.ghostBtn, marginBottom: 16 }}>
                                    ← Back to list
                                </button>
                                <div style={styles.card}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 20 }}>
                                        <div>
                                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                                                <PriorityDot priority={selectedReq.priority} />
                                                <span style={{ color: "#888", fontFamily: "monospace", fontSize: 13 }}>{selectedReq.id}</span>
                                            </div>
                                            <h3 style={{ color: "#f0f0f0", fontSize: 20, margin: 0 }}>{selectedReq.title}</h3>
                                        </div>
                                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                            <StatusBadge status={selectedReq.status} />
                                            {selectedReq.enriched && (
                                                <span style={{ color: "#a78bfa", fontSize: 12 }} title="AI Enriched">
                                                    {Icons.sparkle}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: 24 }}>
                                        <div style={{ fontSize: 12, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>
                                            Evolution Timeline
                                        </div>
                                        {selectedReq.history.map((h, i) => {
                                            const meeting = SAMPLE_TRANSCRIPTS.find((t) => t.id === h.meeting);
                                            return (
                                                <div key={i} style={{ display: "flex", gap: 14, marginBottom: 16, position: "relative" }}>
                                                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 20 }}>
                                                        <div
                                                            style={{
                                                                width: 12,
                                                                height: 12,
                                                                borderRadius: "50%",
                                                                background:
                                                                    h.action === "conflict" ? "#f87171" : h.action === "resolved" ? "#4ade80" : h.action === "deferred" ? "#737373" : "#a78bfa",
                                                                border: "2px solid #0a0a14",
                                                            }}
                                                        />
                                                        {i < selectedReq.history.length - 1 && (
                                                            <div style={{ width: 2, flex: 1, background: "#222", marginTop: 4 }} />
                                                        )}
                                                    </div>
                                                    <div style={{ flex: 1, paddingBottom: 4 }}>
                                                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                                                            <span style={{ color: "#e0e0e8", fontSize: 13, fontWeight: 600 }}>
                                                                {meeting?.title || h.meeting}
                                                            </span>
                                                            <span style={{ color: "#555", fontSize: 12 }}>{meeting?.date}</span>
                                                            <StatusBadge status={h.action} />
                                                        </div>
                                                        <div style={{ color: "#999", fontSize: 13 }}>{h.note}</div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {selectedReq.enriched && selectedReq.acceptanceCriteria.length > 0 && (
                                        <div style={{ background: "#0f0f1a", borderRadius: 8, padding: 16, marginBottom: 16 }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                                                <span style={{ color: "#a78bfa" }}>{Icons.sparkle}</span>
                                                <span style={{ fontSize: 12, color: "#a78bfa", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                                    AI-Enriched Acceptance Criteria
                                                </span>
                                            </div>
                                            {selectedReq.acceptanceCriteria.map((ac, i) => (
                                                <div key={i} style={{ display: "flex", gap: 8, padding: "5px 0", fontSize: 13, color: "#c8c8d0" }}>
                                                    <span style={{ color: "#4ade80" }}>✓</span>
                                                    {ac}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {!selectedReq.enriched && (
                                        <button
                                            style={{
                                                ...styles.primaryBtn,
                                                opacity: enrichingId === selectedReq.id ? 0.6 : 1,
                                            }}
                                            onClick={() => handleEnrich(selectedReq.id)}
                                            disabled={enrichingId === selectedReq.id}
                                        >
                                            {enrichingId === selectedReq.id ? "✨ Enriching with AI..." : "✨ Enrich with AI"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                                {projectRequirements.map((r) => (
                                    <div
                                        key={r.id}
                                        onClick={() => setSelectedReq(r)}
                                        style={{
                                            ...styles.card,
                                            cursor: "pointer",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 12,
                                            padding: "14px 18px",
                                        }}
                                        onMouseEnter={(e) => (e.currentTarget.style.background = "#16162a")}
                                        onMouseLeave={(e) => (e.currentTarget.style.background = "#111122")}
                                    >
                                        <PriorityDot priority={r.priority} />
                                        <span style={{ color: "#888", fontFamily: "monospace", fontSize: 12, minWidth: 65 }}>{r.id}</span>
                                        <span style={{ color: "#e0e0e8", fontSize: 14, flex: 1 }}>{r.title}</span>
                                        <span style={{ color: "#555", fontSize: 12 }}>{r.history.length} changes</span>
                                        {r.enriched && <span style={{ color: "#a78bfa" }}>{Icons.sparkle}</span>}
                                        <StatusBadge status={r.status} />
                                        <span style={{ color: "#555" }}>{Icons.arrow}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );

            case "tickets":
                return (
                    <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                            <div>
                                <h2 style={styles.moduleTitle}>Ticket Board</h2>
                                <p style={styles.moduleSubtitle}>
                                    {selectedProject.name} — {projectTickets.length} tickets · Sync to GitHub
                                </p>
                            </div>
                            <div style={{ display: "flex", gap: 10 }}>
                                <button style={styles.secondaryBtn}>{Icons.github} Sync to GitHub</button>
                                <button style={styles.primaryBtn}>+ Generate Tickets from Requirements</button>
                            </div>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
                            {["todo", "in_progress", "done"].map((status) => (
                                <div key={status}>
                                    <div
                                        style={{
                                            fontSize: 12,
                                            color: "#888",
                                            textTransform: "uppercase",
                                            letterSpacing: "0.06em",
                                            marginBottom: 12,
                                            fontWeight: 700,
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 8,
                                        }}
                                    >
                                        {status === "todo" ? "To Do" : status === "in_progress" ? "In Progress" : "Done"}
                                        <span
                                            style={{
                                                background: "#1a1a2e",
                                                color: "#666",
                                                padding: "1px 8px",
                                                borderRadius: 99,
                                                fontSize: 11,
                                            }}
                                        >
                                            {projectTickets.filter((t) => t.status === status).length}
                                        </span>
                                    </div>
                                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                                        {projectTickets
                                            .filter((t) => t.status === status)
                                            .map((t) => (
                                                <div key={t.id} style={{ ...styles.card, padding: "12px 16px" }}>
                                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 8 }}>
                                                        <span style={{ color: "#888", fontFamily: "monospace", fontSize: 11 }}>{t.id}</span>
                                                        <span style={{ color: "#555", fontSize: 11, fontFamily: "monospace" }}>{t.points} pts</span>
                                                    </div>
                                                    <div style={{ color: "#e0e0e8", fontSize: 13, marginBottom: 8 }}>{t.title}</div>
                                                    <div style={{ color: "#555", fontSize: 11 }}>→ {t.reqId}</div>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case "personas":
                return (
                    <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                            <div>
                                <h2 style={styles.moduleTitle}>Personas</h2>
                                <p style={styles.moduleSubtitle}>
                                    {selectedProject.name} — Define user types and map feature access
                                </p>
                            </div>
                            <button style={styles.primaryBtn}>+ Add Persona</button>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
                            {projectPersonas.map((p) => (
                                <div
                                    key={p.id}
                                    style={{
                                        ...styles.card,
                                        cursor: "pointer",
                                    }}
                                    onClick={() => setSelectedPersona(selectedPersona?.id === p.id ? null : p)}
                                >
                                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                                        <div style={{ fontSize: 32 }}>{p.avatar}</div>
                                        <div>
                                            <div style={{ color: "#f0f0f0", fontWeight: 700, fontSize: 15 }}>{p.name}</div>
                                            <div style={{ color: "#888", fontSize: 13 }}>{p.role}</div>
                                        </div>
                                    </div>
                                    <p style={{ color: "#999", fontSize: 13, lineHeight: 1.55, margin: "0 0 14px" }}>{p.bio}</p>
                                    <div style={{ marginBottom: 12 }}>
                                        <div style={{ fontSize: 11, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>Goals</div>
                                        {p.goals.map((g, i) => (
                                            <div key={i} style={{ color: "#4ade80", fontSize: 12, padding: "2px 0" }}>✓ {g}</div>
                                        ))}
                                    </div>
                                    <div style={{ marginBottom: 12 }}>
                                        <div style={{ fontSize: 11, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>Frustrations</div>
                                        {p.frustrations.map((f, i) => (
                                            <div key={i} style={{ color: "#f87171", fontSize: 12, padding: "2px 0" }}>✗ {f}</div>
                                        ))}
                                    </div>
                                    <div>
                                        <div style={{ fontSize: 11, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>Mapped Features</div>
                                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                            {p.features.map((f) => (
                                                <span key={f} style={{ background: "#1a1625", color: "#a78bfa", padding: "2px 8px", borderRadius: 4, fontSize: 11 }}>
                                                    {f}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case "wireframes":
                return (
                    <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                            <div>
                                <h2 style={styles.moduleTitle}>Screen Flows</h2>
                                <p style={styles.moduleSubtitle}>
                                    {selectedProject.name} — Scroll left → right to see each persona's full journey (Login → Logout)
                                </p>
                            </div>
                            <button style={styles.primaryBtn}>🔄 Regenerate All Flows</button>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
                            {projectPersonas.map((p) => {
                                const flow = PERSONA_FLOWS[p.id];
                                if (!flow) return null;
                                return (
                                    <div key={p.id}>
                                        {/* Persona header */}
                                        <div style={{
                                            display: "flex", alignItems: "center", gap: 12, marginBottom: 14,
                                            position: "sticky", top: 0, background: "#0a0a14", zIndex: 10, paddingBottom: 8, paddingTop: 4,
                                        }}>
                                            <span style={{ fontSize: 28 }}>{flow.avatar}</span>
                                            <div>
                                                <div style={{ color: "#f0f0f0", fontWeight: 700, fontSize: 16 }}>{flow.persona}</div>
                                                <div style={{ color: "#888", fontSize: 13 }}>{flow.role} · {flow.screens.length} screens</div>
                                            </div>
                                            <div style={{ marginLeft: "auto", color: "#555", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
                                                <span>← Scroll to navigate →</span>
                                            </div>
                                        </div>

                                        {/* Screen flow strip labels */}
                                        <div style={{
                                            display: "flex", gap: 0, marginBottom: 8, overflowX: "auto",
                                            paddingBottom: 4, scrollbarWidth: "none",
                                        }}>
                                            {flow.screens.map((screen, idx) => (
                                                <div key={screen.id} style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                                                    <div style={{
                                                        display: "flex", flexDirection: "column", alignItems: "center", minWidth: 340, padding: "0 16px",
                                                    }}>
                                                        <div style={{
                                                            display: "flex", alignItems: "center", gap: 8,
                                                        }}>
                                                            <span style={{
                                                                background: "#6d28d9", color: "#fff", width: 22, height: 22,
                                                                borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                                                                fontSize: 11, fontWeight: 700, flexShrink: 0,
                                                            }}>
                                                                {screen.step}
                                                            </span>
                                                            <span style={{ color: "#c4b5fd", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap" }}>
                                                                {screen.label}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    {idx < flow.screens.length - 1 && (
                                                        <div style={{ color: "#333", flexShrink: 0, marginTop: 0, fontSize: 16 }}>→</div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>

                                        {/* Horizontal scroll container */}
                                        <div style={{
                                            overflowX: "auto",
                                            paddingBottom: 16,
                                            WebkitOverflowScrolling: "touch",
                                            scrollbarColor: "#2a2a4e #111122",
                                            scrollbarWidth: "thin",
                                        }}>
                                            <div style={{
                                                display: "flex",
                                                gap: 20,
                                                width: "max-content",
                                                paddingRight: 20,
                                            }}>
                                                {flow.screens.map((screen, idx) => (
                                                    <div key={screen.id} style={{ display: "flex", alignItems: "flex-start", gap: 0 }}>
                                                        <div style={{
                                                            ...styles.card,
                                                            width: 340,
                                                            flexShrink: 0,
                                                            padding: 0,
                                                            overflow: "hidden",
                                                            border: "1px solid #1e1e3a",
                                                            position: "relative",
                                                        }}>
                                                            {/* Screen title bar */}
                                                            <div style={{
                                                                background: "#16162a",
                                                                padding: "8px 14px",
                                                                display: "flex", alignItems: "center", justifyContent: "space-between",
                                                                borderBottom: "1px solid #1e1e3a",
                                                            }}>
                                                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                                    <div style={{ display: "flex", gap: 4 }}>
                                                                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444", opacity: 0.6 }} />
                                                                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#eab308", opacity: 0.6 }} />
                                                                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", opacity: 0.6 }} />
                                                                    </div>
                                                                    <span style={{ color: "#888", fontSize: 11 }}>{screen.label}</span>
                                                                </div>
                                                                <span style={{ color: "#444", fontSize: 10, fontFamily: "monospace" }}>
                                                                    {screen.step}/{flow.screens.length}
                                                                </span>
                                                            </div>
                                                            {/* ASCII wireframe */}
                                                            <pre style={{
                                                                background: "#080810",
                                                                padding: 12,
                                                                color: "#6ee7b7",
                                                                fontSize: 9.5,
                                                                lineHeight: 1.35,
                                                                fontFamily: "'Courier New', monospace",
                                                                overflow: "auto",
                                                                margin: 0,
                                                                minHeight: 300,
                                                                maxHeight: 480,
                                                            }}>
                                                                {screen.ascii}
                                                            </pre>
                                                        </div>
                                                        {/* Connector arrow between screens */}
                                                        {idx < flow.screens.length - 1 && (
                                                            <div style={{
                                                                display: "flex", alignItems: "center", justifyContent: "center",
                                                                width: 40, flexShrink: 0, alignSelf: "center",
                                                            }}>
                                                                <svg width="32" height="20" viewBox="0 0 32 20">
                                                                    <defs>
                                                                        <linearGradient id={`arrow-${p.id}-${idx}`} x1="0" y1="0" x2="1" y2="0">
                                                                            <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.3" />
                                                                            <stop offset="100%" stopColor="#6d28d9" stopOpacity="0.8" />
                                                                        </linearGradient>
                                                                    </defs>
                                                                    <line x1="0" y1="10" x2="24" y2="10" stroke={`url(#arrow-${p.id}-${idx})`} strokeWidth="2" />
                                                                    <polygon points="22,5 32,10 22,15" fill="#6d28d9" opacity="0.8" />
                                                                </svg>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );

            case "qa":
                return (
                    <div>
                        <div style={{ marginBottom: 28 }}>
                            <h2 style={styles.moduleTitle}>QA Agents</h2>
                            <p style={styles.moduleSubtitle}>
                                {selectedProject.name} — Automated persona-driven testing
                            </p>
                        </div>
                        <div
                            style={{
                                ...styles.card,
                                border: "1px dashed #333",
                                textAlign: "center",
                                padding: 48,
                            }}
                        >
                            <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.5 }}>🤖</div>
                            <h3 style={{ color: "#f0f0f0", fontSize: 18, marginBottom: 8 }}>QA Agents — Coming Soon</h3>
                            <p style={{ color: "#888", fontSize: 14, maxWidth: 500, margin: "0 auto 24px", lineHeight: 1.6 }}>
                                AI agents will simulate each persona, navigate the deployed application, and report usability issues, bugs, and friction points automatically.
                            </p>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, maxWidth: 600, margin: "0 auto" }}>
                                {projectPersonas.map((p) => (
                                    <div key={p.id} style={{ ...styles.card, padding: "16px", opacity: 0.7 }}>
                                        <div style={{ fontSize: 24, marginBottom: 6 }}>{p.avatar}</div>
                                        <div style={{ color: "#e0e0e8", fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                                        <div style={{ color: "#888", fontSize: 12 }}>{p.role}</div>
                                        <div style={{ color: "#555", fontSize: 11, marginTop: 8 }}>Agent: Not configured</div>
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 24, display: "flex", gap: 12, justifyContent: "center" }}>
                                <button style={styles.secondaryBtn}>Configure QA Agents</button>
                                <button style={{ ...styles.primaryBtn, opacity: 0.5, cursor: "not-allowed" }}>Run Full Test Suite</button>
                            </div>
                        </div>
                    </div>
                );

            case "chat":
                return (
                    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 120px)" }}>
                        <div style={{ marginBottom: 20 }}>
                            <h2 style={styles.moduleTitle}>PM Chat</h2>
                            <p style={styles.moduleSubtitle}>
                                Query requirements, meetings, decisions — powered by AI
                            </p>
                        </div>
                        <div
                            style={{
                                flex: 1,
                                ...styles.card,
                                display: "flex",
                                flexDirection: "column",
                                padding: 0,
                                overflow: "hidden",
                            }}
                        >
                            <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
                                {chatMessages.map((m, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            display: "flex",
                                            justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                                            marginBottom: 12,
                                        }}
                                    >
                                        <div
                                            style={{
                                                background: m.role === "user" ? "#2a1a4a" : m.role === "system" ? "#0f1a2a" : "#111122",
                                                color: m.role === "user" ? "#d8b4fe" : "#c8c8d0",
                                                padding: "10px 16px",
                                                borderRadius: 12,
                                                maxWidth: "75%",
                                                fontSize: 14,
                                                lineHeight: 1.6,
                                                whiteSpace: "pre-wrap",
                                            }}
                                        >
                                            {m.text}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div style={{ padding: "12px 20px", borderTop: "1px solid #1a1a2e", display: "flex", gap: 10 }}>
                                <input
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleChat()}
                                    placeholder="Ask about requirements, conflicts, meeting decisions..."
                                    style={{ ...styles.input, flex: 1, margin: 0 }}
                                />
                                <button style={styles.primaryBtn} onClick={handleChat}>
                                    Send
                                </button>
                            </div>
                        </div>
                        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                            {["What's the current project status?", "Any requirement conflicts?", "What about the mobile app?", "Tell me about access control"].map(
                                (q) => (
                                    <button
                                        key={q}
                                        onClick={() => {
                                            setChatInput(q);
                                            setTimeout(() => handleChat(), 100);
                                        }}
                                        style={{
                                            ...styles.ghostBtn,
                                            fontSize: 12,
                                            padding: "5px 12px",
                                        }}
                                    >
                                        {q}
                                    </button>
                                )
                            )}
                        </div>
                    </div>
                );

            case "export":
                return (
                    <div>
                        <div style={{ marginBottom: 28 }}>
                            <h2 style={styles.moduleTitle}>Export & Sync</h2>
                            <p style={styles.moduleSubtitle}>Generate PRDs, sync tickets, and export assets</p>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                            <div style={styles.card}>
                                <div style={{ fontSize: 28, marginBottom: 12 }}>📄</div>
                                <h3 style={{ color: "#f0f0f0", fontSize: 16, margin: "0 0 8px" }}>Export PRD</h3>
                                <p style={{ color: "#888", fontSize: 13, lineHeight: 1.5, margin: "0 0 16px" }}>
                                    Generate a complete Product Requirements Document from all enriched requirements, acceptance criteria, and persona mappings.
                                </p>
                                <button style={styles.primaryBtn}>Generate PRD (Markdown)</button>
                            </div>
                            <div style={styles.card}>
                                <div style={{ fontSize: 28, marginBottom: 12 }}>{Icons.github}</div>
                                <h3 style={{ color: "#f0f0f0", fontSize: 16, margin: "0 0 8px" }}>Sync to GitHub</h3>
                                <p style={{ color: "#888", fontSize: 13, lineHeight: 1.5, margin: "0 0 16px" }}>
                                    Push all tickets as GitHub Issues with labels, milestones, and acceptance criteria. Bi-directional sync keeps everything updated.
                                </p>
                                <button style={styles.secondaryBtn}>Connect Repository</button>
                            </div>
                            <div style={styles.card}>
                                <div style={{ fontSize: 28, marginBottom: 12 }}>📊</div>
                                <h3 style={{ color: "#f0f0f0", fontSize: 16, margin: "0 0 8px" }}>Export Wireframes</h3>
                                <p style={{ color: "#888", fontSize: 13, lineHeight: 1.5, margin: "0 0 16px" }}>
                                    Export all ASCII wireframes as images or PDF, grouped by persona with annotations.
                                </p>
                                <button style={styles.secondaryBtn}>Export as PDF</button>
                            </div>
                            <div style={styles.card}>
                                <div style={{ fontSize: 28, marginBottom: 12 }}>🔄</div>
                                <h3 style={{ color: "#f0f0f0", fontSize: 16, margin: "0 0 8px" }}>AI Agent Export</h3>
                                <p style={{ color: "#888", fontSize: 13, lineHeight: 1.5, margin: "0 0 16px" }}>
                                    Export structured ticket data optimized for AI coding agents. Includes context, acceptance criteria, and dependency graph.
                                </p>
                                <button style={styles.secondaryBtn}>Export Agent-Ready JSON</button>
                            </div>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div style={styles.container}>
            {/* ─── Sidebar ──────────────────────────────────────────────────── */}
            <nav style={styles.sidebar}>
                <div style={styles.logo}>
                    <span style={{ fontSize: 18, fontWeight: 800, color: "#f0f0f0", letterSpacing: "-0.03em" }}>
                        DevFlow
                    </span>
                    <span style={{ fontSize: 10, color: "#a78bfa", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginTop: 2 }}>
                        AI Platform
                    </span>
                </div>

                {/* Project selector */}
                <div style={{ padding: "0 12px", marginBottom: 20 }}>
                    <div style={{ fontSize: 10, color: "#555", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8, paddingLeft: 4 }}>
                        Active Project
                    </div>
                    <div
                        style={{
                            background: "#111122",
                            borderRadius: 8,
                            padding: "8px 12px",
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            cursor: "pointer",
                        }}
                        onClick={() => setActiveModule("projects")}
                    >
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: selectedProject.color }} />
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 13, color: "#e0e0e8", fontWeight: 600 }}>{selectedProject.name}</div>
                            <div style={{ fontSize: 11, color: "#666" }}>{selectedProject.client}</div>
                        </div>
                    </div>
                </div>

                <div style={{ padding: "0 8px" }}>
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveModule(item.id)}
                            style={{
                                ...styles.navItem,
                                background: activeModule === item.id ? "#1a1a3e" : "transparent",
                                color: activeModule === item.id ? "#e0e0f0" : "#777",
                            }}
                        >
                            <span style={{ opacity: activeModule === item.id ? 1 : 0.6 }}>{item.icon}</span>
                            <span>{item.label}</span>
                        </button>
                    ))}
                </div>

                <div style={{ marginTop: "auto", padding: 16, borderTop: "1px solid #1a1a2e" }}>
                    <div style={{ fontSize: 11, color: "#555", textAlign: "center" }}>
                        Powered by Multi-Provider AI
                        <br />
                        <span style={{ color: "#444" }}>Claude · GPT · Gemini</span>
                    </div>
                </div>
            </nav>

            {/* ─── Main Content ─────────────────────────────────────────────── */}
            <main style={styles.main}>{renderContent()}</main>
        </div>
    );
}

// ─── STYLES ─────────────────────────────────────────────────────────────────
const styles = {
    container: {
        display: "flex",
        height: "100vh",
        background: "#0a0a14",
        fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
        color: "#e0e0e8",
    },
    sidebar: {
        width: 230,
        background: "#0d0d1a",
        borderRight: "1px solid #1a1a2e",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
    },
    logo: {
        padding: "20px 16px 16px",
        display: "flex",
        flexDirection: "column",
        borderBottom: "1px solid #1a1a2e",
        marginBottom: 16,
    },
    navItem: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        width: "100%",
        padding: "9px 14px",
        border: "none",
        borderRadius: 8,
        fontSize: 13,
        fontWeight: 500,
        cursor: "pointer",
        transition: "all 0.15s",
        fontFamily: "inherit",
        textAlign: "left",
        marginBottom: 2,
    },
    main: {
        flex: 1,
        overflow: "auto",
        padding: "28px 36px",
    },
    moduleTitle: {
        fontSize: 22,
        fontWeight: 800,
        color: "#f0f0f0",
        margin: 0,
        letterSpacing: "-0.02em",
    },
    moduleSubtitle: {
        fontSize: 14,
        color: "#888",
        margin: "4px 0 0",
    },
    card: {
        background: "#111122",
        borderRadius: 10,
        padding: 20,
        border: "1px solid #1a1a2e",
    },
    primaryBtn: {
        background: "#6d28d9",
        color: "#fff",
        border: "none",
        borderRadius: 8,
        padding: "9px 18px",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        fontFamily: "inherit",
        display: "flex",
        alignItems: "center",
        gap: 6,
        transition: "background 0.15s",
        whiteSpace: "nowrap",
    },
    secondaryBtn: {
        background: "#1a1a3e",
        color: "#c4b5fd",
        border: "1px solid #2d2d5e",
        borderRadius: 8,
        padding: "9px 18px",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        fontFamily: "inherit",
        display: "flex",
        alignItems: "center",
        gap: 6,
        whiteSpace: "nowrap",
    },
    ghostBtn: {
        background: "transparent",
        color: "#888",
        border: "1px solid #2a2a3e",
        borderRadius: 8,
        padding: "8px 16px",
        fontSize: 13,
        cursor: "pointer",
        fontFamily: "inherit",
    },
    input: {
        background: "#0a0a14",
        border: "1px solid #2a2a3e",
        borderRadius: 8,
        padding: "10px 14px",
        color: "#e0e0e8",
        fontSize: 14,
        fontFamily: "inherit",
        outline: "none",
        width: "100%",
        boxSizing: "border-box",
    },
    statBox: {
        textAlign: "center",
    },
    statNum: {
        fontSize: 20,
        fontWeight: 800,
        color: "#e0e0e8",
    },
    statLabel: {
        fontSize: 11,
        color: "#666",
        marginTop: 2,
    },
    modalOverlay: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
    },
    modal: {
        background: "#111122",
        borderRadius: 16,
        padding: 28,
        width: 480,
        maxWidth: "90vw",
        border: "1px solid #2a2a3e",
    },
};
