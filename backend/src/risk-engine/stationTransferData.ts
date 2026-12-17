export interface StationTransferProfile {
  code: string;
  name: string;
  baseTransferMinutes: number;
  platformChangeMinutes: number;
  notes: string;
}

/**
 * Curated baseline transfer times for major Indian Railway junctions.
 * Used when a passenger does not supply a custom station transfer time.
 * Always marked clearly in the UI whether station-specific or generic estimate.
 */
export const INDIAN_STATION_TRANSFER_PROFILES: Record<string, StationTransferProfile> = {
  NDLS: {
    code: 'NDLS',
    name: 'New Delhi',
    baseTransferMinutes: 16,
    platformChangeMinutes: 8,
    notes: '16 platforms with busy foot-over-bridges and escalators.',
  },
  DLI: {
    code: 'DLI',
    name: 'Old Delhi Junction',
    baseTransferMinutes: 15,
    platformChangeMinutes: 7,
    notes: 'Major junction with crowded concourse during peak hours.',
  },
  HW: {
    code: 'HW',
    name: 'Haridwar Junction',
    baseTransferMinutes: 10,
    platformChangeMinutes: 5,
    notes: 'Medium junction; foot-over-bridge transfer between platforms 1-9.',
  },
  CNB: {
    code: 'CNB',
    name: 'Kanpur Central',
    baseTransferMinutes: 15,
    platformChangeMinutes: 7,
    notes: 'High-volume junction with long platforms.',
  },
  HWH: {
    code: 'HWH',
    name: 'Howrah Junction',
    baseTransferMinutes: 18,
    platformChangeMinutes: 8,
    notes: '23 platforms across Old and New Complexes.',
  },
  MMCT: {
    code: 'MMCT',
    name: 'Mumbai Central',
    baseTransferMinutes: 12,
    platformChangeMinutes: 5,
    notes: 'Well-signposted terminal platforms.',
  },
  BRC: {
    code: 'BRC',
    name: 'Vadodara Junction',
    baseTransferMinutes: 12,
    platformChangeMinutes: 6,
    notes: 'Busy Western Railway junction.',
  },
  SBC: {
    code: 'SBC',
    name: 'KSR Bengaluru',
    baseTransferMinutes: 14,
    platformChangeMinutes: 6,
    notes: '10 platforms connected by subway and foot-over-bridge.',
  },
  MAS: {
    code: 'MAS',
    name: 'MGR Chennai Central',
    baseTransferMinutes: 16,
    platformChangeMinutes: 7,
    notes: 'Large terminal with suburban-to-express walking distance.',
  },
  PNBE: {
    code: 'PNBE',
    name: 'Patna Junction',
    baseTransferMinutes: 14,
    platformChangeMinutes: 6,
    notes: '10 platforms with heavy passenger interchange.',
  },
  LKO: {
    code: 'LKO',
    name: 'Lucknow Charbagh',
    baseTransferMinutes: 14,
    platformChangeMinutes: 6,
    notes: 'Busy northern interchange.',
  },
  ADI: {
    code: 'ADI',
    name: 'Ahmedabad Junction',
    baseTransferMinutes: 14,
    platformChangeMinutes: 6,
    notes: '12 platforms with wide concourse.',
  },
};

export const DEFAULT_STATION_TRANSFER_MINUTES = 14;
export const DEFAULT_UNKNOWN_PLATFORM_PENALTY_MINUTES = 4;
export const DEFAULT_DIFFERENT_PLATFORM_PENALTY_MINUTES = 6;

export function getStationTransferProfile(stationCode: string): StationTransferProfile | null {
  const normalized = stationCode.trim().toUpperCase();
  return INDIAN_STATION_TRANSFER_PROFILES[normalized] ?? null;
}
