# Smart Job Portal

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Smart%20Job%20Portal-2ea44f?style=for-the-badge&logo=render)](https://smartjobportal-0v2m.onrender.com)

An AI-powered full-stack job board and Applicant Tracking System (ATS) built with the MERN stack and Google Gemini. **Smart Job Portal** eliminates the traditional hiring "black hole" by evaluating PDF resumes against job descriptions in real time—giving job seekers instant compatibility feedback and automatically ranking candidates for recruiters.

---

## Key Features

### For Job Seekers
* **Job Discovery & Detailed Role Views:** Browse open tech roles and click any listing to inspect full role descriptions, required tech stacks, compensation ranges, and company overviews.
* **AI Resume ATS Matcher:** Upload a PDF resume directly on any listing to receive an instant compatibility score (`0–100%`), a breakdown of matched vs. missing skills, and tailored improvement feedback powered by Google Gemini.
* **Application Tracking:** Monitor all submitted applications, review past ATS feedback, and track live hiring status updates (`Applied`, `Shortlisted`, `Rejected`).

### For Recruiters
* **Job Management:** Publish new roles with custom skill tags, salary ranges, locations, and company profiles.
* **Automated Candidate Ranking:** View all applicants for a specific job automatically sorted from highest to lowest AI match score.
* **Hiring Pipeline Controls:** Inspect candidate skill gaps and update applicant statuses in real time.

### Security & Architecture
* **Role-Based Access Control (RBAC):** JWT authentication enforcing distinct permissions and workflows for `seeker` and `recruiter` accounts.
* **In-Memory PDF Parsing:** Processes uploaded PDF resumes securely using `Multer` and `pdf-parse` without cluttering local disk storage.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js, Vite, Tailwind CSS v3, React Router, Axios, Lucide Icons |
| **Backend** | Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `Multer`, `pdf-parse` |
| **Database** | MongoDB Atlas, Mongoose ODM |
| **AI Engine** | Google Generative AI SDK (`@google/generative-ai` — `gemini-3.8-flash`) |
| **API Testing** | Postman |

---

## Project Structure

```text
SmartJobPortal/
├── client/                  # Vite + React frontend
│   ├── src/
│   │   ├── components/      # Navbar, ApplyModal
│   │   ├── context/         # AuthContext (JWT & role state)
│   │   ├── pages/           # Home, JobDetails, Login, Register, PostJob, RecruiterDashboard, MyApplications
│   │   ├── services/        # Axios instance with auth interceptors
│   │   ├── App.jsx          # Client-side routing
│   │   └── index.css        # Tailwind directives & light theme overrides
│   ├── tailwind.config.js   # Custom light-theme color palette
│   └── package.json
├── server/                  # Node.js + Express REST API
│   ├── config/              # MongoDB Atlas connection (db.js)
│   ├── middleware/          # JWT verification & role authorization
│   ├── models/              # Mongoose schemas (user.js, job.js, application.js)
│   ├── routes/              # Auth, Job, and Application endpoints
│   ├── server.js            # Express entry point
│   └── package.json
├── postman/                 # Postman collections & environment specs
└── .gitignore               # Excludes node_modules, build outputs, and .env secrets 
```