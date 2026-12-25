import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarCheck2,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GitBranch,
  Lock,
  MapPin,
  Plus,
  Printer,
  Trash2,
  Unlock,
  Upload,
  Users,
} from 'lucide-react';
import { checkMongoHealth, fetchAcademicFromMongo, saveAcademicToMongo } from '../utils/mongoClient';

interface TeamMemberRecord {
  id: string;
  name: string;
  rollNo: string;
  role: string;
  sem6Contribution: string;
  sem7Contribution: string;
}

interface ProposalField {
  key: string;
  label: string;
  value: string;
}

interface MilestoneItem {
  id: string;
  semester: 'sem6' | 'sem7';
  phase: string;
  title: string;
  done: boolean;
}

interface GuideMeetingLog {
  id: string;
  date: string;
  topic: string;
  actionItems: string;
  coordinates: string;
  photoName?: string;
  photoDataUrl?: string;
}

interface AcademicState {
  projectTitle: string;
  titleLocked: boolean;
  teamLocked: boolean;
  approvalStatus: 'pending' | 'approved';
  guideName: string;
  githubUrl: string;
  members: TeamMemberRecord[];
  proposal: ProposalField[];
  futureWork: ProposalField[];
  references: string;
  milestones: MilestoneItem[];
  meetings: GuideMeetingLog[];
}

const STORAGE_KEY = 'apex_pitch_academic_hub_v1';
const GUIDELINES_PDF_PATH = './assets/aistudio/colege_guide_38348532.pdf';

const DEFAULT_STATE: AcademicState = {
  projectTitle: 'Apex Pitch Group: AI & IoT-Enabled Multi-Sport Performance, Safety & Accreditation Platform',
  titleLocked: false,
  teamLocked: false,
  approvalStatus: 'pending',
  guideName: 'To be allocated after Presentation 1',
  githubUrl: 'https://github.com/your-username/apex-pitch-group',
  members: [
    {
      id: 'mem-1',
      name: 'Divyan Jain',
      rollNo: 'CSE-2026-001',
      role: 'Team Lead & Full-Stack Architecture',
      sem6Contribution: 'Core web platform, PWA offline mode, sport-switching engine, and GitHub CI workflow.',
      sem7Contribution: 'Node.js/Express API deployment, MongoDB Atlas persistence, and end-to-end evaluation testing.',
    },
    {
      id: 'mem-2',
      name: 'Soham',
      rollNo: 'CSE-2026-002',
      role: 'AI / ML Modeling & Analytics',
      sem6Contribution: 'ACWR workload model, logistic injury-risk scoring, and Elo match forecaster.',
      sem7Contribution: 'Dataset validation, model calibration, and computer-vision highlight experiments.',
    },
    {
      id: 'mem-3',
      name: 'Kalpesh',
      rollNo: 'CSE-2026-003',
      role: 'IoT Firmware & Sensor Integration',
      sem6Contribution: 'ESP32 telemetry schema, JSON ingestion pipeline, and safety threshold logic.',
      sem7Contribution: 'Physical ESP32 heart-rate/weather sensor bench prototype and RFID gate reader.',
    },
    {
      id: 'mem-4',
      name: 'Vedika',
      rollNo: 'CSE-2026-004',
      role: 'Security, QA & Documentation',
      sem6Contribution: 'RBAC workflows, Digital ID pass UI, Presentation 1–3 docs, and user testing.',
      sem7Contribution: 'Security audit, load testing, IEEE report formatting, and final viva demo.',
    },
  ],
  proposal: [
    {
      key: 'title',
      label: 'Proposed Project Title',
      value: 'Apex Pitch Group: AI & IoT-Enabled Multi-Sport Performance, Safety & Accreditation Platform',
    },
    {
      key: 'problem',
      label: 'Problem Statement',
      value: 'Grassroots, school, and semi-pro sports organizations rely on disconnected spreadsheets, paper attendance passes, and manual match scoring. They lack early injury-risk detection, real-time lightning/heat safety automation, and verified digital athlete accreditation.',
    },
    {
      key: 'intro',
      label: 'Introduction and Background',
      value: 'Multi-sport academies operate across varying compliance rules (youth COPPA privacy, school academic eligibility, and pro biometric loads). Modern edge IoT sensors and lightweight ML models make unified performance and safety monitoring affordable beyond elite clubs.',
    },
    {
      key: 'objectives',
      label: 'Project Objectives',
      value: '1) Deliver a multi-sport live operations platform with offline-ready PWA support. 2) Implement explainable ACWR + logistic regression injury-risk forecasting. 3) Ingest wearable and field weather IoT telemetry with automated safety pause alerts. 4) Provide verifiable Digital ID passes and transparent financial ledgers.',
    },
    {
      key: 'solution',
      label: 'Proposed Solution',
      value: 'An integrated platform combining a polymorphic multi-sport web app, an explainable AI/ML Lab (ACWR, logistic regression, Elo match forecasting), an IoT Telemetry Hub (ESP32 wearable + weather + RFID validation), and role-aware operations.',
    },
    {
      key: 'novelty',
      label: 'Novelty and Uniqueness',
      value: 'Unlike generic league CRUD apps, Apex Pitch Group combines dynamic sport-switching schemas, explainable per-feature injury-risk logits, z-score sensor anomaly alerts, automated lightning safety rules, and offline-first PWA scoring in one cohesive architecture.',
    },
    {
      key: 'tech',
      label: 'Technologies and Tools',
      value: 'React 19, TypeScript, Vite, Tailwind CSS, Progressive Web App (Service Worker), Node.js, Express, MongoDB & Mongoose (Atlas for Sem 7), Python/scikit-learn (offline model training), ESP32 C++/Arduino firmware, MQTT/HTTP JSON ingestion, Git & GitHub.',
    },
    {
      key: 'hardware',
      label: 'Hardware and Software Requirements',
      value: 'Software: Node.js 18+, VS Code, Git, modern browser. Hardware (Sem 7 prototype): ESP32 dev board, MAX30102/optical HR sensor, DHT22 temperature/humidity sensor, RC522 RFID reader module, jumper wires, USB power bank.',
    },
    {
      key: 'outcomes',
      label: 'Expected Outcomes',
      value: 'Working cross-platform prototype supporting 6 sports, interactive workload & injury-risk forecasting, verified IoT telemetry ingestion with safety pause triggers, and measurable test benchmarks comparing model predictions against synthetic/bench datasets.',
    },
    {
      key: 'plan',
      label: 'Implementation Plan (Sem 6 & Sem 7)',
      value: 'Semester 6: Core architecture, multi-sport UI, PWA offline mode, algorithmic ML Lab, simulated IoT hub, and Presentation 1–3 reviews. Semester 7: Live Node.js/Express + MongoDB Atlas persistence, physical ESP32 sensor integration, real dataset model validation, and final deployment.',
    },
  ],
  futureWork: [
    {
      key: 'sem6Work',
      label: 'Work Completed During Semester 6',
      value: 'Built the multi-sport Apex Pitch Group PWA, explainable ACWR + logistic regression injury-risk lab, Elo match outcome forecaster, simulated ESP32 telemetry stream with z-score anomaly detector, RFID validator, and Presentation 1–3 review hub.',
    },
    {
      key: 'modulesDone',
      label: 'Modules Successfully Implemented',
      value: 'Command Center, Live Match Tracker, Rosters & Metrics, Tournaments & Brackets, Financials & Stripe/UPI simulator, News & Alerts, AI/ML Performance Lab, IoT & Smart Pitch Hub, and College Project Review Hub.',
    },
    {
      key: 'limitations',
      label: 'Pending Work & Current Limitations',
      value: 'Data currently persists in browser localStorage rather than a hosted multi-user database; sensor feeds and payment settlements are simulated; ML logistic weights are heuristic rather than trained on labeled clinical workload datasets.',
    },
    {
      key: 'newFeatures',
      label: 'Proposed Additional Features (Semester 7)',
      value: 'Full-stack Node.js, Express, and MongoDB (Mongoose / Atlas) backend with real Auth/RBAC, physical ESP32 sensor bench prototype over MQTT/HTTPS, automated tournament bracket optimization, and computer-vision highlight/pose tracking prototype.',
    },
    {
      key: 'techImprovements',
      label: 'Technical Improvements & Enhancements',
      value: 'Fit and cross-validate injury-risk weights in Python/scikit-learn (reporting ROC-AUC, precision, recall), store IoT telemetry in MongoDB time-series collections, add WebSocket live score synchronization, and harden API validation & security rules.',
    },
    {
      key: 'sem7Outcomes',
      label: 'Expected Outcomes for Semester 7',
      value: 'Production-deployed multi-user web/PWA system backed by MongoDB Atlas streaming real hardware sensor data, statistically benchmarked ML predictions exported via CSV, and final IEEE-format project report for viva evaluation.',
    },
    {
      key: 'timeline',
      label: 'Tentative Timeline for Completion',
      value: 'Weeks 1–4: Express API, MongoDB schemas (Mongoose) & Auth. Weeks 5–8: ESP32 hardware wiring (MAX30102, DHT22, RC522, AS3935) & live MQTT bridge. Weeks 9–12: Dataset ML training & cross-validation. Weeks 13–16: Load/security testing, report & final viva.',
    },
  ],
  references: [
    '1. Gabbett, T. J. (2016). The training—injury prevention paradox: should athletes be training smarter and harder? British Journal of Sports Medicine (ACWR 0.80–1.25 threshold concept).',
    '2. Elo, A. E. (1978). The Rating of Chessplayers, Past and Present (Logistic win-probability formula).',
    '3. React 19, Vite 6, TypeScript, Tailwind CSS v4, and Lucide React open-source libraries.',
    '4. Espressif ESP32 Technical Reference Manual, MAX30102, DHT22, RC522, and AS3935 sensor datasheets.',
  ].join('\n'),
  milestones: [
    { id: 'm1', semester: 'sem6', phase: 'Presentation 1', title: 'Finalize max-4 team and lock approved project title', done: false },
    { id: 'm2', semester: 'sem6', phase: 'Presentation 1', title: 'Present problem statement, novelty, objectives, and Sem 6–7 plan', done: false },
    { id: 'm3', semester: 'sem6', phase: 'Presentation 2', title: 'Complete core multi-sport app, PWA offline shell, and VS Code build flow', done: true },
    { id: 'm4', semester: 'sem6', phase: 'Presentation 2', title: 'Demonstrate AI/ML ACWR injury-risk simulator & Elo forecaster', done: true },
    { id: 'm5', semester: 'sem6', phase: 'Presentation 3', title: 'Demonstrate IoT JSON ingestion, z-score anomaly alerts & RFID validator', done: true },
    { id: 'm6', semester: 'sem6', phase: 'Presentation 3', title: 'Submit Future Work Plan document for Semester 7 continuation', done: false },
    { id: 'm7', semester: 'sem7', phase: 'Presentation 1', title: 'Connect MongoDB Atlas (Mongoose), Express API endpoints, and real Auth/RBAC', done: false },
    { id: 'm8', semester: 'sem7', phase: 'Presentation 2', title: 'Wire physical ESP32 HR/weather/RFID bench prototype to ingestion API', done: false },
    { id: 'm9', semester: 'sem7', phase: 'Presentation 2', title: 'Validate ML injury model on labeled sports workload dataset', done: false },
    { id: 'm10', semester: 'sem7', phase: 'Presentation 3', title: 'Complete final performance testing, IEEE report, and viva demonstration', done: false },
  ],
  meetings: [],
};

const RUBRIC_ITEMS = [
  { id: 1, criterion: 'Innovation and uniqueness', mappedTo: 'Multi-sport engine + explainable ACWR ML + IoT safety automation' },
  { id: 2, criterion: 'Relevance and clarity of problem statement', mappedTo: 'Presentation 1 proposal tab (youth/school/pro safety & load gaps)' },
  { id: 3, criterion: 'Technical knowledge and implementation', mappedTo: 'TypeScript modules, sigmoid/logit math, z-score detector, ESP32 JSON spec' },
  { id: 4, criterion: 'Project planning and execution', mappedTo: 'Sem 6 & Sem 7 milestone checklist and Future Work plan' },
  { id: 5, criterion: 'Individual contribution of team members', mappedTo: 'Editable team-of-4 table detailing Sem 6 and Sem 7 duties' },
  { id: 6, criterion: 'Teamwork and coordination', mappedTo: 'GitHub repo tracking + geotagged guide meeting logs' },
  { id: 7, criterion: 'Progress demonstrated during reviews', mappedTo: 'Working interactive prototype across all core tabs' },
  { id: 8, criterion: 'Working model / prototype demonstration', mappedTo: 'Live What-If ML sliders, IoT stream & anomaly injection tests' },
  { id: 9, criterion: 'Presentation skills and technical understanding', mappedTo: 'Exportable Presentation 1–3 structured summary copy button' },
];

const PLACEHOLDER_MEMBER_NAMES: Record<string, string> = {
  'Team Member 2': 'Soham',
  'Team Member 3': 'Kalpesh',
  'Team Member 4': 'Vedika',
};

function loadSavedState(): AcademicState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AcademicState>;
    const savedMembers =
      Array.isArray(parsed.members) && parsed.members.length > 0
        ? parsed.members.slice(0, 4).map((m) => ({
            ...m,
            name: PLACEHOLDER_MEMBER_NAMES[m.name] ?? m.name,
          }))
        : DEFAULT_STATE.members;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      teamLocked: typeof parsed.teamLocked === 'boolean' ? parsed.teamLocked : false,
      approvalStatus: parsed.approvalStatus === 'approved' ? 'approved' : 'pending',
      members: savedMembers,
      proposal: Array.isArray(parsed.proposal) && parsed.proposal.length > 0 ? parsed.proposal : DEFAULT_STATE.proposal,
      futureWork: Array.isArray(parsed.futureWork) && parsed.futureWork.length > 0 ? parsed.futureWork : DEFAULT_STATE.futureWork,
      references: typeof parsed.references === 'string' ? parsed.references : DEFAULT_STATE.references,
      milestones: Array.isArray(parsed.milestones) && parsed.milestones.length > 0 ? parsed.milestones : DEFAULT_STATE.milestones,
      meetings: Array.isArray(parsed.meetings) ? parsed.meetings : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export const AcademicHub: React.FC = () => {
  const [state, setState] = useState<AcademicState>(() => loadSavedState());
  const [section, setSection] = useState<'proposal' | 'future' | 'team' | 'roadmap' | 'meetings' | 'rubric'>('proposal');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);

  // New meeting form state
  const [meetingDate, setMeetingDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [meetingTopic, setMeetingTopic] = useState<string>('');
  const [meetingActions, setMeetingActions] = useState<string>('');
  const [meetingCoords, setMeetingCoords] = useState<string>('');
  const [meetingPhotoName, setMeetingPhotoName] = useState<string>('');
  const [meetingPhotoUrl, setMeetingPhotoUrl] = useState<string>('');
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [storageLabel, setStorageLabel] = useState<'local' | 'mongodb'>('local');
  const [storageHint, setStorageHint] = useState<string>('');
  const hydratedRef = useRef(false);

  // Hydrate from MongoDB when backend MONGODB_URI is configured
  useEffect(() => {
    let active = true;
    checkMongoHealth().then((health) => {
      if (!active) return;
      if (health.reason === 'auth_failed') {
        setStorageHint('MongoDB login failed — check your Database User username & password in MONGODB_URI.');
      } else if (health.reason === 'placeholder') {
        setStorageHint('Replace <password> in MONGODB_URI with your real Database User password.');
      }
      if (!health.connected) {
        hydratedRef.current = true;
        return;
      }
      fetchAcademicFromMongo<Partial<AcademicState>>().then((remote) => {
        if (!active) return;
        if (remote && Array.isArray(remote.members) && remote.members.length > 0) {
          setState((prev) => ({
            ...prev,
            projectTitle: typeof remote.projectTitle === 'string' ? remote.projectTitle : prev.projectTitle,
            titleLocked: typeof remote.titleLocked === 'boolean' ? remote.titleLocked : prev.titleLocked,
            teamLocked: typeof remote.teamLocked === 'boolean' ? remote.teamLocked : prev.teamLocked,
            approvalStatus: remote.approvalStatus === 'approved' ? 'approved' : 'pending',
            guideName: typeof remote.guideName === 'string' ? remote.guideName : prev.guideName,
            githubUrl: typeof remote.githubUrl === 'string' ? remote.githubUrl : prev.githubUrl,
            members: remote.members!.slice(0, 4),
            proposal: Array.isArray(remote.proposal) && remote.proposal.length > 0 ? remote.proposal : prev.proposal,
            futureWork: Array.isArray(remote.futureWork) && remote.futureWork.length > 0 ? remote.futureWork : prev.futureWork,
            references: typeof remote.references === 'string' ? remote.references : prev.references,
            milestones: Array.isArray(remote.milestones) && remote.milestones.length > 0 ? remote.milestones : prev.milestones,
            meetings: Array.isArray(remote.meetings) ? remote.meetings : prev.meetings,
          }));
        }
        setStorageLabel('mongodb');
        setStorageHint('');
        hydratedRef.current = true;
      });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors if very large photo data URL is attached
    }
    if (!hydratedRef.current) return;
    const timer = window.setTimeout(() => {
      saveAcademicToMongo(state).then((result) => {
        if (result.ok && result.mode === 'mongodb') {
          setStorageLabel('mongodb');
          setStorageHint('');
        } else if (!result.ok) {
          setStorageHint(result.error || 'Could not sync to MongoDB.');
        }
      });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [state]);

  const completedCount = state.milestones.filter((m) => m.done).length;
  const totalMilestones = state.milestones.length;

  const updateProposalField = (key: string, value: string) => {
    setState((prev) => ({
      ...prev,
      projectTitle: key === 'title' && !prev.titleLocked ? value : prev.projectTitle,
      proposal: prev.proposal.map((f) => (f.key === key ? { ...f, value } : f)),
    }));
  };

  const updateFutureWorkField = (key: string, value: string) => {
    setState((prev) => ({
      ...prev,
      futureWork: prev.futureWork.map((f) => (f.key === key ? { ...f, value } : f)),
    }));
  };

  const updateMember = (id: string, patch: Partial<TeamMemberRecord>) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const addMember = () => {
    if (state.teamLocked || state.members.length >= 4) return;
    setState((prev) => ({
      ...prev,
      members: [
        ...prev.members,
        {
          id: `mem-${Date.now()}`,
          name: `Member ${prev.members.length + 1}`,
          rollNo: '',
          role: 'Contributor',
          sem6Contribution: '',
          sem7Contribution: '',
        },
      ],
    }));
  };

  const removeMember = (id: string) => {
    if (state.teamLocked || state.members.length <= 1) return;
    setState((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== id),
    }));
  };

  const toggleMilestone = (id: string) => {
    setState((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) => (m.id === id ? { ...m, done: !m.done } : m)),
    }));
  };

  const captureLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation unavailable in this browser. Enter coordinates manually.');
      return;
    }
    setGeoStatus('Reading GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
        setMeetingCoords(coords);
        setGeoStatus('GPS coordinates captured.');
      },
      () => {
        setGeoStatus('Location permission denied. Enter latitude, longitude manually.');
      }
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMeetingPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMeetingPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const addMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingTopic.trim()) return;
    const entry: GuideMeetingLog = {
      id: `mtg-${Date.now()}`,
      date: meetingDate,
      topic: meetingTopic.trim(),
      actionItems: meetingActions.trim() || 'Follow up on next sprint milestones.',
      coordinates: meetingCoords.trim() || 'Pending GPS capture',
      photoName: meetingPhotoName || undefined,
      photoDataUrl: meetingPhotoUrl || undefined,
    };
    const nextState: AcademicState = {
      ...state,
      meetings: [entry, ...state.meetings],
    };
    setState(nextState);
    const result = await saveAcademicToMongo(nextState);
    if (result.ok && result.mode === 'mongodb') {
      setStorageLabel('mongodb');
      setBackupNotice('Meeting log saved to MongoDB Atlas.');
    } else if (!result.ok) {
      setBackupNotice(result.error || 'Saved locally (MongoDB sync failed).');
    } else {
      setBackupNotice('Meeting log saved locally.');
    }
    setTimeout(() => setBackupNotice(null), 2500);
    setMeetingTopic('');
    setMeetingActions('');
    setMeetingCoords('');
    setMeetingPhotoName('');
    setMeetingPhotoUrl('');
    setGeoStatus(null);
  };

  const deleteMeeting = (id: string) => {
    const nextState: AcademicState = {
      ...state,
      meetings: state.meetings.filter((m) => m.id !== id),
    };
    setState(nextState);
    void saveAcademicToMongo(nextState);
  };

  const copyPresentationOutline = () => {
    const lines = [
      'ONE-YEAR PROJECT PROPOSAL & FUTURE WORK PLAN (SEM 6 & SEM 7, 2026–2027)',
      `Department Approval Status (Sec 4.8): ${state.approvalStatus === 'approved' ? 'Approved' : 'Pending Presentation 1'}`,
      `Title Locked (Sec 1.4): ${state.titleLocked ? 'Yes' : 'No'} | Team Locked (Sec 1.3): ${state.teamLocked ? 'Yes' : 'No'}`,
      `Faculty Guide (Sec 5.1): ${state.guideName}`,
      `GitHub Repository (Sec 9.3): ${state.githubUrl}`,
      '',
      '=== PRESENTATION 1: PROJECT APPROVAL ===',
      ...state.proposal.map((f, idx) => `${idx + 1}. ${f.label}\n${f.value}\n`),
      '=== TEAM MEMBERS (MAX 4) ===',
      ...state.members.map(
        (m, idx) => `${idx + 1}. ${m.name} (${m.rollNo || 'Roll No TBD'}) — ${m.role}\n   Sem 6: ${m.sem6Contribution}\n   Sem 7: ${m.sem7Contribution}`
      ),
      '',
      '=== SECTION 7: FUTURE WORK PLAN FOR SEMESTER 7 ===',
      ...state.futureWork.map((f, idx) => `${idx + 1}. ${f.label}\n${f.value}\n`),
      '=== SECTION 9.5: REFERENCES & ACKNOWLEDGEMENTS ===',
      state.references,
    ];
    navigator.clipboard?.writeText(lines.join('\n'));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const exportBackupJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'apex-pitch-academic-hub-backup.json';
    link.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Backup exported to JSON.');
    setTimeout(() => setBackupNotice(null), 2500);
  };

  const importBackupJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as Partial<AcademicState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          members: Array.isArray(parsed.members) && parsed.members.length > 0 ? parsed.members.slice(0, 4) : prev.members,
          proposal: Array.isArray(parsed.proposal) && parsed.proposal.length > 0 ? parsed.proposal : prev.proposal,
          futureWork: Array.isArray(parsed.futureWork) && parsed.futureWork.length > 0 ? parsed.futureWork : prev.futureWork,
          references: typeof parsed.references === 'string' ? parsed.references : prev.references,
          milestones: Array.isArray(parsed.milestones) && parsed.milestones.length > 0 ? parsed.milestones : prev.milestones,
          meetings: Array.isArray(parsed.meetings) ? parsed.meetings : prev.meetings,
        }));
        setBackupNotice('Backup restored successfully.');
      } catch {
        setBackupNotice('Invalid JSON backup file.');
      }
      setTimeout(() => setBackupNotice(null), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#2C2D28] pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#A8A79F]">
            <span>Academic Year 2026–2027</span>
            <span aria-hidden="true">·</span>
            <span>Semester 6 &amp; Semester 7</span>
            <span aria-hidden="true">·</span>
            <span>CSE Department</span>
          </div>
          <h2 className="text-2xl font-bold text-[#F2F1EC] tracking-tight">
            College Project Guidelines &amp; Review Hub
          </h2>
          <p className="text-sm text-[#A8A79F] max-w-3xl">
            Tracks every requirement from the One-Year Project Guidelines (Coordinator: Pravesh Kumar Dwivedi · HOD: Dr. Sumitra Menaria).{' '}
            {storageLabel === 'mongodb'
              ? 'Synced directly to MongoDB.'
              : storageHint || 'Saved locally in your browser (add MONGODB_URI in .env to sync to MongoDB).'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
          <button
            type="button"
            onClick={copyPresentationOutline}
            className="px-4 py-2 bg-[#2F855A] hover:bg-[#276E4B] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSummary ? 'Copied full outline' : 'Copy full report outline'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-[#F2F1EC] rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5 text-[#6EE7B7]" />
            <span>Print / PDF</span>
          </button>
          <button
            type="button"
            onClick={exportBackupJson}
            className="px-3.5 py-2 bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-[#F2F1EC] rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-[#93C5FD]" />
            <span>Export JSON</span>
          </button>
          <label className="px-3.5 py-2 bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-[#F2F1EC] rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0">
            <Upload className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span>Import JSON</span>
            <input type="file" accept="application/json" onChange={importBackupJson} className="hidden" />
          </label>
          <a
            href={GUIDELINES_PDF_PATH}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-[#F2F1EC] rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <FileText className="w-3.5 h-3.5 text-[#6EE7B7]" />
            <span>Open Guidelines PDF</span>
          </a>
        </div>
      </div>
      {backupNotice && (
        <div className="bg-[#171815] border border-[#2F855A]/50 rounded-lg px-4 py-2 text-xs text-[#6EE7B7]">
          {backupNotice}
        </div>
      )}

      {/* Quick Metadata Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#A8A79F]">
            <span>Approved title status</span>
            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, titleLocked: !prev.titleLocked }))}
              className="flex items-center gap-1 text-[#6EE7B7] hover:text-[#6EE7B7] cursor-pointer"
            >
              {state.titleLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              <span>{state.titleLocked ? 'Locked' : 'Lock title'}</span>
            </button>
          </div>
          <input
            type="text"
            disabled={state.titleLocked}
            value={state.projectTitle}
            onChange={(e) => {
              const val = e.target.value;
              setState((prev) => ({
                ...prev,
                projectTitle: val,
                proposal: prev.proposal.map((f) => (f.key === 'title' ? { ...f, value: val } : f)),
              }));
            }}
            className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg px-2.5 py-1.5 text-xs text-[#F2F1EC] disabled:opacity-70 focus:outline-none focus:border-[#2F855A]"
          />
          <p className="text-xs text-[#A8A79F]">Section 1.4: Cannot change after departmental approval.</p>
        </div>

        <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-4 space-y-1.5">
          <label htmlFor="github-repo-input" className="text-xs text-[#A8A79F] flex items-center gap-1.5">
            <GitBranch className="w-3.5 h-3.5 text-[#6EE7B7]" />
            <span>GitHub repository link (Section 9.3)</span>
          </label>
          <div className="flex gap-2">
            <input
              id="github-repo-input"
              type="url"
              value={state.githubUrl}
              onChange={(e) => setState((prev) => ({ ...prev, githubUrl: e.target.value }))}
              className="flex-1 min-w-0 bg-[#0F100E] border border-[#2C2D28] rounded-lg px-2.5 py-1.5 text-xs font-mono text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
            />
            {state.githubUrl.startsWith('http') && (
              <a
                href={state.githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Open GitHub repository"
                className="px-2.5 py-1.5 bg-[#0F100E] border border-[#2C2D28] rounded-lg text-[#A8A79F] hover:text-[#F2F1EC] flex items-center"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
          <p className="text-xs text-[#A8A79F]">Keep commits updated before each review presentation.</p>
        </div>

        <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#A8A79F]">
            <label htmlFor="guide-name-input" className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#6EE7B7]" />
              <span>Faculty guide (Sec 5.1)</span>
            </label>
            <select
              aria-label="Department approval status"
              value={state.approvalStatus}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  approvalStatus: e.target.value === 'approved' ? 'approved' : 'pending',
                }))
              }
              className="bg-[#0F100E] border border-[#2C2D28] rounded px-1.5 py-0.5 text-[11px] font-medium text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
            >
              <option value="pending">Pending approval</option>
              <option value="approved">Approved by dept.</option>
            </select>
          </div>
          <input
            id="guide-name-input"
            type="text"
            value={state.guideName}
            onChange={(e) => setState((prev) => ({ ...prev, guideName: e.target.value }))}
            className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg px-2.5 py-1.5 text-xs text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
          />
          <p className="text-xs font-mono tabular-nums text-[#A8A79F]">
            {state.approvalStatus === 'pending'
              ? 'Guide assigned after Presentation 1 approval'
              : `Progress: ${completedCount}/${totalMilestones} · ${state.meetings.length} meetings`}
          </p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1 bg-[#171815] border border-[#2C2D28] p-1 rounded-lg overflow-x-auto print:hidden">
        {([
          { id: 'proposal', label: 'Presentation 1 (10)' },
          { id: 'future', label: 'Sem 7 Future Plan & Refs' },
          { id: 'team', label: `Team (${state.members.length}/4)` },
          { id: 'roadmap', label: 'All 6 Presentations' },
          { id: 'meetings', label: `Guide Meetings (${state.meetings.length})` },
          { id: 'rubric', label: 'Compliance & Rubric' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              section === tab.id
                ? 'bg-[#2F855A] text-white'
                : 'text-[#A8A79F] hover:text-[#F2F1EC]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Presentation 1 Required Fields */}
      {section === 'proposal' && (
        <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#F2F1EC]">Presentation 1 — Project Approval Content (Section 4.4)</h3>
            <p className="text-xs text-[#A8A79F]">Edit any section below before your classroom approval presentation.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {state.proposal.map((field, index) => (
              <div key={field.key} className="space-y-1.5">
                <label htmlFor={`prop-${field.key}`} className="text-xs font-medium text-[#F2F1EC] block">
                  {String(index + 1).padStart(2, '0')}. {field.label}
                </label>
                <textarea
                  id={`prop-${field.key}`}
                  rows={field.key === 'title' ? 2 : 3}
                  disabled={field.key === 'title' && state.titleLocked}
                  value={field.value}
                  onChange={(e) => updateProposalField(field.key, e.target.value)}
                  className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg p-3 text-xs text-[#F2F1EC] leading-relaxed focus:outline-none focus:border-[#2F855A] disabled:opacity-70"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Semester 7 Future Work Plan (Section 7) & References (Section 9.5) */}
      {section === 'future' && (
        <div className="space-y-6">
          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-4">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#F2F1EC]">Future Work Plan for Semester 7 (Section 7)</h3>
              <p className="text-xs text-[#A8A79F]">
                Required at the end of Semester 6 to demonstrate how the project expands into Semester 7.
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {state.futureWork.map((field, index) => (
                <div key={field.key} className="space-y-1.5">
                  <label htmlFor={`fw-${field.key}`} className="text-xs font-medium text-[#F2F1EC] block">
                    {String(index + 1).padStart(2, '0')}. {field.label}
                  </label>
                  <textarea
                    id={`fw-${field.key}`}
                    rows={3}
                    value={field.value}
                    onChange={(e) => updateFutureWorkField(field.key, e.target.value)}
                    className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg p-3 text-xs text-[#F2F1EC] leading-relaxed focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-3">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#F2F1EC]">References &amp; Acknowledgements (Section 9.5)</h3>
              <p className="text-xs text-[#A8A79F]">
                Acknowledge all research papers, open-source libraries, datasets, and hardware datasheets used.
              </p>
            </div>
            <textarea
              rows={5}
              value={state.references}
              onChange={(e) => setState((prev) => ({ ...prev, references: e.target.value }))}
              className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg p-3 text-xs font-mono text-[#F2F1EC] leading-relaxed focus:outline-none focus:border-[#2F855A]"
            />
          </div>
        </div>
      )}

      {/* Team Formation (Max 4) */}
      {section === 'team' && (
        <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#6EE7B7]" />
                <h3 className="text-sm font-semibold text-[#F2F1EC]">Team Members &amp; Individual Contributions (Max 4 Students)</h3>
              </div>
              <p className="text-xs text-[#A8A79F]">
                Section 1.3: Membership cannot change after final submission. Document each student's Sem 6 and Sem 7 work for individual evaluation.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setState((prev) => ({ ...prev, teamLocked: !prev.teamLocked }))}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 border ${
                  state.teamLocked
                    ? 'bg-[#1F201C] border-[#3E4039] text-[#F2F1EC]'
                    : 'bg-[#171815] border-[#2C2D28] text-[#6EE7B7] hover:bg-[#1F201C]'
                }`}
              >
                {state.teamLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                <span>{state.teamLocked ? 'Team locked' : 'Lock team'}</span>
              </button>
              {!state.teamLocked && state.members.length < 4 && (
                <button
                  type="button"
                  onClick={addMember}
                  className="px-3 py-1.5 bg-[#2F855A] hover:bg-[#276E4B] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add member</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4 divide-y divide-[#2C2D28]">
            {state.members.map((member, idx) => (
              <div key={member.id} className="pt-4 first:pt-0 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#6EE7B7]">
                    Member {idx + 1} — {member.name || 'Unnamed'}
                  </span>
                  {!state.teamLocked && state.members.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMember(member.id)}
                      className="text-xs text-[#A8A79F] hover:text-[#FCA5A5] flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    disabled={state.teamLocked}
                    value={member.name}
                    onChange={(e) => updateMember(member.id, { name: e.target.value })}
                    placeholder="Full name"
                    className="bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-xs text-[#F2F1EC] disabled:opacity-70 focus:outline-none focus:border-[#2F855A]"
                  />
                  <input
                    type="text"
                    disabled={state.teamLocked}
                    value={member.rollNo}
                    onChange={(e) => updateMember(member.id, { rollNo: e.target.value })}
                    placeholder="Roll number"
                    className="bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-xs font-mono text-[#F2F1EC] disabled:opacity-70 focus:outline-none focus:border-[#2F855A]"
                  />
                  <input
                    type="text"
                    value={member.role}
                    onChange={(e) => updateMember(member.id, { role: e.target.value })}
                    placeholder="Assigned role"
                    className="bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-xs text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-[#A8A79F] block">Semester 6 contribution</label>
                    <textarea
                      rows={2}
                      value={member.sem6Contribution}
                      onChange={(e) => updateMember(member.id, { sem6Contribution: e.target.value })}
                      className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-xs text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-[#A8A79F] block">Semester 7 planned enhancement</label>
                    <textarea
                      rows={2}
                      value={member.sem7Contribution}
                      onChange={(e) => updateMember(member.id, { sem7Contribution: e.target.value })}
                      className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-xs text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Semester 6 & 7 Roadmap */}
      {section === 'roadmap' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(['sem6', 'sem7'] as const).map((sem) => {
            const items = state.milestones.filter((m) => m.semester === sem);
            const done = items.filter((m) => m.done).length;
            return (
              <div key={sem} className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarCheck2 className="w-4 h-4 text-[#6EE7B7]" />
                    <h3 className="text-sm font-semibold text-[#F2F1EC]">
                      {sem === 'sem6' ? 'Semester 6 — Foundation & Prototype' : 'Semester 7 — Future Work & Hardware Integration'}
                    </h3>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#A8A79F]">
                    {done} / {items.length}
                  </span>
                </div>

                <div className="w-full h-1.5 bg-[#0F100E] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2F855A] transition-all duration-200"
                    style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }}
                  />
                </div>

                <div className="space-y-2.5">
                  {items.map((item) => (
                    <label
                      key={item.id}
                      className="flex items-start gap-3 p-3 rounded-lg bg-[#0F100E] border border-[#2C2D28] hover:border-[#3E4039] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => toggleMilestone(item.id)}
                        className="mt-0.5 accent-[#34D399] cursor-pointer"
                      />
                      <div className="space-y-0.5 text-xs">
                        <p className={item.done ? 'text-[#A8A79F] line-through' : 'text-[#F2F1EC] font-medium'}>
                          {item.title}
                        </p>
                        <p className="text-[#A8A79F]">{item.phase}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}

          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#F2F1EC]">Sem 6 Presentation 2 — Mid-Term Review Checklist</h3>
            <p className="text-xs text-[#A8A79F]">After faculty guide allocation (Section 6)</p>
            <ul className="space-y-1.5 text-xs text-[#A8A79F] list-disc pl-5">
              <li>Work completed so far &amp; technical research summary</li>
              <li>System architecture and project design (see Blueprint tab)</li>
              <li>Technologies and tools implemented</li>
              <li>Live demonstration of initial prototype modules</li>
              <li>Technical challenges faced and solutions adopted</li>
              <li>Individual contributions (Divyan Jain, Soham, Kalpesh, Vedika)</li>
            </ul>
          </div>

          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#F2F1EC]">Sem 6 Presentation 3 — End-Term Review Checklist</h3>
            <p className="text-xs text-[#A8A79F]">Final review of Semester 6 (Section 6)</p>
            <ul className="space-y-1.5 text-xs text-[#A8A79F] list-disc pl-5">
              <li>Overall project implementation &amp; working model demo</li>
              <li>Completed modules and functionalities</li>
              <li>Results and observations (export CSV from AI Lab &amp; IoT Hub)</li>
              <li>Technical achievements and honest current limitations</li>
              <li>Individual contributions of each team member</li>
              <li>Pending work and Semester 7 Future Work Plan (Section 7)</li>
            </ul>
          </div>

          <div className="lg:col-span-2 bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#F2F1EC]">Semester 7 — Continuation Review Schedule (3 Presentations)</h3>
            <p className="text-xs text-[#A8A79F]">
              Section 6 requires the same three-presentation structure during Semester 7, focused on substantial development, hardware integration, and final completion.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-lg bg-[#0F100E] border border-[#2C2D28] space-y-1">
                <p className="font-semibold text-[#F2F1EC]">Sem 7 Presentation 1</p>
                <p className="text-[#A8A79F]">Express API, MongoDB Atlas database (Mongoose), real user Auth/RBAC, and revised Sem 7 timeline.</p>
              </div>
              <div className="p-3 rounded-lg bg-[#0F100E] border border-[#2C2D28] space-y-1">
                <p className="font-semibold text-[#F2F1EC]">Sem 7 Presentation 2</p>
                <p className="text-[#A8A79F]">Physical ESP32 sensor integration (MAX30102, DHT22, RC522, AS3935) and ML dataset cross-validation.</p>
              </div>
              <div className="p-3 rounded-lg bg-[#0F100E] border border-[#2C2D28] space-y-1">
                <p className="font-semibold text-[#F2F1EC]">Sem 7 Presentation 3</p>
                <p className="text-[#A8A79F]">Full system testing, security hardening, IEEE project report, and final viva demonstration.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Faculty Guide Meeting Log (Geotagged Photos) */}
      {section === 'meetings' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form onSubmit={addMeeting} className="xl:col-span-5 bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#F2F1EC]">Log Faculty Guide Meeting (Section 9.1)</h3>
            <div className="space-y-1">
              <label htmlFor="mtg-date" className="text-xs text-[#A8A79F] block">Meeting date</label>
              <input
                id="mtg-date"
                type="date"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-xs text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="mtg-topic" className="text-xs text-[#A8A79F] block">Discussion topic</label>
              <input
                id="mtg-topic"
                type="text"
                required
                value={meetingTopic}
                onChange={(e) => setMeetingTopic(e.target.value)}
                placeholder="e.g. Reviewed ACWR model and ESP32 sensor plan"
                className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-xs text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="mtg-actions" className="text-xs text-[#A8A79F] block">Action items</label>
              <textarea
                id="mtg-actions"
                rows={2}
                value={meetingActions}
                onChange={(e) => setMeetingActions(e.target.value)}
                placeholder="Next steps assigned by faculty guide"
                className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-xs text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mtg-coords" className="text-xs text-[#A8A79F] block">GPS coordinates (geotag proof)</label>
              <div className="flex gap-2">
                <input
                  id="mtg-coords"
                  type="text"
                  value={meetingCoords}
                  onChange={(e) => setMeetingCoords(e.target.value)}
                  placeholder="Lat, Lng"
                  className="flex-1 min-w-0 bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-xs font-mono text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                />
                <button
                  type="button"
                  onClick={captureLocation}
                  className="px-3 py-2 bg-[#0F100E] hover:bg-[#252621] border border-[#2C2D28] rounded-lg text-xs text-[#6EE7B7] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Capture GPS</span>
                </button>
              </div>
              {geoStatus && <p className="text-xs text-[#A8A79F]">{geoStatus}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mtg-photo" className="text-xs text-[#A8A79F] block">Attach geotagged meeting photo</label>
              <input
                id="mtg-photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="block w-full text-xs text-[#A8A79F] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#1F201C] file:text-[#F2F1EC] hover:file:bg-[#2C2D28] cursor-pointer"
              />
              {meetingPhotoName && <p className="text-xs text-[#6EE7B7]">Attached: {meetingPhotoName}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#2F855A] hover:bg-[#276E4B] text-white rounded-lg text-xs font-semibold cursor-pointer"
            >
              Save meeting log
            </button>
          </form>

          <div className="xl:col-span-7 bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#F2F1EC]">Recorded Guide Meetings</h3>
            {state.meetings.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#A8A79F] space-y-1">
                <p>No guide meetings recorded yet.</p>
                <p>Add your first meeting with GPS coordinates and a geotagged photo on the left.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {state.meetings.map((m) => (
                  <div key={m.id} className="p-4 bg-[#0F100E] border border-[#2C2D28] rounded-lg flex flex-col sm:flex-row gap-4">
                    {m.photoDataUrl && (
                      <img
                        src={m.photoDataUrl}
                        alt={m.topic}
                        className="w-full sm:w-28 h-24 object-cover rounded-md border border-[#2C2D28] shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0 space-y-1 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-[#F2F1EC]">{m.topic}</p>
                        <button
                          type="button"
                          onClick={() => deleteMeeting(m.id)}
                          className="text-[#A8A79F] hover:text-[#FCA5A5] cursor-pointer shrink-0"
                          aria-label="Delete meeting log"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[#A8A79F] font-mono">
                        {m.date} · {m.coordinates}
                      </p>
                      <p className="text-[#A8A79F] leading-relaxed">{m.actionItems}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Guideline Compliance Audit (Sections 1–9) & Evaluation Criteria Rubric (Section 8) */}
      {section === 'rubric' && (
        <div className="space-y-6">
          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg overflow-hidden">
            <div className="p-5 border-b border-[#2C2D28]">
              <h3 className="text-sm font-semibold text-[#F2F1EC]">College Guideline Compliance Check (Sections 1–9)</h3>
              <p className="text-xs text-[#A8A79F]">Live audit against the One-Year Project Guidelines PDF (Sem 6 &amp; Sem 7, 2026–2027).</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#0F100E] text-[#A8A79F] border-b border-[#2C2D28]">
                    <th className="py-3 px-4 font-medium w-20">Section</th>
                    <th className="py-3 px-3 font-medium">Requirement</th>
                    <th className="py-3 px-3 font-medium w-32">Status</th>
                    <th className="py-3 px-4 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2C2D28]">
                  {[
                    {
                      sec: '1.1–1.3',
                      req: 'Team of max 4 students & membership lock',
                      status: state.members.length <= 4 && state.members.length > 0 ? (state.teamLocked ? 'Ready' : 'Action needed') : 'Action needed',
                      tone: state.teamLocked ? 'ok' : 'warn',
                      note: `${state.members.map((m) => m.name).join(', ')} (${state.members.length}/4)${state.teamLocked ? ' — locked.' : ' — lock team after final submission.'}`,
                    },
                    {
                      sec: '1.4',
                      req: 'Project title locked after approval',
                      status: state.titleLocked ? 'Ready' : 'Action needed',
                      tone: state.titleLocked ? 'ok' : 'warn',
                      note: state.titleLocked ? 'Title locked per departmental rule.' : 'Lock title once Presentation 1 approves it.',
                    },
                    {
                      sec: '2–3',
                      req: 'Preferred domain (AI/ML, IoT, Multidisciplinary)',
                      status: 'Ready',
                      tone: 'ok',
                      note: 'Includes ACWR/logistic injury ML, Elo forecasting, ESP32 telemetry & RFID validation.',
                    },
                    {
                      sec: '4 & 5',
                      req: 'Presentation 1 (10 items) & dept. approval',
                      status: state.approvalStatus === 'approved' ? 'Ready' : 'Pending',
                      tone: state.approvalStatus === 'approved' ? 'ok' : 'warn',
                      note: 'All 10 proposal fields filled. Mark Approved once faculty signs off and assigns a guide.',
                    },
                    {
                      sec: '6 & 7',
                      req: '3 presentations/sem & Sem 7 Future Work Plan',
                      status: 'Ready',
                      tone: 'ok',
                      note: 'All 6 presentation reviews and all 7 Section 7 future work fields documented.',
                    },
                    {
                      sec: '9.1',
                      req: 'Guide meetings with geotagged photo proof',
                      status: state.meetings.some((m) => m.photoDataUrl && m.coordinates && !m.coordinates.startsWith('Pending'))
                        ? 'Ready'
                        : 'Action needed',
                      tone: state.meetings.some((m) => m.photoDataUrl && m.coordinates && !m.coordinates.startsWith('Pending'))
                        ? 'ok'
                        : 'warn',
                      note: `${state.meetings.length} meeting(s) logged. Upload real GPS-tagged photos after guide allocation.`,
                    },
                    {
                      sec: '9.3',
                      req: 'GitHub repository progress link',
                      status: state.githubUrl && !state.githubUrl.includes('your-username') ? 'Ready' : 'Action needed',
                      tone: state.githubUrl && !state.githubUrl.includes('your-username') ? 'ok' : 'warn',
                      note: state.githubUrl.includes('your-username')
                        ? 'Replace placeholder URL with your real GitHub repository link.'
                        : state.githubUrl,
                    },
                    {
                      sec: '9.5',
                      req: 'References & acknowledgements',
                      status: state.references.trim().length > 20 ? 'Ready' : 'Action needed',
                      tone: state.references.trim().length > 20 ? 'ok' : 'warn',
                      note: 'Gabbett (2016), Elo (1978), libraries, and sensor datasheets cited.',
                    },
                    {
                      sec: '2.7',
                      req: 'Sem 7 hardware, backend & real ML validation',
                      status: 'Sem 7 target',
                      tone: 'info',
                      note: 'Currently browser-local & simulated; connect MongoDB Atlas, ESP32 sensors & real dataset in Sem 7.',
                    },
                  ].map((row) => (
                    <tr key={row.sec} className="hover:bg-[#1F201C]">
                      <td className="py-3 px-4 font-mono text-[#A8A79F]">{row.sec}</td>
                      <td className="py-3 px-3 font-medium text-[#F2F1EC]">{row.req}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                            row.tone === 'ok'
                              ? 'bg-[#12261C] text-[#6EE7B7]'
                              : row.tone === 'info'
                              ? 'bg-[#142233] text-[#93C5FD]'
                              : 'bg-[#2A200E] text-[#FCD34D]'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#A8A79F]">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg overflow-hidden">
            <div className="p-5 border-b border-[#2C2D28]">
              <h3 className="text-sm font-semibold text-[#F2F1EC]">Evaluation Criteria Coverage (Section 8)</h3>
              <p className="text-xs text-[#A8A79F]">How Apex Pitch Group maps to each departmental grading criterion.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#0F100E] text-[#A8A79F] border-b border-[#2C2D28]">
                    <th className="py-3 px-4 font-medium w-12">#</th>
                    <th className="py-3 px-3 font-medium">College Criterion</th>
                    <th className="py-3 px-4 font-medium">Evidence in Apex Pitch Group</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2C2D28]">
                  {RUBRIC_ITEMS.map((item) => (
                    <tr key={item.id} className="hover:bg-[#1F201C]">
                      <td className="py-3 px-4 font-mono tabular-nums text-[#A8A79F]">{item.id}</td>
                      <td className="py-3 px-3 font-medium text-[#F2F1EC]">{item.criterion}</td>
                      <td className="py-3 px-4 text-[#A8A79F]">{item.mappedTo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
