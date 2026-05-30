# 🎯 AutoAppraise — Self Appraisal System

A fully featured, role-based self-appraisal portal built with **React + Vite**.  
**No backend. No database.** All data is persisted via `localStorage`.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
http://localhost:5173
```

---

## 👥 Demo Accounts

All accounts use password: `password123`

| Name               | Email                  | Role           | Level    |
|--------------------|------------------------|----------------|----------|
| Dr. Priya Sharma   | priya@soes.edu         | Academic       | Employee |
| Rajesh Kumar       | rajesh@soes.edu        | Technical      | Employee |
| Meena Joshi        | meena@soes.edu         | Administrative | Employee |
| Dr. Anita Mehta    | anita@soes.edu         | Academic       | Manager  |
| Suresh Patel       | suresh@soes.edu        | Administrative | Manager  |
| Prof. Vikram Singh | vikram@soes.edu        | Academic       | HOD/Dean |

---

## ✨ Features

### Design
- Navy blue (#1B2B6B) business theme
- Plus Jakarta Sans + DM Sans typography
- Animated hero banners, smooth transitions
- SVG score ring (donut chart)
- Fully responsive layout

### For Employees
- Submit structured self-appraisal with role-specific templates
- Live score calculation with SVG ring as you drag sliders
- Auto-save drafts every 15 seconds
- View performance feedback (strengths + improvement areas)
- Track submission status and review timeline

### For Managers (Level 1 Review)
- View all subordinate appraisals with scores
- Filter by status (Pending / Approved / Revision)
- Score breakdown, annotate, approve or request revision
- Notifications sent on submission

### For HOD / Dean (Final Approval)
- Full review access across all departments
- Institution-wide analytics with charts
- Admin panel: user management, template view, data reset

---

## 🗂 Appraisal Templates

| Template | Role | Sections |
|---|---|---|
| Academic | Faculty | Teaching (30%), Research (35%), Service (20%), Prof Dev (15%) |
| Technical | IT Staff | Performance (35%), Support (30%), Innovation (20%), Collaboration (15%) |
| Administrative | Admin | Core Duties (40%), Communication (25%), Compliance (20%), Initiative (15%) |

---

## 📊 Performance Feedback

Each submitted appraisal includes a structured feedback report:
- **Overall Assessment** — summary based on score band
- **Strengths** — top 2 sections highlighted with scores
- **Areas to Improve** — bottom 2 sections with specific actionable advice
- **Closing tip** — motivational guidance for next cycle

---

## 🔄 Workflow

```
Employee Submits → Manager Reviews → HOD Approves
                        ↓
                 Request Revision
                        ↓
                Employee Resubmits
```

---

## 🏗 Project Structure

```
src/
├── components/
│   ├── common/        # UI.jsx (Avatar, Badge, Toast, Modal…), Layout.jsx
│   ├── auth/          # LoginPage.jsx, ProfilePage.jsx
│   ├── dashboard/     # Dashboard.jsx
│   ├── appraisal/     # AppraisalForm.jsx, History.jsx
│   ├── review/        # ReviewPanel.jsx
│   ├── analytics/     # Analytics.jsx
│   └── admin/         # AdminPanel.jsx
├── context/           # AppContext.jsx (global state)
├── utils/             # storage.js, scoreCalculator.js
├── data/              # seedData.js
└── styles/            # global.css
```

---

## 💾 Data Persistence

| Key | Contents |
|---|---|
| `sas_users` | User accounts |
| `sas_current_user` | Logged-in session |
| `sas_appraisals` | All appraisal records |
| `sas_notifications` | Notifications |

---

## 🛠 Tech Stack

- **React 18** + **Vite 5**
- **CSS Custom Properties** — theming (no Tailwind/MUI)
- **Plus Jakarta Sans** + **DM Sans** — typography
- **localStorage** — persistence (no backend)

---

## 📦 Build for Production

```bash
npm run build
# Output in /dist — deploy to any static host (Vercel, Netlify, GitHub Pages)
```
