# Machinist Mastery

A two-year journey to become a CNC machinist God. Chico State AMAR program.

## 📋 The Plan

See [Two-Year CNC Mastery Plan for a Chico State AMAR Student.pdf](./Two-Year%20CNC%20Mastery%20Plan%20for%20a%20Chico%20State%20AMAR%20Student.pdf) for the full mastery plan.

## ⚙️ Progress Tracker

The `tracker/` directory contains a web app to track your progress through the plan. It includes:

- **Roadmap tracking** – All 6 phases, 39 skills, 20 milestones with visual progress
- **Google Calendar integration** – Sees your schedule, finds free time, suggests and books shop sessions
- **Instructor-Trust Rubric** – Weekly self-assessment (target: 22/30 for green-light)
- **Shop Log** – Track hours, activities, lessons, safety incidents
- **Portfolio** – Document every part with the full workflow
- **Resources** – Prioritized study materials from the plan

### Quick Start

```bash
cd tracker
npm install
npm run dev
```

Then open http://localhost:3000

See [tracker/README.md](./tracker/README.md) for full setup including Supabase cloud sync, passkey auth, hidden recovery, and Google Calendar integration.