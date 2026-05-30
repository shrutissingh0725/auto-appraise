export const SEED_USERS = [
  { id: "u1", name: "Ms. Jyoti",            email: "jyoti@soes.edu",    password: "password123", role: "Academic",       level: "Employee", dept: "Science", managerId: "u4" },
  { id: "u2", name: "Dr. Satya Prakash",    email: "satya@soes.edu",    password: "password123", role: "Technical",      level: "Employee", dept: "IT",      managerId: "u5" },
  { id: "u3", name: "Ms. Manka Sharma",     email: "manka@soes.edu",    password: "password123", role: "Administrative", level: "Employee", dept: "Admin",   managerId: "u5" },
  { id: "u4", name: "Dr. Akhilesh Latoria", email: "akhilesh@soes.edu", password: "password123", role: "Academic",       level: "Manager",  dept: "Science", managerId: "u6" },
  { id: "u5", name: "Dr. Rajat Sharma",      email: "rajat@soes.edu",    password: "password123", role: "Administrative", level: "Manager",  dept: "Admin",   managerId: "u6" },
  { id: "u6", name: "Dr. Yogesh Kumar",     email: "yogesh@soes.edu",   password: "password123", role: "Academic",       level: "HOD",      dept: "All",     managerId: null },
];

export const TEMPLATES = {
  Academic: [
    { id: "teaching",  label: "Teaching & Learning",      weight: 30, metrics: ["Courses taught","Student satisfaction","Innovative pedagogy","Extra sessions"] },
    { id: "research",  label: "Research & Publications",  weight: 35, metrics: ["Papers published","Citations received","Projects undertaken","Conference presentations"] },
    { id: "service",   label: "Institutional Service",   weight: 20, metrics: ["Committees served","Events organized","Mentoring done","Admin support"] },
    { id: "profdev",   label: "Professional Development", weight: 15, metrics: ["Workshops attended","Certifications earned","Skills acquired","Collaborations"] },
  ],
  Technical: [
    { id: "performance", label: "Job Performance",  weight: 35, metrics: ["Tasks completed on time","System uptime","Tickets resolved","Documentation quality"] },
    { id: "support",     label: "User Support",     weight: 30, metrics: ["Tickets handled","User satisfaction","Response time","Resolution rate"] },
    { id: "innovation",  label: "Innovation",       weight: 20, metrics: ["Tools introduced","Process improvements","Cost savings","New skills"] },
    { id: "collab",      label: "Collaboration",    weight: 15, metrics: ["Cross-team projects","Knowledge sharing","Training conducted","Feedback given"] },
  ],
  Administrative: [
    { id: "coreduties", label: "Core Duties",    weight: 40, metrics: ["Tasks completed","Accuracy rate","Deadlines met","Workflow efficiency"] },
    { id: "comm",       label: "Communication",  weight: 25, metrics: ["Correspondence handled","Stakeholder interactions","Reports submitted","Meetings"] },
    { id: "compliance", label: "Compliance",     weight: 20, metrics: ["Policy adherence","Audit readiness","Records accuracy","Regulatory compliance"] },
    { id: "initiative", label: "Initiative",     weight: 15, metrics: ["Self-driven projects","Process improvements","Training attended","Leadership shown"] },
  ],
};

export const APPRAISAL_CYCLE = {
  year: "2024-25",
  submission: { start: "Dec 1, 2024", end: "Dec 31, 2024" },
  managerReview: { start: "Jan 1, 2025", end: "Jan 15, 2025" },
  hodApproval: { start: "Jan 16, 2025", end: "Jan 31, 2025" },
};
