# Architecture

## Current increment

The system begins as a modular monolith. The React/TypeScript/Vite client calls a Django REST API. PostgreSQL is the source of truth. Redis and Celery are present for future long-running work (document processing and AI), but no user-facing workflows depend on them yet. Documents will use private object storage when the resume and verification phases are implemented.

The implemented account/profile path adds email-based veteran signup, JWT login/refresh/revocation, server-side roles, a backend-computed identity completion state, onboarding/dashboard routing, a guided Smart Profile Builder, private PDF/DOCX upload with text extraction and user confirmation, and evidence-backed skill/experience extraction. Public signup cannot set a privileged role. Extraction currently uses a versioned local NLP taxonomy and validated structured output; a hosted generative model, OCR, career translation, matching, credential verification, and recruiter functionality are not implemented yet.

```text
React/Vite ──HTTPS/REST──> Django API ──> PostgreSQL
                               │
                               └──> Redis/Celery worker (later phases)
```

## Product flow

Onboarding leads to either resume intake or the Smart Profile Builder. Both produce one unified career profile. Confirmed experience and reviewed military-to-civilian mappings feed career paths and matching. Match explanations identify evidence and skill gaps; learning and consultation support readiness. Applications connect veterans, recruiters, and administrators. Outcomes may inform reviewed content changes, not automatic consequential decisions.

## Phase sequence

1. Foundation (complete)
2. Authentication and RBAC (complete for implemented routes)
3. Veteran onboarding, completion state, and dashboard entry (implemented)
4. Smart Profile Builder (implemented)
5. Resume upload and text extraction (initial slice implemented; structured parsing/OCR remain)
6. Unified profile
7. Skill extraction (initial local NLP slice implemented; external LLM integration remains optional)
8. Military-civilian translation
9. Career suggestions
10. Job management
11. Matching
12. Explainable score
13. Skill gaps
14. Learning and training
15. Assessment
16. Career readiness
17. Resume improvement
18. Interview preparation
19. Applications
20. Recruiter portal
21. Admin verification
22. Consultation
23. Chatbot
24. Feedback loop
25. Analytics
26. Security, testing, and deployment hardening
