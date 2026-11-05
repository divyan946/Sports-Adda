export type SportType = 'soccer' | 'basketball' | 'football' | 'tennis' | 'baseball' | 'cricket';

export type OrgTier = 'youth' | 'school' | 'pro';

export type UserRole = 'admin' | 'coach' | 'referee' | 'parent' | 'player';

export interface SportConfig {
  id: SportType;
  name: string;
  icon: string;
  accentColor: string;
  secondaryColor: string;
  periodName: string; // "Half", "Quarter", "Set", "Inning"
  totalPeriods: number;
  periodDurationMinutes: number;
  scoringUnit: string; // "Goals", "Points", "Runs", "Games"
  statsKeys: {
    key: string;
    label: string;
    type: 'number' | 'percentage' | 'text';
    isKeyMetric?: boolean;
  }[];
  eventTypes: {
    id: string;
    label: string;
    points: number;
    icon: string;
  }[];
}

export interface PlayerMetric {
  [key: string]: string | number | boolean;
}

export interface Player {
  id: string;
  name: string;
  jerseyNumber: number;
  position: string;
  sport: SportType;
  teamId: string;
  avatarUrl: string;
  age: number;
  status: 'active' | 'injured' | 'suspended' | 'probation';
  // Dynamic Sport Metrics stored in JSONB equivalent
  metrics: PlayerMetric;
  // Tier specific data
  tierData: {
    // Youth
    parentName?: string;
    parentEmail?: string;
    parentPhone?: string;
    medicalClearance?: boolean;
    coppaConsent?: boolean;
    // School
    gpa?: number;
    academicEligibility?: 'eligible' | 'warning' | 'ineligible';
    studentId?: string;
    gradeLevel?: string;
    // Pro
    contractEnd?: string;
    salaryAnnual?: number;
    injuryRiskScore?: number; // 0-100
    trainingLoadIndex?: number;
    biometricSyncStatus?: 'synced' | 'pending' | 'offline';
  };
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  sport: SportType;
  tier: OrgTier;
  logo: string;
  division: string;
  primaryColor: string;
  wins: number;
  losses: number;
  draws: number;
  points: number;
  standing: number;
  coachName: string;
  homeVenue: string;
  netRunRate?: number;
}

export interface MatchEvent {
  id: string;
  timestamp: string;
  matchMinute: number;
  period: number;
  type: string; // 'goal', 'foul', 'yellow_card', '3pt_basket', 'ace', etc.
  teamId: string;
  playerId?: string;
  playerName?: string;
  description: string;
  scoreSnapshot: {
    home: number;
    away: number;
  };
}

export interface Match {
  id: string;
  sport: SportType;
  tier: OrgTier;
  homeTeam: Team;
  awayTeam: Team;
  homeScore: number;
  awayScore: number;
  periodScores?: {
    home: number[];
    away: number[];
  };
  status: 'scheduled' | 'live' | 'halftime' | 'finished' | 'delayed';
  currentPeriod: number;
  clock: string; // e.g. "64:20" or "08:45"
  isClockRunning: boolean;
  scheduledTime: string;
  venue: string;
  courtPitch: string;
  referee: string;
  refereeAssignedStatus: 'confirmed' | 'pending' | 'conflict';
  events: MatchEvent[];
  isSimulatedApiFeed?: boolean;
  ticketPrice?: number;
  ticketsSold?: number;
}

export interface TournamentMatch {
  id: string;
  round: number;
  matchNumber: number;
  homeTeam?: Team;
  awayTeam?: Team;
  homeScore?: number;
  awayScore?: number;
  winnerTeamId?: string;
  nextMatchId?: string;
  date: string;
  court: string;
}

export interface FinancialMetric {
  totalRevenue: number;
  monthlyRecurringTuition: number;
  registrationFeesCollected: number;
  ticketSalesRevenue: number;
  pendingInvoices: number;
  payoutStatus: 'available' | 'in_transit' | 'scheduled';
  recentTransactions: {
    id: string;
    description: string;
    amount: number;
    category: 'registration' | 'tuition' | 'tickets' | 'merch' | 'payout' | 'withdrawal';
    date: string;
    status: 'succeeded' | 'pending' | 'refunded';
    customer: string;
    sport: SportType;
    tier: OrgTier;
  }[];
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: 'league_alert' | 'tournament' | 'academic' | 'pro_scouting' | 'general';
  priority: 'urgent' | 'high' | 'normal';
  sport: SportType | 'all';
  tier: OrgTier | 'all';
  author: string;
  publishedAt: string;
  readTime: string;
  coverImage: string;
  hasPushSent: boolean;
  engagement: {
    views: number;
    likes: number;
  };
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  sport: SportType;
  tier: OrgTier;
  organizationName: string;
  avatarUrl: string;
  verified: boolean;
  sportsIdNumber: string; // e.g. "SA-PRO-9842"
  kycStatus: 'verified' | 'pending' | 'unverified';
  licenseOrCertificate?: string;
  emergencyContact?: string;
  twoFactorEnabled: boolean;
  memberSince: string;
  bio?: string;
  upiVpa?: string;
}
