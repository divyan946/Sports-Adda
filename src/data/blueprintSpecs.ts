export interface BlueprintSection {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  content: string;
  codeSnippets?: {
    filename: string;
    language: string;
    code: string;
  }[];
}

export const BLUEPRINT_SPECIFICATIONS: BlueprintSection[] = [
  {
    id: 'design-system',
    title: '1. UI/UX, Design System & Multi-Sport Interface',
    subtitle: 'Sophisticated dark palette, visual tokens, and dynamic tier-adaptive layouts',
    badge: 'Design Architecture',
    content: `
### Cohesive Enterprise Dark Theme Palette
Designed with an ultra-deep charcoal slate base for reduced eye strain during night matches, zero pure #000000 blacks to avoid pixel smearing on OLEDs, and mathematically calibrated WCAG AAA accessible high-contrast neon accents.

* **Primary Background Canvas:** \`#0B0F17\` (Deep Abyss Obsidian) - Provides immense depth without pure black harshness.
* **Elevated Surfaces / Cards:** \`#151C28\` (Charcoal Slate Navy) - 7% lightness bump with 1px \`#222F3E\` border.
* **Secondary Surface / Drawers:** \`#1E293B\` (Slate 800) - For modals, sticky headers, and table headers.
* **Border & Subtle Dividers:** \`#283548\` (Slate Muted Border) - Subtle 1px structural definition.
* **Primary Text:** \`#F8FAFC\` (Slate 50) - Crisp 98% luminosity for instant match scanning.
* **Secondary / Meta Text:** \`#94A3B8\` (Slate 400) - Muted timestamps, ref designations, and unit labels.
* **Sport Dynamic Accent Colors:**
  * ⚽ **Soccer:** \`#10B981\` (Emerald Neon) - Represents the pitch, match momentum, and clean sheets.
  * 🏀 **Basketball:** \`#F59E0B\` (Athletic Amber Gold) - Hardwood floor warmth and 3-point heat.
  * 🏏 **Cricket:** \`#06B6D4\` (Electric Cyan / Ocean Teal) - Boundary metrics, strike rates, and pitch telemetry.
  * 🏈 **Football:** \`#3B82F6\` (Electric Blue) - Gridiron tactical clarity and aerial passing stats.
  * 🎾 **Tennis:** \`#84CC16\` (Optic Yellow / Lime) - Wimbledon optic felt and rapid ace velocities.
  * ⚾ **Baseball:** \`#EC4899\` (Vibrant Crimson Rose) - Inning drama and diamond statistics.
* **Status Accents:**
  * 🔴 **Live In-Play:** \`#EF4444\` (Pulse Crimson) with animated ping halo.
  * 🟡 **Halftime / Delay:** \`#F59E0B\` (Warm Amber).
  * 🟢 **Finished / Confirmed:** \`#10B981\` (Teal Green).

### Layout Strategies for Multi-Sport & Tier Switching
* **Sport Context Engine:** Switching sports updates the entire visual palette, scorekeeper event buttons (e.g. "Touchdown" vs "3-Pointer"), period counters (Halves vs Quarters vs Sets), and statistical data tables seamlessly without page reloads.
* **Tier-Adaptive UI Layer:**
  * **Youth Tier:** Focuses on guardian safety: masked child phone numbers, parental permission status, SafeSport badges, and instant weather alert banners.
  * **School Tier:** Focuses on student-athlete academic integrity: GPA eligibility flags, grade levels, and Dean audit logs.
  * **Pro Tier:** Focuses on athletic performance: high-performance load indices, GPS distance trackers, contract expiry dates, and biometric sensor sync indicators.
    `,
    codeSnippets: [
      {
        filename: 'tailwind.config.js',
        language: 'javascript',
        code: `/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#0B0F17',
          surface: '#151C28',
          elevated: '#1E293B',
          border: '#283548',
        },
        accent: {
          soccer: '#10B981',
          basketball: '#F59E0B',
          football: '#3B82F6',
          tennis: '#84CC16',
          baseball: '#EC4899',
        },
        status: {
          live: '#EF4444',
          break: '#F59E0B',
          done: '#10B981',
        }
      }
    }
  }
};`,
      },
    ],
  },
  {
    id: 'data-architecture',
    title: '2. Flexible Data Architecture & Tech Stack',
    subtitle: 'MongoDB document & time-series collections for dynamic multi-sport statistics and IoT telemetry',
    badge: 'Database & Schema',
    content: `
### Recommended Tech Stack (MERN + IoT + ML)
* **Frontend:** React 19 + Vite + TypeScript (offline-ready Progressive Web App with Service Worker caching for live scorekeeping).
* **Styling:** Tailwind CSS v4 with a daylight editorial dashboard layout.
* **Backend API & Real-time:** Node.js + Express REST API with Socket.IO / WebSockets for low-latency live score broadcasts.
* **Database:** **MongoDB** (local Community Server or **MongoDB Atlas** cloud) with **Mongoose** ODM—storing nested sport-specific stats naturally as BSON documents and ESP32 sensor streams in a native **time-series collection**.

### Flexible MongoDB Collection Strategy
Instead of creating separate tables per sport (\`soccer_player_stats\`, \`basketball_player_stats\`, \`tennis_player_stats\`), MongoDB documents hold shared indexed fields alongside flexible sub-documents:
1. **Core Indexed Fields:** \`teamId\`, \`sportCode\`, \`tier\`, and \`role\` stay strongly typed and compound-indexed for fast queries.
2. **Dynamic Metrics Sub-document (\`metrics\`):** Sport-specific stats (\`goals\`, \`passAccuracy\`, \`rebounds\`, \`serveSpeed\`) live inside a flexible \`Mixed\` / schema-validated object—zero schema migrations when adding a new sport.
3. **Time-Series IoT Collection (\`telemetrySamples\`):** Stores ESP32 wearable heart rate, ambient heat index, and lightning strike distances with automatic expiration (TTL) if desired.
    `,
    codeSnippets: [
      {
        filename: 'models/apexModels.ts',
        language: 'typescript',
        code: `import mongoose, { Schema } from 'mongoose';

// 1. Multi-Sport Player Document (flexible metrics per sport)
const PlayerSchema = new Schema({
  teamId: { type: Schema.Types.ObjectId, ref: 'Team', index: true, required: true },
  sportCode: { type: String, required: true, index: true }, // 'soccer' | 'basketball' | 'cricket' ...
  tier: { type: String, enum: ['youth', 'school', 'pro'], required: true },
  fullName: { type: String, required: true },
  jerseyNumber: Number,
  position: String,
  status: { type: String, enum: ['active', 'injured', 'ineligible'], default: 'active' },
  metrics: { type: Schema.Types.Mixed, default: {} }, // sport-specific stats
  tierData: { type: Schema.Types.Mixed, default: {} }, // COPPA / GPA / biometric load
}, { timestamps: true });

PlayerSchema.index({ sportCode: 1, teamId: 1 });

// 2. IoT Wearable & Weather Telemetry (MongoDB Time-Series Collection)
const TelemetrySchema = new Schema({
  timestamp: { type: Date, required: true },
  meta: {
    athleteId: String,
    deviceId: String, // e.g. 'ESP32-VEST-01'
  },
  heartRateBpm: Number,
  coreTempC: Number,
  sprintKmh: Number,
  ambientTempC: Number,
  humidityPct: Number,
  lightningKm: Number,
  batteryPct: Number,
}, {
  timeseries: { timeField: 'timestamp', metaField: 'meta', granularity: 'seconds' },
});

// 3. Academic Review Hub (Team of 4, Guide Meetings, Milestones)
const AcademicProjectSchema = new Schema({
  projectTitle: { type: String, required: true },
  titleLocked: { type: Boolean, default: false },
  teamLocked: { type: Boolean, default: false },
  approvalStatus: { type: String, enum: ['pending', 'approved'], default: 'pending' },
  guideName: String,
  githubUrl: String,
  members: [{ name: String, rollNo: String, role: String, sem6Contribution: String, sem7Contribution: String }],
  meetings: [{ date: String, topic: String, actionItems: String, coordinates: String, photoUrl: String }],
}, { timestamps: true });

export const Player = mongoose.model('Player', PlayerSchema);
export const TelemetrySample = mongoose.model('TelemetrySample', TelemetrySchema);
export const AcademicProject = mongoose.model('AcademicProject', AcademicProjectSchema);`,
      },
    ],
  },
  {
    id: 'core-features',
    title: '3. Core Feature Breakdown & Fintech Workflows',
    subtitle: 'Multi-tenant RBAC, automated tournament bracket engine, and Stripe Billing',
    badge: 'Fintech & Tournament Logic',
    content: `
### 1. Dynamic Roster & Multi-Tenant Role Matrix (RBAC)
* **Admins:** Full organization management, tournament creation, referee compensation approval, and revenue analytics.
* **Coaches:** Lineup management, tactical roster adjustments, practice attendance, and team messaging.
* **Referees / Scorekeepers:** Mobile scorekeeping console, foul and event logging, pitch conflict reporting.
* **Parents (Youth Tier):** Read-only game schedules, real-time push alerts, emergency contact authorization, COPPA electronic signatures, and tuition payments.
* **Players:** Personal performance stats, training load metrics, and video highlight clips.

### 2. Multi-Sport Scheduling & Tournament Engine
* **Bracket Generation:** Algorithmic single-elimination, double-elimination, and round-robin scheduler with automatic seeding based on regular-season standings.
* **Venue Conflict Detection:** Automatic spatial-temporal collision checks (e.g. preventing Field 2 from double booking at 4:00 PM).
* **Referee Assignment Engine:** Matching certified referee skill ratings with division intensity, preventing conflict of interest (referee cannot officiate club they are affiliated with).

### 3. Integrated Financial & Payment Architecture (Stripe Connect)
* **Custom Connected Accounts:** Organizations connect their own Stripe accounts to receive direct payouts with platform application fee splits (e.g. 2.5% platform fee).
* **Product Types Handled:**
  * **Recurring Subscriptions:** Monthly academy tuition / athletic club dues with automated dunning and failure retries.
  * **One-Time Registration Fees:** Season league enrollments with dynamic early-bird discounts and sibling waivers.
  * **Matchday Digital Ticketing:** QR-code verifiable mobile ticketing with seat allocations and turnstile scanner mode.
    `,
    codeSnippets: [
      {
        filename: 'stripe-webhook-handler.ts',
        language: 'typescript',
        code: `import Stripe from 'stripe';
import { Request, Response } from 'express';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-12-18.acacia' });

export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers['stripe-signature']!;
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return res.status(400).send(\`Webhook Signature Error: \${err.message}\`);
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const { playerId, teamId, feeType, tournamentId } = session.metadata || {};
      
      // Update registration status to 'paid' in MongoDB
      await Registration.findOneAndUpdate(
        { playerId, tournamentId },
        { paymentStatus: 'succeeded', stripePaymentId: session.payment_intent },
        { new: true }
      );
      break;
    }
    case 'invoice.payment_succeeded': {
      const invoice = event.data.object as Stripe.Invoice;
      const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      // Auto-renew monthly academy tuition in MongoDB
      await AthleteTuition.findOneAndUpdate(
        { stripeSubscriptionId: invoice.subscription },
        { status: 'active', validUntil: nextMonth }
      );
      break;
    }
  }

  res.json({ received: true });
}`,
      },
    ],
  },
  {
    id: 'real-time-engine',
    title: '4. Real-Time News Section & Live Scores Hub',
    subtitle: 'Dual-tier score ingestion (Manual Scorekeeper + Sportradar API) & WebSocket Sync',
    badge: 'Real-Time Sync',
    content: `
### Dual-Tier Live Score Ingestion Engine
1. **Manual Referee / Coach Mobile Console (Youth & School Tiers):**
   * High-contrast, large-button mobile interface designed for pitch-side use under bright sunlight or gloves.
   * Instant score adjustments, event logging (cards, fouls, timeouts), and period transitions.
   * Works offline with IndexedDB caching; automatically synchronizes queue upon reconnecting to cellular/Wi-Fi.
2. **Automated External API Ingestion (Pro Tier):**
   * Integrates with low-latency feeds (Sportradar, Opta, StatsPerform) via continuous WebSocket streams or webhook web sockets.
   * Ingests sub-second live telemetry, ball coordinates, and official league box scores.

### Scalable WebSocket & SSE Real-Time Architecture
* **State Broadcast Fanout:** Using Redis Pub/Sub backplane connected to distributed WebSocket gateways.
* **Differential Payloads:** Only match deltas (e.g. \`{ "matchId": "m-1", "homeScore": 3, "event": { ... } }\`) are transmitted to minimize mobile battery and data usage.
* **Instant UI Pulse & Sound Feedback:** Client UI reacts with micro-animations and live badge pulses when a goal or score occurs.
    `,
    codeSnippets: [
      {
        filename: 'live-scores-gateway.ts',
        language: 'typescript',
        code: `import { WebSocketServer, WebSocket } from 'ws';
import Redis from 'ioredis';

const wss = new WebSocketServer({ port: 8080 });
const sub = new Redis(process.env.REDIS_URL!);
const matchSubscribers = new Map<string, Set<WebSocket>>();

// Subscribe to Redis live score channels
sub.subscribe('match:events:all');
sub.on('message', (channel, message) => {
  const payload = JSON.parse(message);
  const { matchId, delta } = payload;

  const clients = matchSubscribers.get(matchId);
  if (clients) {
    const serialized = JSON.stringify({ type: 'SCORE_UPDATE', data: delta });
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(serialized);
      }
    }
  }
});

wss.on('connection', (ws) => {
  ws.on('message', (msg) => {
    const { action, matchId } = JSON.parse(msg.toString());
    if (action === 'SUBSCRIBE_MATCH') {
      if (!matchSubscribers.has(matchId)) matchSubscribers.set(matchId, new Set());
      matchSubscribers.get(matchId)!.add(ws);
    }
  });
});`,
      },
    ],
  },
  {
    id: 'security-roadmap',
    title: '5. Security, Compliance & Execution Roadmap',
    subtitle: 'COPPA, FERPA, HIPAA/Biometric isolation, and staged rollout plan',
    badge: 'Security & Rollout',
    content: `
### Security & Privacy Compliance Framework
* **Youth Privacy (COPPA & SafeSport):**
  * Strict parental consent verification before collecting any minor's photo, location, or full name.
  * Public match rosters automatically mask youth last names (e.g. "Mateo R.") and blur athlete profile photos unless explicit guardian consent is granted.
  * Zero ad-tracking, zero third-party behavioral analytics on youth league portals.
* **School Athletic Compliance (FERPA):**
  * Academic grades and GPA records are cryptographically isolated and viewable only by certified athletic academic advisors and head coaches with FERPA clearance.
* **Professional Biometric Data Security:**
  * GPS tracking, heart rate variability (HRV), and medical injury logs are classified as sensitive biometric data, encrypted at rest using AES-256 with tenant-specific KMS keys.

### Phased Execution Roadmap
* 🚀 **MVP (Months 1-3) - "League Foundations":**
  * Multi-sport dynamic theme & roster management.
  * Manual referee live scorekeeper console & real-time live ticker.
  * Single elimination tournament bracket generator & venue conflict alert.
  * Stripe one-time registration fees and season billing.
* ⚡ **Version 2 (Months 4-6) - "Enterprise Operations":**
  * Full youth COPPA portal with guardian digital signature workflows.
  * Automated round-robin and double-elimination tournament engine.
  * Stripe recurring academy tuition subscriptions and automated dunning.
  * Real-time News broadcast feed with SMS/Push notification alerts.
* 🌐 **Enterprise Scale (Months 7-12) - "Global Multi-Sport OS":**
  * External sports data feed ingestion (Sportradar/Opta API connector).
  * Video highlight integration & AI-driven match summary generation.
  * Pro athletic performance & wearable biometric sensor synchronization.
  * Multi-region active-active database clustering with <30ms worldwide latency.
    `,
  },
];
