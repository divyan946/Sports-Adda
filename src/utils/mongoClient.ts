export interface MongoHealth {
  connected: boolean;
  mode: 'mongodb' | 'local-fallback';
  reason?: 'none' | 'unset' | 'placeholder' | 'auth_failed' | 'network';
}

export interface SaveResult {
  ok: boolean;
  mode: 'mongodb' | 'local';
  error?: string;
}

function formatApiError(errBody: unknown, fallback: string): string {
  if (!errBody || typeof errBody !== 'object') return fallback;
  const body = errBody as { error?: string; issues?: { path?: (string | number)[]; message?: string }[] };
  if (Array.isArray(body.issues) && body.issues.length > 0) {
    const first = body.issues[0];
    const field = Array.isArray(first.path) && first.path.length > 0 ? `${first.path.join('.')}: ` : '';
    return `${body.error || fallback} (${field}${first.message || 'invalid value'})`;
  }
  return body.error || fallback;
}

export async function checkMongoHealth(): Promise<MongoHealth> {
  try {
    const res = await fetch('/api/health', { method: 'GET', cache: 'no-store' });
    if (!res.ok) {
      return { connected: false, mode: 'local-fallback', reason: 'network' };
    }
    const data = await res.json();
    return {
      connected: Boolean(data?.connected),
      mode: data?.connected ? 'mongodb' : 'local-fallback',
      reason: data?.reason,
    };
  } catch {
    return { connected: false, mode: 'local-fallback', reason: 'network' };
  }
}

export async function fetchAcademicFromMongo<T>(): Promise<T | null> {
  try {
    const res = await fetch('/api/academic', { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function saveAcademicToMongo<T>(payload: T): Promise<SaveResult> {
  try {
    const res = await fetch('/api/academic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      return {
        ok: false,
        mode: 'local',
        error: formatApiError(errBody, 'Failed to save to MongoDB.'),
      };
    }
    return { ok: true, mode: 'mongodb' };
  } catch {
    return { ok: false, mode: 'local', error: 'Network error while saving to MongoDB.' };
  }
}

export async function postTelemetryToMongo(sample: {
  deviceId?: string;
  athleteId?: string;
  heartRateBpm: number;
  coreTempC: number;
  sprintKmh: number;
  ambientTempC: number;
  humidityPct: number;
  lightningKm: number;
  batteryPct: number;
}): Promise<boolean> {
  try {
    const res = await fetch('/api/telemetry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(sample),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function postRfidScanToMongo(sportsId: string, gate: string): Promise<boolean> {
  try {
    const res = await fetch('/api/rfid-scans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({ sportsId, gate }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export interface MongoMatchEventDTO {
  id: string;
  timestamp: string;
  matchMinute: number;
  period: number;
  type: string;
  teamId: string;
  playerId?: string;
  playerName?: string;
  description: string;
  scoreSnapshot: { home: number; away: number };
}

export interface MongoMatchDTO {
  matchId: string;
  sport: string;
  tier?: 'youth' | 'school' | 'pro';
  homeTeam: string;
  awayTeam: string;
  homeTeamId?: string;
  awayTeamId?: string;
  homeShortName?: string;
  awayShortName?: string;
  homeScore: number;
  awayScore: number;
  status: string;
  venue?: string;
  courtPitch?: string;
  referee?: string;
  clock?: string;
  currentPeriod?: number;
  scheduledTime?: string;
  events?: MongoMatchEventDTO[];
  metrics?: Record<string, string | number | boolean>;
}

export interface MongoPlayerDTO {
  playerId: string;
  name: string;
  sport: string;
  team: string;
  role: string;
  jerseyNumber?: number;
  age?: number;
  status?: 'active' | 'injured' | 'suspended' | 'probation';
  metrics?: Record<string, string | number | boolean>;
  tierData?: Record<string, string | number | boolean>;
}

export async function fetchMatchesFromMongo(): Promise<MongoMatchDTO[]> {
  try {
    const res = await fetch('/api/matches', { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function saveMatchToMongo(match: MongoMatchDTO): Promise<SaveResult> {
  try {
    const res = await fetch('/api/matches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(match),
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      return {
        ok: false,
        mode: 'local',
        error: formatApiError(errBody, 'Failed to save match.'),
      };
    }
    return { ok: true, mode: 'mongodb' };
  } catch {
    return { ok: false, mode: 'local', error: 'Network error while saving match.' };
  }
}

export async function fetchPlayersFromMongo(): Promise<MongoPlayerDTO[]> {
  try {
    const res = await fetch('/api/players', { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function savePlayerToMongo(player: MongoPlayerDTO): Promise<SaveResult> {
  try {
    const res = await fetch('/api/players', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(player),
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      return {
        ok: false,
        mode: 'local',
        error: formatApiError(errBody, 'Failed to save player.'),
      };
    }
    return { ok: true, mode: 'mongodb' };
  } catch {
    return { ok: false, mode: 'local', error: 'Network error while saving player.' };
  }
}
