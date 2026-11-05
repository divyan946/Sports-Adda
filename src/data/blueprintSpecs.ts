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
    subtitle: 'PostgreSQL JSONB schema for dynamic sport statistics without database bloating',
    badge: 'Database & Schema',
    content: `
### Recommended Tech Stack
* **Frontend:** Next.js 15+ / React 19 (Server Components for instantaneous initial hydration + Client Islands for real-time live score ticking and WebSocket listeners).
* **Styling & Motion:** Tailwind CSS v4 + Motion for fluid score updates, bracket line connections, and scorekeeper dials.
* **Backend API & Real-time:** Node.js Fastify / Express with Bun or Go microservices for low-latency live websocket broadcasts (<50ms).
* **Database:** PostgreSQL with native \`JSONB\` columns, GIN indexing, and generated virtual columns for high-query performance, backed by Redis for sub-millisecond match cache.

### Flexible JSONB Database Schema Strategy
Instead of creating dozens of separate sport-specific tables (\`soccer_player_stats\`, \`basketball_player_stats\`, \`tennis_player_stats\`), we utilize a polymorphic, hybrid relational + JSONB schema:
1. **Core Relational Attributes:** \`id\`, \`name\`, \`jersey_number\`, \`team_id\`, \`sport_code\`, \`tier\` stay strongly typed in SQL for index efficiency and foreign key integrity.
2. **Dynamic Metrics JSONB (\`metrics\` column):** Sport-specific stats (e.g. \`goals\`, \`pass_accuracy\`, \`rebounds_per_game\`, \`serve_speed\`) are stored in a schema-validated JSONB document.
3. **GIN Indexing:** Enables hyper-fast querying across nested sport metrics without schema migrations when introducing a new sport!
    `,
    codeSnippets: [
      {
        filename: 'schema.sql',
        language: 'sql',
        code: `-- Enable UUID and JSONB extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Core Multi-Tenant Organizations
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    tier VARCHAR(50) NOT NULL CHECK (tier IN ('youth', 'school', 'pro')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Teams Table
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    sport_code VARCHAR(50) NOT NULL, -- 'soccer', 'basketball', etc.
    name VARCHAR(255) NOT NULL,
    division VARCHAR(100),
    coach_name VARCHAR(255),
    home_venue VARCHAR(255),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Polymorphic Players Table with Dynamic JSONB Metrics
CREATE TABLE players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    sport_code VARCHAR(50) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    jersey_number INT,
    position VARCHAR(100),
    status VARCHAR(50) DEFAULT 'active',
    -- Sport-Specific Dynamic Statistics (xG, 3PT%, Aces, Touchdowns)
    metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
    -- Tier-Specific Compliance & Operational Data (COPPA, GPA, Bio)
    tier_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- GIN Index for rapid dynamic querying inside JSONB
CREATE INDEX idx_players_metrics_gin ON players USING GIN (metrics);
CREATE INDEX idx_players_tier_data_gin ON players USING GIN (tier_data);
CREATE INDEX idx_players_sport_team ON players (sport_code, team_id);`,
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
      
      // Update registration status to 'paid' in PostgreSQL
      await db.query(
        \`UPDATE registrations SET payment_status = 'succeeded', stripe_payment_id = $1 
         WHERE player_id = $2 AND tournament_id = $3\`,
        [session.payment_intent, playerId, tournamentId]
      );
      break;
    }
    case 'invoice.payment_succeeded': {
      const invoice = event.data.object as Stripe.Invoice;
      // Auto-renew monthly academy tuition
      await db.query(
        \`UPDATE athlete_tuitions SET status = 'active', valid_until = NOW() + INTERVAL '1 month' 
         WHERE stripe_subscription_id = $1\`,
        [invoice.subscription]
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
