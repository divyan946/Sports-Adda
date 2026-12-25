import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import {
  AcademicProject,
  MatchRecord,
  PlayerRecord,
  RfidScan,
  TelemetrySample,
} from './server/models.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const ACADEMIC_SLUG = 'apex-pitch-default';

const KNOWN_RFID_PASSES: Record<string, string> = {
  'APG-DIR-2026-001': 'Divyan Jain (Team Lead / Director)',
  'APG-TEAM-2026-002': 'Soham (AI/ML Lead)',
  'APG-TEAM-2026-003': 'Kalpesh (IoT Lead)',
  'APG-TEAM-2026-004': 'Vedika (Security & QA Lead)',
  'APG-COACH-8841': 'Marcus Vance (Head Coach)',
  'APG-OFFICIAL-3392': 'Elena Rostova (Match Official)',
  'APG-GUARD-7712': 'Sarah Chen (Guardian)',
  'APG-ATHLETE-1049': 'Alex Mercer (Athlete)',
};

const safeUrlSchema = z
  .string()
  .max(400)
  .refine(
    (val) => val === '' || val.startsWith('https://') || val.startsWith('http://'),
    'Only http:// or https:// URLs are allowed'
  );

const safePhotoDataSchema = z
  .string()
  .max(1500000)
  .refine(
    (val) =>
      val.startsWith('data:image/png;base64,') ||
      val.startsWith('data:image/jpeg;base64,') ||
      val.startsWith('data:image/webp;base64,'),
    'Only PNG, JPEG, or WebP image uploads are allowed'
  )
  .optional();

const academicPayloadSchema = z.object({
  projectTitle: z.string().min(1).max(260),
  titleLocked: z.boolean(),
  teamLocked: z.boolean(),
  approvalStatus: z.enum(['pending', 'approved']),
  guideName: z.string().max(160),
  githubUrl: safeUrlSchema,
  members: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        name: z.string().max(120),
        rollNo: z.string().max(60),
        role: z.string().max(120),
        sem6Contribution: z.string().max(1000),
        sem7Contribution: z.string().max(1000),
      })
    )
    .min(1)
    .max(4),
  proposal: z
    .array(
      z.object({
        key: z.string().min(1).max(60),
        label: z.string().min(1).max(160),
        value: z.string().max(4000),
      })
    )
    .max(20),
  futureWork: z
    .array(
      z.object({
        key: z.string().min(1).max(60),
        label: z.string().min(1).max(160),
        value: z.string().max(4000),
      })
    )
    .max(20),
  references: z.string().max(6000),
  milestones: z
    .array(
      z.object({
        id: z.string().min(1).max(40),
        semester: z.enum(['sem6', 'sem7']),
        phase: z.string().max(80),
        title: z.string().max(240),
        done: z.boolean(),
      })
    )
    .max(40),
  meetings: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        date: z.string().max(20),
        topic: z.string().min(1).max(240),
        actionItems: z.string().max(1000),
        coordinates: z.string().max(120),
        photoName: z.string().max(160).optional(),
        photoDataUrl: safePhotoDataSchema,
      })
    )
    .max(100),
});

const telemetryPayloadSchema = z.object({
  deviceId: z.string().min(1).max(80).default('ESP32-VEST-01'),
  athleteId: z.string().min(1).max(80).default('ATH-001'),
  heartRateBpm: z.number().finite().min(30).max(240),
  coreTempC: z.number().finite().min(32).max(44),
  sprintKmh: z.number().finite().min(0).max(50),
  ambientTempC: z.number().finite().min(-20).max(60),
  humidityPct: z.number().finite().min(0).max(100),
  lightningKm: z.number().finite().min(0).max(100),
  batteryPct: z.number().finite().min(0).max(100),
});

const rfidScanPayloadSchema = z.object({
  sportsId: z.string().trim().min(1).max(80),
  gate: z.string().trim().min(1).max(120).default('North Field Turnstile A'),
});

const flatPrimitiveRecord = z.record(
  z.string().max(60).refine((k) => !k.startsWith('$') && !k.includes('.'), 'Invalid key'),
  z.union([z.string().max(240), z.number().finite(), z.boolean()])
);

const matchEventSchema = z.object({
  id: z.string().min(1).max(80),
  timestamp: z.string().max(40).default(''),
  matchMinute: z.number().finite().min(0).max(600).default(0),
  period: z.number().finite().min(1).max(20).default(1),
  type: z.string().max(60).default('event'),
  teamId: z.string().max(80).default(''),
  playerId: z.string().max(80).optional(),
  playerName: z.string().max(120).optional(),
  description: z.string().max(300).default(''),
  scoreSnapshot: z.object({
    home: z.number().finite().min(0).max(9999),
    away: z.number().finite().min(0).max(9999),
  }),
});

const matchUpdateSchema = z.object({
  matchId: z.string().trim().min(1).max(80).regex(/^[a-zA-Z0-9_-]+$/).optional(),
  sport: z.enum(['soccer', 'basketball', 'football', 'tennis', 'baseball', 'cricket']),
  tier: z.enum(['youth', 'school', 'pro']).default('youth'),
  homeTeam: z.string().min(1).max(120),
  awayTeam: z.string().min(1).max(120),
  homeTeamId: z.string().max(80).default(''),
  awayTeamId: z.string().max(80).default(''),
  homeShortName: z.string().max(16).default(''),
  awayShortName: z.string().max(16).default(''),
  homeScore: z.number().finite().min(0).max(9999),
  awayScore: z.number().finite().min(0).max(9999),
  status: z.enum(['scheduled', 'live', 'halftime', 'finished', 'delayed']).default('scheduled'),
  venue: z.string().max(160).default(''),
  courtPitch: z.string().max(120).default(''),
  referee: z.string().max(120).default(''),
  clock: z.string().max(20).default('00:00'),
  currentPeriod: z.number().finite().min(1).max(20).default(1),
  scheduledTime: z.string().max(80).default(''),
  events: z.array(matchEventSchema).max(200).optional(),
  metrics: flatPrimitiveRecord.optional(),
});

const playerUpsertSchema = z.object({
  playerId: z.string().trim().min(1).max(80).regex(/^[a-zA-Z0-9_-]+$/).optional(),
  name: z.string().min(1).max(120),
  sport: z.enum(['soccer', 'basketball', 'football', 'tennis', 'baseball', 'cricket']),
  team: z.string().max(120).default(''),
  role: z.string().max(80).default(''),
  jerseyNumber: z.number().finite().min(0).max(999).default(0),
  age: z.number().finite().min(5).max(99).default(18),
  status: z.enum(['active', 'injured', 'suspended', 'probation']).default('active'),
  metrics: flatPrimitiveRecord.optional(),
  tierData: flatPrimitiveRecord.optional(),
});

let mongoConnected = false;
let mongoFailureReason: 'none' | 'unset' | 'placeholder' | 'auth_failed' | 'network' = 'unset';

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function normalizeMongoUri(raw: string): { uri: string; hasDbName: boolean; hasPlaceholder: boolean } {
  let trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }

  // Match scheme, optional greedy userinfo before the LAST '@' preceding the host(s), host list, and path/query tail
  const match = trimmed.match(
    /^(mongodb(?:\+srv)?:\/\/)(?:(.*)@)?([a-zA-Z0-9.-]+(?::\d+)?(?:,[a-zA-Z0-9.-]+(?::\d+)?)*)((?:[/?].*)?)$/i
  );
  if (!match) {
    const looksLikePlaceholder = /<(?:db_)?password>|<user(?:name)?>/i.test(trimmed);
    return { uri: trimmed, hasDbName: false, hasPlaceholder: looksLikePlaceholder };
  }

  const [, scheme, userinfo, host, tail] = match;
  const pathOnly = (tail || '').split('?')[0];
  const hasDbName = pathOnly.length > 1;

  if (!userinfo) {
    return { uri: `${scheme}${host}${tail || ''}`, hasDbName, hasPlaceholder: false };
  }

  const colonIndex = userinfo.indexOf(':');
  if (colonIndex === -1) {
    return {
      uri: `${scheme}${encodeURIComponent(safeDecode(userinfo))}@${host}${tail || ''}`,
      hasDbName,
      hasPlaceholder: false,
    };
  }

  let rawUser = userinfo.slice(0, colonIndex).trim();
  let rawPass = userinfo.slice(colonIndex + 1).trim();

  // Flag literal template placeholders, otherwise strip accidental < > wrappers from Atlas copy-paste
  if (/<(?:db_)?password>|<user(?:name)?>/i.test(trimmed)) {
    return { uri: trimmed, hasDbName, hasPlaceholder: true };
  }
  if (rawUser.startsWith('<') && rawUser.endsWith('>') && rawUser.length > 2) {
    rawUser = rawUser.slice(1, -1);
  }
  if (rawPass.startsWith('<') && rawPass.endsWith('>') && rawPass.length > 2) {
    rawPass = rawPass.slice(1, -1);
  }

  const user = encodeURIComponent(safeDecode(rawUser));
  const password = encodeURIComponent(safeDecode(rawPass));
  return {
    uri: `${scheme}${user}:${password}@${host}${tail || ''}`,
    hasDbName,
    hasPlaceholder: false,
  };
}

async function connectMongo(): Promise<void> {
  mongoose.set('sanitizeFilter', true);
  const rawUri = process.env.MONGODB_URI?.trim();
  if (!rawUri) {
    mongoFailureReason = 'unset';
    console.log('MONGODB_URI not set — running in local browser fallback mode.');
    return;
  }

  const { uri, hasDbName, hasPlaceholder } = normalizeMongoUri(rawUri);
  if (hasPlaceholder) {
    mongoConnected = false;
    mongoFailureReason = 'placeholder';
    console.log(
      '[MongoDB] URI contains < > brackets or placeholder text — remove the angle brackets and save your Database User password in Settings -> Secrets (or .env).'
    );
    return;
  }

  try {
    const options: mongoose.ConnectOptions = {
      serverSelectionTimeoutMS: 5000,
    };
    if (!hasDbName) {
      options.dbName = 'apex_pitch_group';
    }
    await mongoose.connect(uri, options);
    mongoConnected = true;
    mongoFailureReason = 'none';
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  } catch (err) {
    mongoConnected = false;
    const msg = err instanceof Error ? err.message : '';
    const isAuthError = /bad auth|authentication failed|auth failed/i.test(msg);
    mongoFailureReason = isAuthError ? 'auth_failed' : 'network';
    if (isAuthError) {
      console.log(
        '[MongoDB] Authentication failed — running in local browser fallback mode. Update MONGODB_URI in Settings -> Secrets (or .env) with a valid Database User username and password from MongoDB Atlas -> Database Access.'
      );
    } else {
      console.log(
        '[MongoDB] Connection unavailable — running in local browser fallback mode.',
        msg ? msg.slice(0, 120) : ''
      );
    }
  }
}

function requireMongo(_req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!mongoConnected || mongoose.connection.readyState !== 1) {
    res.status(503).json({
      error:
        mongoFailureReason === 'auth_failed'
          ? 'MongoDB authentication failed. Check your Database User credentials in MONGODB_URI.'
          : 'MongoDB is not connected. Set a valid MONGODB_URI in .env or Settings -> Secrets.',
      mode: 'local-fallback',
      reason: mongoFailureReason,
    });
    return;
  }
  next();
}

async function startServer() {
  await connectMongo();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    const ready = mongoConnected && mongoose.connection.readyState === 1;
    res.json({
      ok: true,
      database: 'mongodb',
      connected: ready,
      mode: ready ? 'mongodb' : 'local-fallback',
      reason: ready ? 'none' : mongoFailureReason,
    });
  });

  // Academic Hub persistence (Team of 4, Presentation 1–3, Sem 7 Plan, Meetings)
  app.get('/api/academic', requireMongo, async (_req, res) => {
    try {
      const doc = await AcademicProject.findOne({ slug: ACADEMIC_SLUG }).lean();
      if (!doc) {
        res.status(404).json({ error: 'No saved academic record yet.' });
        return;
      }
      res.json(doc);
    } catch {
      res.status(500).json({ error: 'Failed to load academic project record.' });
    }
  });

  const saveAcademicHandler = async (req: express.Request, res: express.Response) => {
    const parsed = academicPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid academic payload.', issues: parsed.error.issues.slice(0, 5) });
      return;
    }
    try {
      const data = parsed.data;
      const updated = await AcademicProject.findOneAndUpdate(
        { slug: ACADEMIC_SLUG },
        {
          $set: {
            slug: ACADEMIC_SLUG,
            projectTitle: data.projectTitle,
            titleLocked: data.titleLocked,
            teamLocked: data.teamLocked,
            approvalStatus: data.approvalStatus,
            guideName: data.guideName,
            githubUrl: data.githubUrl,
            members: data.members,
            proposal: data.proposal,
            futureWork: data.futureWork,
            references: data.references,
            milestones: data.milestones,
            meetings: data.meetings,
          },
        },
        { upsert: true, new: true, runValidators: true }
      ).lean();
      res.json({ ok: true, updatedAt: updated?.updatedAt });
    } catch (err) {
      console.error('[MongoDB] Save academic error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Failed to save academic project record.' });
    }
  };

  app.post('/api/academic', requireMongo, saveAcademicHandler);
  app.put('/api/academic', requireMongo, saveAcademicHandler);

  // IoT Telemetry time-series ingestion & history
  app.get('/api/telemetry', requireMongo, async (req, res) => {
    const rawLimit = Number(req.query.limit);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 200) : 50;
    try {
      const rows = await TelemetrySample.find({}).sort({ timestamp: -1 }).limit(limit).lean();
      res.json(rows.reverse());
    } catch {
      res.status(500).json({ error: 'Failed to fetch telemetry samples.' });
    }
  });

  app.post('/api/telemetry', requireMongo, async (req, res) => {
    const parsed = telemetryPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid telemetry sample.', issues: parsed.error.issues.slice(0, 5) });
      return;
    }
    try {
      const d = parsed.data;
      const sample = await TelemetrySample.create({
        timestamp: new Date(),
        meta: { deviceId: d.deviceId, athleteId: d.athleteId },
        heartRateBpm: d.heartRateBpm,
        coreTempC: d.coreTempC,
        sprintKmh: d.sprintKmh,
        ambientTempC: d.ambientTempC,
        humidityPct: d.humidityPct,
        lightningKm: d.lightningKm,
        batteryPct: d.batteryPct,
      });
      res.status(201).json(sample);
    } catch {
      res.status(500).json({ error: 'Failed to store telemetry sample.' });
    }
  });

  // RFID Gate Pass Scans
  app.get('/api/rfid-scans', requireMongo, async (_req, res) => {
    try {
      const rows = await RfidScan.find({}).sort({ scannedAt: -1 }).limit(30).lean();
      res.json(rows);
    } catch {
      res.status(500).json({ error: 'Failed to fetch RFID scan logs.' });
    }
  });

  app.post('/api/rfid-scans', requireMongo, async (req, res) => {
    const parsed = rfidScanPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid RFID scan payload.' });
      return;
    }
    try {
      const normalizedId = parsed.data.sportsId.toUpperCase();
      const holderName = KNOWN_RFID_PASSES[normalizedId];
      const entry = await RfidScan.create({
        sportsId: normalizedId,
        holderName: holderName ?? 'Unregistered ID',
        gate: parsed.data.gate,
        status: holderName ? 'granted' : 'flagged',
        scannedAt: new Date(),
      });
      res.status(201).json(entry);
    } catch {
      res.status(500).json({ error: 'Failed to save RFID scan.' });
    }
  });

  // Matches & Players (flexible MongoDB collections)
  app.get('/api/matches', requireMongo, async (_req, res) => {
    try {
      const rows = await MatchRecord.find({}).limit(100).lean();
      res.json(rows);
    } catch {
      res.status(500).json({ error: 'Failed to load matches.' });
    }
  });

  const saveMatchHandler = async (req: express.Request, res: express.Response) => {
    const parsed = matchUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid match payload.', issues: parsed.error.issues.slice(0, 5) });
      return;
    }
    const rawId = req.params.matchId ? String(req.params.matchId).trim() : parsed.data.matchId || `match-${Date.now()}`;
    if (!rawId || rawId.length > 80 || !/^[a-zA-Z0-9_-]+$/.test(rawId)) {
      res.status(400).json({ error: 'Invalid match ID.' });
      return;
    }
    try {
      const d = parsed.data;
      const doc = await MatchRecord.findOneAndUpdate(
        { matchId: rawId },
        {
          $set: {
            matchId: rawId,
            sport: d.sport,
            tier: d.tier,
            homeTeam: d.homeTeam,
            awayTeam: d.awayTeam,
            homeTeamId: d.homeTeamId,
            awayTeamId: d.awayTeamId,
            homeShortName: d.homeShortName,
            awayShortName: d.awayShortName,
            homeScore: d.homeScore,
            awayScore: d.awayScore,
            status: d.status,
            venue: d.venue,
            courtPitch: d.courtPitch,
            referee: d.referee,
            clock: d.clock,
            currentPeriod: d.currentPeriod,
            scheduledTime: d.scheduledTime,
            events: d.events ?? [],
            metrics: d.metrics ?? {},
          },
        },
        { upsert: true, new: true, runValidators: true }
      ).lean();
      res.status(req.method === 'POST' ? 201 : 200).json(doc);
    } catch (err) {
      console.error('[MongoDB] Save match error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Failed to save match.' });
    }
  };

  app.post('/api/matches', requireMongo, saveMatchHandler);
  app.put('/api/matches/:matchId', requireMongo, saveMatchHandler);

  app.get('/api/players', requireMongo, async (_req, res) => {
    try {
      const rows = await PlayerRecord.find({}).sort({ updatedAt: -1 }).limit(200).lean();
      res.json(rows);
    } catch {
      res.status(500).json({ error: 'Failed to load players.' });
    }
  });

  const savePlayerHandler = async (req: express.Request, res: express.Response) => {
    const parsed = playerUpsertSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid player payload.', issues: parsed.error.issues.slice(0, 5) });
      return;
    }
    const rawId = req.params.playerId ? String(req.params.playerId).trim() : parsed.data.playerId || `ply-${Date.now()}`;
    if (!rawId || rawId.length > 80 || !/^[a-zA-Z0-9_-]+$/.test(rawId)) {
      res.status(400).json({ error: 'Invalid player ID.' });
      return;
    }
    try {
      const d = parsed.data;
      const doc = await PlayerRecord.findOneAndUpdate(
        { playerId: rawId },
        {
          $set: {
            playerId: rawId,
            name: d.name,
            sport: d.sport,
            team: d.team,
            role: d.role,
            jerseyNumber: d.jerseyNumber,
            age: d.age,
            status: d.status,
            metrics: d.metrics ?? {},
            tierData: d.tierData ?? {},
          },
        },
        { upsert: true, new: true, runValidators: true }
      ).lean();
      res.status(req.method === 'POST' ? 201 : 200).json(doc);
    } catch (err) {
      console.error('[MongoDB] Save player error:', err instanceof Error ? err.message : 'unknown');
      res.status(500).json({ error: 'Failed to save player.' });
    }
  };

  app.post('/api/players', requireMongo, savePlayerHandler);
  app.put('/api/players/:playerId', requireMongo, savePlayerHandler);

  // Serve Vite dev middleware in development or built static dist/ in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (indexFile.startsWith(distDir + path.sep) && fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Apex Pitch Group server listening on http://localhost:${PORT}`);
  });
}

startServer();
