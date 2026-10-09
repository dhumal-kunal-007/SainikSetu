# Database foundation

PostgreSQL is the intended shared development/production database. Local Python development may use SQLite for convenience; Docker Compose configures PostgreSQL. The currently implemented schema contains:

- `accounts.User`: UUID primary key, unique email login, display name, optional phone, server-owned role, Django permission relationships, status flags, and timestamps.
- `veterans.VeteranProfile`: one-to-one with User, service and location details, responsibility/equipment experience, education/training/certifications, self-described skills, derived detail progress, backend-controlled identity completion/timestamp, and explicit unified-profile confirmation/source/timestamp. A selected resume is a nullable relation; resume is not required for profile completion.
- `veterans.ResumeDocument`: user-owned resume file reference, original filename, size, extracted text, parse state, and upload timestamp. The file is stored under private media storage and is not exposed through a public URL.
- `veterans.SkillExtraction`: one structured, validated skill/experience extraction per veteran profile, including source fingerprint, engine version, evidence-backed JSON result, and completion timestamp. A changed source profile is reported as stale rather than silently reusing old extraction data.
- Django auth/admin/session tables and SimpleJWT refresh-token blacklist tables.

All user-owned profile reads and writes use the authenticated user relation. Profile progress is derived from completed profile sections; confirmation is stored with its timestamp and reset when profile details change. Migrations are kept in each Django app’s `migrations/` folder.

Planned schema for later phases is documented in the architecture response and will be added alongside implementation: documents, verification cases, skills and evidence, reviewed mappings, career paths, jobs and match snapshots, learning, consultations, applications, notifications, and audit events.
