import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CloudLightning,
  Copy,
  Cpu,
  Download,
  HeartPulse,
  Pause,
  Play,
  QrCode,
  Radio,
  ShieldAlert,
  Thermometer,
} from 'lucide-react';
import { computeZScoreAnomaly } from '../utils/mlEngine';
import { postRfidScanToMongo, postTelemetryToMongo } from '../utils/mongoClient';
import { UserProfile } from '../types';

interface IotTelemetryHubProps {
  onTriggerSafetyAlert: (title: string, message: string) => void;
  currentUser?: UserProfile | null;
}

interface TelemetrySample {
  seq: number;
  time: string;
  heartRateBpm: number;
  coreTempC: number;
  sprintKmh: number;
  batteryPct: number;
  lightningKm: number;
  ambientTempC: number;
  humidityPct: number;
}

interface GateScanLog {
  id: string;
  sportsId: string;
  holderName: string;
  gate: string;
  status: 'granted' | 'flagged';
  timestamp: string;
}

const KNOWN_PASSES: Record<string, string> = {
  'APG-DIR-2026-001': 'Divyan Jain (Team Lead / Director)',
  'APG-TEAM-2026-002': 'Soham (AI/ML Lead)',
  'APG-TEAM-2026-003': 'Kalpesh (IoT Lead)',
  'APG-TEAM-2026-004': 'Vedika (Security & QA Lead)',
  'APG-COACH-8841': 'Marcus Vance (Head Coach)',
  'APG-OFFICIAL-3392': 'Elena Rostova (Match Official)',
  'APG-GUARD-7712': 'Sarah Chen (Guardian)',
  'APG-ATHLETE-1049': 'Alex Mercer (Athlete)',
};

const HARDWARE_BOM = [
  { component: 'ESP32-WROOM-32 Dev Board', interface: 'Wi-Fi / MQTT / HTTP', pins: 'Core MCU (3.3V)', purpose: 'Edge aggregation & packet dispatch' },
  { component: 'MAX30102 Optical HR/SpO2', interface: 'I2C', pins: 'SDA: GPIO21 · SCL: GPIO22', purpose: 'Athlete heart-rate telemetry stream' },
  { component: 'DHT22 Temp / Humidity Sensor', interface: '1-Wire Digital', pins: 'DATA: GPIO4', purpose: 'Ambient heat stress index calculation' },
  { component: 'RC522 RFID / NFC Reader', interface: 'SPI', pins: 'SS:5 · SCK:18 · MOSI:23 · MISO:19', purpose: 'Stadium gate pass accreditation scan' },
  { component: 'AS3935 Lightning Sensor', interface: 'I2C / IRQ', pins: 'IRQ: GPIO27 · SDA:21 · SCL:22', purpose: 'Strike distance check (< 8 km auto-pause)' },
];

const ESP32_SKETCH = `// ESP32 Wearable + Lightning Safety Node (MQTT / HTTP JSON)
#include <WiFi.h>
#include <HTTPClient.h>

const char* ENDPOINT = "https://your-server.example/api/iot/telemetry";

void sendTelemetry(int hrBpm, float coreTempC, float sprintKmh, float lightningKm) {
  HTTPClient http;
  http.begin(ENDPOINT);
  http.addHeader("Content-Type", "application/json");
  String payload = "{\\"node\\":\\"ESP32-VEST-01\\",\\"hrBpm\\":" + String(hrBpm) +
                   ",\\"coreTempC\\":" + String(coreTempC, 1) +
                   ",\\"sprintKmh\\":" + String(sprintKmh, 1) +
                   ",\\"lightningKm\\":" + String(lightningKm, 1) + "}";
  http.POST(payload);
  http.end();
}`;

function formatNow(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function buildInitialSamples(): TelemetrySample[] {
  const base: TelemetrySample[] = [];
  const hrSeries = [148, 151, 154, 150, 153, 157, 155, 159, 156, 158, 161, 157];
  const ltSeries = [18.4, 17.9, 17.2, 16.8, 16.4, 15.9, 16.1, 15.6, 15.2, 14.8, 14.5, 14.2];
  for (let i = 0; i < hrSeries.length; i++) {
    base.push({
      seq: i + 1,
      time: `T-${(hrSeries.length - 1 - i) * 2}s`,
      heartRateBpm: hrSeries[i],
      coreTempC: Number((37.4 + (i % 4) * 0.1).toFixed(1)),
      sprintKmh: Number((22.5 + ((i * 1.7) % 6.2)).toFixed(1)),
      batteryPct: 86,
      lightningKm: ltSeries[i],
      ambientTempC: 28,
      humidityPct: 62,
    });
  }
  return base;
}

export const IotTelemetryHub: React.FC<IotTelemetryHubProps> = ({
  onTriggerSafetyAlert,
  currentUser,
}) => {
  const [samples, setSamples] = useState<TelemetrySample[]>(() => buildInitialSamples());
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [scanInput, setScanInput] = useState<string>('APG-ATHLETE-1049');
  const [gateScans, setGateScans] = useState<GateScanLog[]>([
    {
      id: 'scan-1',
      sportsId: 'APG-COACH-8841',
      holderName: 'Marcus Vance (Head Coach)',
      gate: 'North Pitch Gate A',
      status: 'granted',
      timestamp: '09:14:22',
    },
    {
      id: 'scan-2',
      sportsId: 'APG-OFFICIAL-3392',
      holderName: 'Elena Rostova (Match Official)',
      gate: 'Officials Tunnel B',
      status: 'granted',
      timestamp: '09:18:05',
    },
  ]);
  const [packetDraft, setPacketDraft] = useState<string>(
    '{"hrBpm": 164, "coreTempC": 37.9, "sprintKmh": 27.4, "lightningKm": 12.6, "ambientTempC": 29, "humidityPct": 64}'
  );
  const [packetStatus, setPacketStatus] = useState<string | null>(null);
  const [copiedSketch, setCopiedSketch] = useState<boolean>(false);

  const latest = samples[samples.length - 1];

  const hrAnomaly = useMemo(() => {
    const history = samples.slice(0, -1).map((s) => s.heartRateBpm);
    return computeZScoreAnomaly(history, latest.heartRateBpm);
  }, [samples, latest.heartRateBpm]);

  const lightningHazard = latest.lightningKm < 8;
  const heatIndexC = useMemo(() => {
    return Number((latest.ambientTempC + 0.055 * (latest.humidityPct - 50) * (latest.ambientTempC - 14.5) * 0.4).toFixed(1));
  }, [latest.ambientTempC, latest.humidityPct]);

  useEffect(() => {
    if (!isStreaming) return;
    const timer = window.setInterval(() => {
      setSamples((prev) => {
        const last = prev[prev.length - 1];
        const nextHr = Math.min(198, Math.max(122, last.heartRateBpm + Math.round((Math.random() - 0.46) * 8)));
        const nextLt = Number(Math.min(24, Math.max(3.2, last.lightningKm + (Math.random() - 0.52) * 1.4)).toFixed(1));
        const nextSample: TelemetrySample = {
          seq: last.seq + 1,
          time: formatNow(),
          heartRateBpm: nextHr,
          coreTempC: Number(Math.min(39.6, Math.max(36.9, last.coreTempC + (Math.random() - 0.48) * 0.2)).toFixed(1)),
          sprintKmh: Number(Math.min(34.5, Math.max(14.0, 21 + Math.random() * 11)).toFixed(1)),
          batteryPct: Math.max(12, last.batteryPct - (last.seq % 15 === 0 ? 1 : 0)),
          lightningKm: nextLt,
          ambientTempC: last.ambientTempC,
          humidityPct: last.humidityPct,
        };
        return [...prev.slice(-19), nextSample];
      });
    }, 1500);

    return () => window.clearInterval(timer);
  }, [isStreaming]);

  const injectAnomaly = (kind: 'lightning' | 'heartrate') => {
    setSamples((prev) => {
      const last = prev[prev.length - 1];
      const injected: TelemetrySample =
        kind === 'lightning'
          ? {
              ...last,
              seq: last.seq + 1,
              time: formatNow(),
              lightningKm: 5.4,
            }
          : {
              ...last,
              seq: last.seq + 1,
              time: formatNow(),
              heartRateBpm: 194,
              coreTempC: 39.2,
              sprintKmh: 33.4,
            };
      return [...prev.slice(-19), injected];
    });

    if (kind === 'lightning') {
      onTriggerSafetyAlert(
        'IoT Lightning Alert (< 8 km)',
        'Field sensor WX-NODE-02 detected a cloud-to-ground strike at 5.4 km. Outdoor play auto-paused for 30 minutes.'
      );
    } else {
      onTriggerSafetyAlert(
        'Wearable Biometric Anomaly',
        'ESP32-VEST-01 reported HR 194 bpm & core temp 39.2 °C (z-score spike). Sideline medical review advised.'
      );
    }
  };

  const handleIngestPacket = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(packetDraft);
      const hr = Number(parsed.hrBpm);
      const temp = Number(parsed.coreTempC);
      const sprint = Number(parsed.sprintKmh);
      const lt = Number(parsed.lightningKm);
      const amb = Number(parsed.ambientTempC ?? latest.ambientTempC);
      const hum = Number(parsed.humidityPct ?? latest.humidityPct);

      if ([hr, temp, sprint, lt].some((n) => Number.isNaN(n))) {
        setPacketStatus('Invalid numeric field in JSON payload.');
        return;
      }

      const incoming: TelemetrySample = {
        seq: latest.seq + 1,
        time: formatNow(),
        heartRateBpm: Math.min(220, Math.max(40, Math.round(hr))),
        coreTempC: Number(Math.min(42, Math.max(34, temp)).toFixed(1)),
        sprintKmh: Number(Math.min(45, Math.max(0, sprint)).toFixed(1)),
        batteryPct: latest.batteryPct,
        lightningKm: Number(Math.max(0.1, lt).toFixed(1)),
        ambientTempC: amb,
        humidityPct: hum,
      };
      setSamples((prev) => [...prev.slice(-19), incoming]);
      setPacketStatus(`Ingested packet #${incoming.seq} at ${incoming.time}.`);
      void postTelemetryToMongo({
        deviceId: 'ESP32-VEST-01',
        athleteId: 'ATH-001',
        heartRateBpm: incoming.heartRateBpm,
        coreTempC: incoming.coreTempC,
        sprintKmh: incoming.sprintKmh,
        ambientTempC: incoming.ambientTempC,
        humidityPct: incoming.humidityPct,
        lightningKm: incoming.lightningKm,
        batteryPct: incoming.batteryPct,
      });

      if (incoming.lightningKm < 8) {
        onTriggerSafetyAlert(
          'IoT Lightning Alert (< 8 km)',
          `Ingested reading reported lightning strike at ${incoming.lightningKm} km. Pause protocol triggered.`
        );
      }
    } catch {
      setPacketStatus('Could not parse JSON. Check braces, quotes, and commas.');
    }
  };

  const handleGateScan = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = scanInput.trim().toUpperCase();
    if (!cleaned) return;
    const passRegistry: Record<string, string> = { ...KNOWN_PASSES };
    if (currentUser?.sportsIdNumber) {
      passRegistry[currentUser.sportsIdNumber.toUpperCase()] = `${currentUser.name} (${currentUser.role})`;
    }
    const holder = passRegistry[cleaned];
    const entry: GateScanLog = {
      id: `scan-${Date.now()}`,
      sportsId: cleaned,
      holderName: holder || 'Unrecognized credential',
      gate: 'Main RFID Turnstile 1',
      status: holder ? 'granted' : 'flagged',
      timestamp: formatNow(),
    };
    setGateScans((prev) => [entry, ...prev].slice(0, 8));
    void postRfidScanToMongo(cleaned, entry.gate);
  };

  const handleExportTelemetryCsv = () => {
    const headers = ['Seq', 'Time', 'HeartRateBPM', 'CoreTempC', 'SprintKmh', 'BatteryPct', 'LightningKm', 'AmbientTempC', 'HumidityPct'];
    const rows = samples.map((s) => [
      s.seq,
      s.time,
      s.heartRateBpm,
      s.coreTempC,
      s.sprintKmh,
      s.batteryPct,
      s.lightningKm,
      s.ambientTempC,
      s.humidityPct,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'apex-pitch-iot-telemetry.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySketch = () => {
    navigator.clipboard?.writeText(ESP32_SKETCH);
    setCopiedSketch(true);
    setTimeout(() => setCopiedSketch(false), 1800);
  };

  // Waveform SVG for Heart Rate
  const w = 560;
  const h = 155;
  const padL = 38;
  const padR = 12;
  const padT = 14;
  const padB = 24;
  const minHr = 110;
  const maxHr = 205;
  const xPos = (i: number) =>
    padL + (i / Math.max(1, samples.length - 1)) * (w - padL - padR);
  const yPos = (val: number) =>
    padT + ((maxHr - Math.min(maxHr, Math.max(minHr, val))) / (maxHr - minHr)) * (h - padT - padB);
  const hrPoints = samples.map((s, i) => `${xPos(i).toFixed(1)},${yPos(s.heartRateBpm).toFixed(1)}`).join(' ');

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#2C2D28] pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[#A8A79F]">
            <span>IoT &amp; Hardware Integration</span>
            <span aria-hidden="true">·</span>
            <span>Simulated ESP32 Feed</span>
            <span aria-hidden="true">·</span>
            <span>Z-Score Anomaly Engine</span>
          </div>
          <h2 className="text-2xl font-bold text-[#F2F1EC] tracking-tight">
            IoT Telemetry &amp; Smart Pitch Hub
          </h2>
          <p className="text-sm text-[#A8A79F] max-w-2xl">
            Demonstrates hardware-to-software ingestion across wearable biometric vests, weather and lightning safety nodes, and RFID stadium gate validation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsStreaming((v) => !v)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isStreaming
                ? 'bg-[#D97706] hover:bg-[#B45309] text-white'
                : 'bg-[#2F855A] hover:bg-[#276E4B] text-white'
            }`}
          >
            {isStreaming ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isStreaming ? 'Pause stream' : 'Start live stream'}</span>
          </button>
          <button
            type="button"
            onClick={() => injectAnomaly('lightning')}
            className="px-3 py-2 rounded-lg bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-xs font-medium text-[#FBBF24] cursor-pointer whitespace-nowrap shrink-0"
          >
            Test lightning alert
          </button>
          <button
            type="button"
            onClick={() => injectAnomaly('heartrate')}
            className="px-3 py-2 rounded-lg bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-xs font-medium text-[#FCA5A5] cursor-pointer whitespace-nowrap shrink-0"
          >
            Test HR spike
          </button>
          <button
            type="button"
            onClick={handleExportTelemetryCsv}
            className="px-3 py-2 rounded-lg bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-xs font-medium text-[#6EE7B7] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Hardware Node Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#A8A79F]">
            <span className="flex items-center gap-1.5">
              <HeartPulse className="w-4 h-4 text-[#6EE7B7]" />
              ESP32 Wearable Vest
            </span>
            <span className="font-mono">Bat {latest.batteryPct}%</span>
          </div>
          <p className="text-3xl font-bold font-mono tabular-nums text-[#F2F1EC]">
            {latest.heartRateBpm} <span className="text-sm font-normal text-[#A8A79F]">bpm</span>
          </p>
          <p className={`text-xs ${hrAnomaly.isAnomaly ? 'text-[#FCA5A5] font-medium' : 'text-[#A8A79F]'}`}>
            {hrAnomaly.isAnomaly
              ? `Anomaly detected (z = ${hrAnomaly.zScore} vs mean ${hrAnomaly.mean} bpm)`
              : `Normal band (z = ${hrAnomaly.zScore}) · Core ${latest.coreTempC} °C · ${latest.sprintKmh} km/h`}
          </p>
        </div>

        <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#A8A79F]">
            <span className="flex items-center gap-1.5">
              <CloudLightning className={`w-4 h-4 ${lightningHazard ? 'text-[#FBBF24]' : 'text-[#6EE7B7]'}`} />
              Lightning &amp; Weather Node
            </span>
            <span className="font-mono">Threshold 8.0 km</span>
          </div>
          <p className={`text-3xl font-bold font-mono tabular-nums ${lightningHazard ? 'text-[#FBBF24]' : 'text-[#F2F1EC]'}`}>
            {latest.lightningKm.toFixed(1)} <span className="text-sm font-normal text-[#A8A79F]">km</span>
          </p>
          <p className={`text-xs ${lightningHazard ? 'text-[#FBBF24] font-medium' : 'text-[#A8A79F]'}`}>
            {lightningHazard
              ? 'Hazard active — automated pause protocol triggered'
              : `Clear perimeter · ${latest.ambientTempC} °C · ${latest.humidityPct}% RH`}
          </p>
        </div>

        <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#A8A79F]">
            <span className="flex items-center gap-1.5">
              <Thermometer className="w-4 h-4 text-[#93C5FD]" />
              Heat Stress Index
            </span>
            <span className="font-mono">Packets #{latest.seq}</span>
          </div>
          <p className="text-3xl font-bold font-mono tabular-nums text-[#F2F1EC]">
            {heatIndexC.toFixed(1)} <span className="text-sm font-normal text-[#A8A79F]">°C</span>
          </p>
          <p className="text-xs text-[#A8A79F]">
            {heatIndexC >= 32
              ? 'Schedule mandatory hydration break every 20 minutes'
              : 'Safe thermal band for continuous play'}
          </p>
        </div>
      </div>

      {/* Active Safety Warning Banner when triggered */}
      {(lightningHazard || hrAnomaly.isAnomaly) && (
        <div className="bg-[#241B0B] border border-amber-500/50 rounded-lg p-4 flex items-start gap-3 text-sm text-[#FCD34D]">
          <ShieldAlert className="w-5 h-5 text-[#FBBF24] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold text-[#F2F1EC]">Automated safety rule triggered</p>
            <p className="text-xs text-[#FCD34D]">
              {lightningHazard && `Lightning strike distance (${latest.lightningKm} km) fell below the 8.0 km safety limit. `}
              {hrAnomaly.isAnomaly && `Wearable heart rate (${latest.heartRateBpm} bpm) exceeded 2 standard deviations from rolling baseline (${hrAnomaly.mean} bpm).`}
            </p>
          </div>
        </div>
      )}

      {/* Waveform + RFID Gate Simulator */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#6EE7B7]" />
              <h3 className="text-sm font-semibold text-[#F2F1EC]">Rolling Heart-Rate Telemetry Window</h3>
            </div>
            <span className="text-xs font-mono text-[#A8A79F]">
              {isStreaming ? 'Streaming (1.5 s)' : 'Paused'} · {samples.length} samples
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-[440px] h-44" role="img" aria-label="Heart rate telemetry waveform">
              {[120, 150, 180, 195].map((tick) => (
                <g key={tick}>
                  <line
                    x1={padL}
                    x2={w - padR}
                    y1={yPos(tick)}
                    y2={yPos(tick)}
                    stroke={tick === 180 ? '#EF4444' : '#2C2D28'}
                    strokeDasharray={tick === 180 ? '4 4' : undefined}
                    strokeOpacity={tick === 180 ? 0.8 : 0.9}
                  />
                  <text x={padL - 8} y={yPos(tick) + 4} textAnchor="end" fill="#8A8982" fontSize="10" fontFamily="monospace">
                    {tick}
                  </text>
                </g>
              ))}
              <polyline
                points={hrPoints}
                fill="none"
                stroke="#34D399"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {samples.map((s, i) => (
                <circle
                  key={s.seq}
                  cx={xPos(i)}
                  cy={yPos(s.heartRateBpm)}
                  r={i === samples.length - 1 ? 4.5 : 2.5}
                  fill={s.heartRateBpm >= 180 ? '#EF4444' : '#6EE7B7'}
                />
              ))}
            </svg>
          </div>
          <p className="text-xs text-[#A8A79F]">
            Dashed line marks the 180 bpm high-strain alert threshold. Z-score detector compares incoming packets against the sliding history.
          </p>
        </section>

        {/* RFID / NFC Gate Validation Simulator */}
        <section className="xl:col-span-5 bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[#6EE7B7]" />
            <h3 className="text-sm font-semibold text-[#F2F1EC]">RFID / NFC Gate Access Validator</h3>
          </div>

          <form onSubmit={handleGateScan} className="flex gap-2">
            <input
              type="text"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="Enter ID (e.g. APG-ATHLETE-1049)"
              className="flex-1 min-w-0 bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-xs font-mono text-[#F2F1EC] placeholder-[#7E7D76] focus:outline-none focus:border-[#2F855A]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#2F855A] hover:bg-[#276E4B] text-white rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Verify pass
            </button>
          </form>

          <p className="text-xs text-[#A8A79F]">
            Valid IDs include APG-DIR-2026-001 (Divyan), APG-TEAM-2026-002 (Soham), APG-TEAM-2026-003 (Kalpesh), APG-TEAM-2026-004 (Vedika), and APG-ATHLETE-1049.
          </p>

          <div className="divide-y divide-[#2C2D28] border-t border-[#2C2D28]">
            {gateScans.map((scan) => (
              <div key={scan.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-medium text-[#F2F1EC] truncate">{scan.holderName}</p>
                  <p className="text-[#A8A79F] font-mono truncate">
                    {scan.sportsId} · {scan.gate}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className={scan.status === 'granted' ? 'text-[#6EE7B7] font-semibold' : 'text-[#FCA5A5] font-semibold'}>
                    {scan.status === 'granted' ? 'Granted' : 'Flagged'}
                  </p>
                  <p className="text-[#A8A79F] font-mono">{scan.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* JSON Payload Ingestion & ESP32 Reference Sketch */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-6 bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#6EE7B7]" />
            <h3 className="text-sm font-semibold text-[#F2F1EC]">Manual Sensor Packet Ingestion (JSON)</h3>
          </div>
          <p className="text-xs text-[#A8A79F]">
            Test the telemetry parser with custom sensor values directly before wiring a live MQTT or HTTP broker.
          </p>
          <form onSubmit={handleIngestPacket} className="space-y-3">
            <textarea
              rows={4}
              value={packetDraft}
              onChange={(e) => setPacketDraft(e.target.value)}
              className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg p-3 text-xs font-mono text-[#6EE7B7] focus:outline-none focus:border-[#2F855A]"
            />
            <div className="flex items-center justify-between gap-3">
              <button
                type="submit"
                className="px-4 py-2 bg-[#1F201C] hover:bg-[#2C2D28] border border-[#3E4039] text-[#F2F1EC] rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                Ingest packet
              </button>
              {packetStatus && (
                <span className="text-xs text-[#A8A79F] flex items-center gap-1.5">
                  {packetStatus.startsWith('Ingested') ? (
                    <Check className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                  )}
                  {packetStatus}
                </span>
              )}
            </div>
          </form>
        </section>

        <section className="xl:col-span-6 bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#F2F1EC]">ESP32 Firmware Sender Reference</h3>
            <button
              type="button"
              onClick={handleCopySketch}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F100E] hover:bg-[#252621] border border-[#2C2D28] text-xs text-[#A8A79F] cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedSketch ? <Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSketch ? 'Copied' : 'Copy sketch'}</span>
            </button>
          </div>
          <pre className="bg-[#0B0C0A] border border-[#2C2D28] rounded-lg p-4 text-xs font-mono text-[#E7E5DF] overflow-x-auto leading-relaxed">
            <code>{ESP32_SKETCH}</code>
          </pre>
        </section>
      </div>

      {/* Hardware Bill of Materials & Pinout Reference (Sem 7 Integration) */}
      <section className="bg-[#171815] border border-[#2C2D28] rounded-lg overflow-hidden">
        <div className="p-5 border-b border-[#2C2D28]">
          <h3 className="text-sm font-semibold text-[#F2F1EC]">Hardware Bill of Materials &amp; ESP32 Pinout Spec (Sem 7 Prototype)</h3>
          <p className="text-xs text-[#A8A79F]">
            Reference wiring map for transitioning this simulated ingestion pipeline to physical sensors during Semester 7.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#0F100E] text-[#A8A79F] border-b border-[#2C2D28]">
                <th className="py-3 px-4 font-medium">Hardware Module</th>
                <th className="py-3 px-3 font-medium">Protocol</th>
                <th className="py-3 px-3 font-medium">ESP32 Pin Mapping</th>
                <th className="py-3 px-4 font-medium">Role in System</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2C2D28]">
              {HARDWARE_BOM.map((row) => (
                <tr key={row.component} className="hover:bg-[#1F201C]">
                  <td className="py-3 px-4 font-medium text-[#F2F1EC] whitespace-nowrap">{row.component}</td>
                  <td className="py-3 px-3 text-[#93C5FD] font-mono whitespace-nowrap">{row.interface}</td>
                  <td className="py-3 px-3 text-[#A8A79F] font-mono whitespace-nowrap">{row.pins}</td>
                  <td className="py-3 px-4 text-[#A8A79F]">{row.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
