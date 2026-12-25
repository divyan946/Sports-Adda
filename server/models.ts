import mongoose, { Schema } from 'mongoose';

const TeamMemberSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, maxlength: 120 },
    rollNo: { type: String, default: '', maxlength: 60 },
    role: { type: String, default: '', maxlength: 120 },
    sem6Contribution: { type: String, default: '', maxlength: 1000 },
    sem7Contribution: { type: String, default: '', maxlength: 1000 },
  },
  { _id: false }
);

const ProposalFieldSchema = new Schema(
  {
    key: { type: String, required: true, maxlength: 60 },
    label: { type: String, required: true, maxlength: 160 },
    value: { type: String, default: '', maxlength: 4000 },
  },
  { _id: false }
);

const MilestoneSchema = new Schema(
  {
    id: { type: String, required: true, maxlength: 40 },
    semester: { type: String, enum: ['sem6', 'sem7'], required: true },
    phase: { type: String, required: true, maxlength: 80 },
    title: { type: String, required: true, maxlength: 240 },
    done: { type: Boolean, default: false },
  },
  { _id: false }
);

const GuideMeetingSchema = new Schema(
  {
    id: { type: String, required: true, maxlength: 60 },
    date: { type: String, required: true, maxlength: 20 },
    topic: { type: String, required: true, maxlength: 240 },
    actionItems: { type: String, default: '', maxlength: 1000 },
    coordinates: { type: String, default: '', maxlength: 120 },
    photoName: { type: String, maxlength: 160 },
    photoDataUrl: { type: String, maxlength: 1500000 },
  },
  { _id: false }
);

const AcademicProjectSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, default: 'apex-pitch-default' },
    projectTitle: { type: String, required: true, maxlength: 260 },
    titleLocked: { type: Boolean, default: false },
    teamLocked: { type: Boolean, default: false },
    approvalStatus: { type: String, enum: ['pending', 'approved'], default: 'pending' },
    guideName: { type: String, default: '', maxlength: 160 },
    githubUrl: { type: String, default: '', maxlength: 400 },
    members: {
      type: [TeamMemberSchema],
      validate: [(v: unknown[]) => v.length <= 4, 'Maximum 4 team members allowed'],
      default: [],
    },
    proposal: { type: [ProposalFieldSchema], default: [] },
    futureWork: { type: [ProposalFieldSchema], default: [] },
    references: { type: String, default: '', maxlength: 6000 },
    milestones: { type: [MilestoneSchema], default: [] },
    meetings: { type: [GuideMeetingSchema], default: [] },
  },
  { timestamps: true }
);

const TelemetrySampleSchema = new Schema(
  {
    timestamp: { type: Date, required: true, default: Date.now },
    meta: {
      deviceId: { type: String, default: 'ESP32-VEST-01', maxlength: 80 },
      athleteId: { type: String, default: 'ATH-001', maxlength: 80 },
    },
    heartRateBpm: { type: Number, required: true, min: 30, max: 240 },
    coreTempC: { type: Number, required: true, min: 32, max: 44 },
    sprintKmh: { type: Number, required: true, min: 0, max: 50 },
    ambientTempC: { type: Number, required: true, min: -20, max: 60 },
    humidityPct: { type: Number, required: true, min: 0, max: 100 },
    lightningKm: { type: Number, required: true, min: 0, max: 100 },
    batteryPct: { type: Number, required: true, min: 0, max: 100 },
  },
  {
    timeseries: {
      timeField: 'timestamp',
      metaField: 'meta',
      granularity: 'seconds',
    },
  }
);

const RfidScanSchema = new Schema(
  {
    sportsId: { type: String, required: true, maxlength: 80 },
    holderName: { type: String, required: true, maxlength: 160 },
    gate: { type: String, required: true, maxlength: 120 },
    status: { type: String, enum: ['granted', 'flagged'], required: true },
    scannedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const MatchEventSubSchema = new Schema(
  {
    id: { type: String, required: true, maxlength: 80 },
    timestamp: { type: String, default: '', maxlength: 40 },
    matchMinute: { type: Number, default: 0, min: 0, max: 600 },
    period: { type: Number, default: 1, min: 1, max: 20 },
    type: { type: String, default: 'event', maxlength: 60 },
    teamId: { type: String, default: '', maxlength: 80 },
    playerId: { type: String, maxlength: 80 },
    playerName: { type: String, maxlength: 120 },
    description: { type: String, default: '', maxlength: 300 },
    scoreSnapshot: {
      home: { type: Number, default: 0, min: 0, max: 9999 },
      away: { type: Number, default: 0, min: 0, max: 9999 },
    },
  },
  { _id: false }
);

const MatchRecordSchema = new Schema(
  {
    matchId: { type: String, required: true, unique: true, maxlength: 80 },
    sport: { type: String, required: true, maxlength: 40 },
    tier: { type: String, enum: ['youth', 'school', 'pro'], default: 'youth' },
    homeTeam: { type: String, required: true, maxlength: 120 },
    awayTeam: { type: String, required: true, maxlength: 120 },
    homeTeamId: { type: String, default: '', maxlength: 80 },
    awayTeamId: { type: String, default: '', maxlength: 80 },
    homeShortName: { type: String, default: '', maxlength: 16 },
    awayShortName: { type: String, default: '', maxlength: 16 },
    homeScore: { type: Number, default: 0, min: 0, max: 9999 },
    awayScore: { type: Number, default: 0, min: 0, max: 9999 },
    status: { type: String, maxlength: 40, default: 'scheduled' },
    venue: { type: String, default: '', maxlength: 160 },
    courtPitch: { type: String, default: '', maxlength: 120 },
    referee: { type: String, default: '', maxlength: 120 },
    clock: { type: String, default: '00:00', maxlength: 20 },
    currentPeriod: { type: Number, default: 1, min: 1, max: 20 },
    scheduledTime: { type: String, default: '', maxlength: 80 },
    events: { type: [MatchEventSubSchema], default: [] },
    metrics: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const PlayerRecordSchema = new Schema(
  {
    playerId: { type: String, required: true, unique: true, maxlength: 80 },
    name: { type: String, required: true, maxlength: 120 },
    sport: { type: String, required: true, maxlength: 40 },
    team: { type: String, default: '', maxlength: 120 },
    role: { type: String, default: '', maxlength: 80 },
    jerseyNumber: { type: Number, default: 0, min: 0, max: 999 },
    age: { type: Number, default: 18, min: 5, max: 99 },
    status: {
      type: String,
      enum: ['active', 'injured', 'suspended', 'probation'],
      default: 'active',
    },
    metrics: { type: Schema.Types.Mixed, default: {} },
    tierData: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const AcademicProject: mongoose.Model<any> =
  (mongoose.models.AcademicProject as mongoose.Model<any>) ||
  mongoose.model('AcademicProject', AcademicProjectSchema);
export const TelemetrySample: mongoose.Model<any> =
  (mongoose.models.TelemetrySample as mongoose.Model<any>) ||
  mongoose.model('TelemetrySample', TelemetrySampleSchema);
export const RfidScan: mongoose.Model<any> =
  (mongoose.models.RfidScan as mongoose.Model<any>) ||
  mongoose.model('RfidScan', RfidScanSchema);
export const MatchRecord: mongoose.Model<any> =
  (mongoose.models.MatchRecord as mongoose.Model<any>) ||
  mongoose.model('MatchRecord', MatchRecordSchema);
export const PlayerRecord: mongoose.Model<any> =
  (mongoose.models.PlayerRecord as mongoose.Model<any>) ||
  mongoose.model('PlayerRecord', PlayerRecordSchema);
