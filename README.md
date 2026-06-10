# Sanitas Care NGO Medical Portal

🛠️ Tech Stack:-
Frontend: React 18, Vite, TypeScript, Tailwind CSS, Lucide icons, Motion (for page animations, transitions, and dynamic micro-interactions).
Backend: Express (Node.js) custom application server binding securely on port 3000.
Database & Persistence: Lightweight Node filesystem JSON state store (db.json) ensuring robust offline-safe session tracking of real-time EHRs, appointment structures, NGO donation submissions, user identities, and audit trail logs.
Build Systems: Bundled with Esbuild (CJS output compilation pipeline) and tested under Strict TypeScript typechecks.

🧠 AI Core Concept (The AI Idea):-
Sanitas Care features an integrated AI Clinical Support Agent powered by Google Gemini. The agent operates securely on the server-side to hide administrative tokens of the NGO, providing crucial services to both staff and patients:
Interactive Patient Copilot: Demystifies complex EHR metadata, translates difficult prescription medical jargon (e.g., explaining why a patient was prescribed Ramipril or Simvastatin), and provides supportive lifestyle recommendations.
Clinical Summarization: Accelerates volunteer clinician tasks by transforming loose notes into structured medical intakes.
Emergency Support Routing: Identifies severe medical queries through intelligent parsing and visually guides patients to dial physical emergency services when dangerous symptoms are detected.

🌍 NGO Use-Case & Social Impact:-
Underprivileged communities and rural clinics often suffer from high operational burdens, fragmented healthcare logs, and a severe shortage of permanent staff. Sanitas Care solves this by providing a unified, low-overhead hub that bridges multiple clinical functions:
Autonomous Patient Enrollments & Identity: Individuals can register themselves into the patient portal securely, review their personal diagnoses, consult the AI triage assistant, and see prescription histories.
Volunteer Operations Coordination: Dedicated views for Super Administrators, attending volunteer doctors (MD Clinicians), and Volunteer Coordinators to coordinate patient triage queues.
NGO Donation & Resource Inflow: Public-facing submission pipelines allow global philanthropists and external volunteers to submit resource aid, medicine boxes, and help schedules, which are routed to the central administrator ledger.
Compliance & Auditing: Continuous cryptographic-masking of patient details and a public audit logger guarantee compliance and prevent system leaks across volunteer hand-offs.
