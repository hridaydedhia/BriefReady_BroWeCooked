# BriefReady

### A collaborative workspace connecting clients and freelancers, from project brief to final delivery.

BriefReady is a client-freelancer collaboration platform designed to simplify how projects are defined, matched, managed and delivered. It brings project requirements, freelancer discovery and project communication into a unified workspace.

Built by **Team BroWeCooked** for CodeAstra India 2026.

---

## Overview

Finding the right freelancer is only one part of completing a successful project. Unclear requirements, fragmented communication and inefficient feedback cycles can make collaboration difficult.

BriefReady aims to address these challenges by providing a structured workflow where clients can define their requirements, discover relevant freelancers and manage project execution in one place.

## Key Features

- **Role-Based Experiences:** Dedicated interfaces and workflows for clients and freelancers.
- **Project Brief Analysis:** Processes natural-language project descriptions to identify requirements, relevant skills, deliverables and clarification questions. The current implementation uses rule-based processing and heuristics.
- **Freelancer Discovery:** Project-specific freelancer shortlisting based on relevant skills and requirements.
- **Project Workspace:** Organises project information, milestones and ongoing activities.
- **Visual Feedback:** PDF previews and visual annotations help clients communicate feedback on deliverables.
- **Messaging:** Project-related communication between clients and freelancers.
- **User Authentication:** Account registration, login and role-based access.
- **File Management:** Upload and manage project-related files.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript |
| Styling | Tailwind CSS, Radix UI |
| Animations | Framer Motion |
| Backend Logic | Next.js API Routes |
| Database | PostgreSQL |
| Backend Platform | Supabase |
| Authentication | Supabase Auth |
| Storage | Supabase Storage |

## Architecture

BriefReady follows a hybrid full-stack architecture.

- **Client Application:** Provides the client-facing interface and project management experience.
- **Freelancer Application:** Provides a separate interface for freelancers to manage their profiles and project activities.
- **Server-Side API Routes:** Handle operations such as profile management, authentication checks, validation and file uploads.
- **Supabase:** Provides authentication, database access and file storage.
- **PostgreSQL:** Stores structured application data, including user profiles, projects, milestones and workspace information.

The application uses Next.js for both frontend rendering and server-side API functionality, rather than maintaining a separate standalone backend service.

## Repository Structure

```text
BriefReady_BroWeCooked/
│
├── frontend/
│   ├── client/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   └── api/
│   │   │   ├── components/
│   │   │   ├── lib/
│   │   │   └── services/
│   │   ├── package.json
│   │   └── .env.example
│   │
│   └── developer/
│       ├── src/
│       └── package.json
│
├── backend/
│   └── .gitkeep
│
├── ai-engine/
│   └── .gitkeep
│
├── supabase/
│   ├── mvp_schema.sql
│   └── migrations/
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- A Supabase project
- Git

### 1. Clone the repository

```bash
git clone https://github.com/hridaydedhia/BriefReady_BroWeCooked.git

cd BriefReady_BroWeCooked
```

### 2. Set up the Client Application

```bash
cd frontend/client

npm install
```

Create a `.env.local` file using `.env.example` as a reference.

Configure the following environment variables:

```env
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

SUPABASE_SERVICE_ROLE_KEY=your_server_only_service_role_key
```

Keep the service role key private. Never expose it in browser-side code or commit real credentials to GitHub.

### 3. Configure Supabase

- Create a Supabase project.
- Configure the required environment variables.
- Apply the database schema and required migrations from the `supabase/` directory.
- Configure the required authentication and storage settings.

### 4. Start the Client Application

```bash
npm run dev
```

The client application runs at:

```text
http://localhost:3000
```

### 5. Set up the Freelancer Application

Open a second terminal:

```bash
cd frontend/developer

npm install
npm run dev
```

The freelancer application runs at:

```text
http://localhost:3001
```

## Development Notes

- The client and freelancer interfaces are maintained as separate Next.js applications.
- Server-side operations are implemented through Next.js API routes.
- Supabase handles authentication and persistent data storage.
- The current brief-analysis implementation is a prototype using rule-based logic. A production LLM integration is not represented as a completed feature.
- The dedicated `backend/` and `ai-engine/` directories are currently placeholders.

## Future Scope

- Integrate a production-ready LLM for more advanced project brief interpretation.
- Improve freelancer matching and ranking using richer project and skill information.
- Strengthen API reliability, error handling and performance.
- Expand project collaboration and feedback workflows.
- Improve automated testing and application security.

---

**Built with the goal of making client-freelancer collaboration more structured, transparent and efficient.**
