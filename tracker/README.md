# ⚙️ Machinist Mastery Tracker

A progress tracking web app built around the **Two-Year CNC Mastery Plan for a Chico State AMAR Student**. Track your skills, milestones, shop time, self-assessment rubric, portfolio, and schedule your shop sessions through Google Calendar integration.

## Features

### 🗺️ Roadmap & Progress Tracking
- Full two-year plan broken into 6 phases (Summer 2026 → Spring 2028)
- Track 39 individual skills and 20 milestones
- Visual progress bars for each phase and overall completion
- Automatically highlights your current phase based on today's date

### 📅 Google Calendar Integration
- Connect your Google Calendar to see your existing schedule
- Automatically finds free time slots in your week
- Suggests optimal shop sessions (targets 8 hours/week)
- One-click scheduling to book shop time directly to your calendar
- Smart scheduling that spreads sessions across different days

### 📊 Instructor-Trust Rubric
- Self-assessment based on the plan's 7-category rubric
- Tracks: Safety, Preparation, Machine Care, Setup Discipline, Accuracy & Inspection, Communication, Reliability
- Shows your score out of 30 (green-light threshold: 22/30)
- Visual level indicators (Poor / Acceptable / Trusted)

### 🛠️ Shop Log
- Log every shop session with date, hours, activities, and lessons learned
- Track safety incidents and maintain a safe-sessions streak
- Running total of shop hours
- Linked to your current phase

### 📁 Portfolio Tracker
- Document every part you make (mirrors the plan's portfolio workflow)
- Checklist for: Drawing, CAM Setup, Setup Sheet, Inspection Report, Photos
- Process notes for what failed and what worked
- Completeness percentage for each entry

### 📚 Prioritized Resources
- Study resources from the plan in priority order (Daily → Weekly → As Needed → Reference)
- Quick reference for what to study and when

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
cd tracker
npm install
```

### Running the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Setting Up Google Calendar (Optional)

The calendar integration lets the app read your schedule and suggest/book shop time.

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new project (or use an existing one)
3. Enable the **Google Calendar API**
4. Create OAuth 2.0 credentials:
   - Application type: Web application
   - Authorized redirect URI: `http://localhost:3000/api/calendar/callback`
5. Copy your Client ID and Client Secret
6. Create a `.env.local` file in the `tracker/` directory:

```bash
cp .env.example .env.local
```

7. Fill in your credentials:

```
GOOGLE_CLIENT_ID=your_actual_client_id
GOOGLE_CLIENT_SECRET=your_actual_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/calendar/callback
```

8. Restart the dev server and click "Connect Google Calendar" in the Calendar tab.

## Data Storage

All progress data is stored in your browser's **localStorage**. This means:
- Your data stays on your machine (private)
- It persists between sessions
- You can export/import your progress as JSON (use the buttons on the Roadmap tab)
- **Back up regularly** using the Export feature

## The Plan at a Glance

| Phase | Period | Objective |
|-------|--------|-----------|
| Summer 2026 | Jun–Aug 2026 | Build the base layer (safety, metrology, Fusion CAM basics) |
| Autumn 2026 | Sep–Dec 2026 | Turn limited machine time into high-value time |
| Spring 2027 | Jan–May 2027 | Become independently useful on 2.5D CNC jobs |
| Summer 2027 | Jun–Aug 2027 | Compress learning through focused repetition |
| Autumn 2027 | Sep–Dec 2027 | Move from operator to process thinker |
| Spring 2028 | Jan–May 2028 | Integrate everything into portfolio-grade projects |

## Tech Stack

- **Next.js 15** with App Router
- **TypeScript**
- **Tailwind CSS** for styling
- **Google Calendar API** (googleapis)
- **localStorage** for progress persistence
