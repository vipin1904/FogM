import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(6).max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const trainLegInputSchema = z.object({
  trainNumber: z.string().trim().min(3).max(12),
  trainName: z.string().trim().min(2).max(100),
  fromStationCode: z.string().trim().min(2).max(6).transform((s) => s.toUpperCase()),
  fromStationName: z.string().trim().min(2).max(80),
  toStationCode: z.string().trim().min(2).max(6).transform((s) => s.toUpperCase()),
  toStationName: z.string().trim().min(2).max(80),
  scheduledDepartureIso: z.string().datetime({ offset: true }),
  scheduledArrivalIso: z.string().datetime({ offset: true }),
  departurePlatform: z.string().trim().max(10).optional(),
  arrivalPlatform: z.string().trim().max(10).optional(),
});

export const createJourneySchema = z.object({
  title: z.string().trim().min(3).max(120).optional(),
  passengerCount: z.number().int().min(1).max(20).default(1),
  preferredBufferMinutes: z.number().int().min(0).max(90).default(10),
  customStationTransferMinutes: z.number().int().min(3).max(60).optional(),
  isDemo: z.boolean().default(true),
  legs: z.array(trainLegInputSchema).min(2).max(5),
});

export const updatePreferencesSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  defaultBufferMinutes: z.number().int().min(0).max(90).optional(),
  notificationPreferences: z
    .object({
      inAppEnabled: z.boolean(),
      snsEmailOrSmsEnabled: z.boolean(),
      notifyOnModerate: z.boolean(),
      notifyOnHigh: z.boolean(),
      notifyOnCritical: z.boolean(),
      notifyOnRecovery: z.boolean(),
      notifyOnAlternatives: z.boolean(),
    })
    .optional(),
});

export const simulateSchema = z.object({
  action: z.enum([
    'ON_TIME',
    'DELAY_10',
    'DELAY_25',
    'DELAY_45',
    'CONNECTING_DELAYED',
    'PLATFORM_CHANGE',
    'CRITICAL_DELAY',
    'ALTERNATIVE_AVAILABLE',
    'RESET',
  ]),
});
