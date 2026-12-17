import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import type { AlertNotification, Journey, UserRecord } from '../models/types.js';
import { hashPassword } from '../utils/crypto.js';

export interface IDataStore {
  getUserByEmail(email: string): Promise<UserRecord | null>;
  getUserById(userId: string): Promise<UserRecord | null>;
  saveUser(user: UserRecord): Promise<void>;

  listJourneysByUser(userId: string): Promise<Journey[]>;
  listAllActiveJourneys(): Promise<Journey[]>;
  getJourney(journeyId: string): Promise<Journey | null>;
  saveJourney(journey: Journey): Promise<void>;
  deleteJourney(journeyId: string): Promise<void>;

  listAlertsByUser(userId: string): Promise<AlertNotification[]>;
  saveAlertIfNew(alert: AlertNotification): Promise<boolean>;
  markAlertRead(alertId: string, userId: string): Promise<boolean>;
  markAllAlertsRead(userId: string): Promise<void>;
}

function createInitialDemoUser(): UserRecord {
  return {
    userId: 'usr_demo_passenger',
    email: 'demo@fogm.in',
    name: 'Aarav Sharma (Demo)',
    passwordHash: hashPassword('FogM2026!'),
    defaultBufferMinutes: 10,
    notificationPreferences: {
      inAppEnabled: true,
      snsEmailOrSmsEnabled: false,
      notifyOnModerate: false,
      notifyOnHigh: true,
      notifyOnCritical: true,
      notifyOnRecovery: true,
      notifyOnAlternatives: true,
    },
    createdAtIso: new Date().toISOString(),
  };
}

export class InMemoryDataStore implements IDataStore {
  private usersById = new Map<string, UserRecord>();
  private usersByEmail = new Map<string, UserRecord>();
  private journeys = new Map<string, Journey>();
  private alertsById = new Map<string, AlertNotification>();
  private alertEventKeys = new Set<string>();

  constructor() {
    const demoUser = createInitialDemoUser();
    this.usersById.set(demoUser.userId, demoUser);
    this.usersByEmail.set(demoUser.email.toLowerCase(), demoUser);
  }

  async getUserByEmail(email: string): Promise<UserRecord | null> {
    return this.usersByEmail.get(email.trim().toLowerCase()) ?? null;
  }

  async getUserById(userId: string): Promise<UserRecord | null> {
    return this.usersById.get(userId) ?? null;
  }

  async saveUser(user: UserRecord): Promise<void> {
    this.usersById.set(user.userId, user);
    this.usersByEmail.set(user.email.trim().toLowerCase(), user);
  }

  async listJourneysByUser(userId: string): Promise<Journey[]> {
    return Array.from(this.journeys.values())
      .filter((j) => j.userId === userId)
      .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
  }

  async listAllActiveJourneys(): Promise<Journey[]> {
    return Array.from(this.journeys.values()).filter((j) => j.status === 'ACTIVE');
  }

  async getJourney(journeyId: string): Promise<Journey | null> {
    return this.journeys.get(journeyId) ?? null;
  }

  async saveJourney(journey: Journey): Promise<void> {
    this.journeys.set(journey.journeyId, structuredClone(journey));
  }

  async deleteJourney(journeyId: string): Promise<void> {
    this.journeys.delete(journeyId);
  }

  async listAlertsByUser(userId: string): Promise<AlertNotification[]> {
    return Array.from(this.alertsById.values())
      .filter((a) => a.userId === userId)
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  }

  async saveAlertIfNew(alert: AlertNotification): Promise<boolean> {
    if (this.alertEventKeys.has(alert.eventKey)) {
      return false;
    }
    this.alertEventKeys.add(alert.eventKey);
    this.alertsById.set(alert.alertId, structuredClone(alert));
    return true;
  }

  async markAlertRead(alertId: string, userId: string): Promise<boolean> {
    const alert = this.alertsById.get(alertId);
    if (!alert || alert.userId !== userId) return false;
    alert.read = true;
    return true;
  }

  async markAllAlertsRead(userId: string): Promise<void> {
    for (const alert of this.alertsById.values()) {
      if (alert.userId === userId) {
        alert.read = true;
      }
    }
  }
}

export class DynamoDbDataStore implements IDataStore {
  private doc: DynamoDBDocumentClient;
  private usersTable: string;
  private journeysTable: string;
  private alertsTable: string;

  constructor() {
    const client = new DynamoDBClient({
      region: process.env.AWS_REGION || 'ap-south-1',
    });
    this.doc = DynamoDBDocumentClient.from(client);
    this.usersTable = process.env.DYNAMODB_TABLE_USERS || 'fogm-users-dev';
    this.journeysTable = process.env.DYNAMODB_TABLE_JOURNEYS || 'fogm-journeys-dev';
    this.alertsTable = process.env.DYNAMODB_TABLE_ALERTS || 'fogm-alerts-dev';
  }

  async getUserByEmail(email: string): Promise<UserRecord | null> {
    const res = await this.doc.send(
      new QueryCommand({
        TableName: this.usersTable,
        IndexName: 'EmailIndex',
        KeyConditionExpression: 'email = :email',
        ExpressionAttributeValues: { ':email': email.trim().toLowerCase() },
        Limit: 1,
      })
    );
    return (res.Items?.[0] as UserRecord | undefined) ?? null;
  }

  async getUserById(userId: string): Promise<UserRecord | null> {
    const res = await this.doc.send(
      new GetCommand({
        TableName: this.usersTable,
        Key: { userId },
      })
    );
    return (res.Item as UserRecord | undefined) ?? null;
  }

  async saveUser(user: UserRecord): Promise<void> {
    await this.doc.send(
      new PutCommand({
        TableName: this.usersTable,
        Item: { ...user, email: user.email.trim().toLowerCase() },
      })
    );
  }

  async listJourneysByUser(userId: string): Promise<Journey[]> {
    const res = await this.doc.send(
      new QueryCommand({
        TableName: this.journeysTable,
        IndexName: 'UserJourneysIndex',
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: { ':userId': userId },
      })
    );
    return ((res.Items as Journey[] | undefined) ?? []).sort((a, b) =>
      b.updatedAtIso.localeCompare(a.updatedAtIso)
    );
  }

  async listAllActiveJourneys(): Promise<Journey[]> {
    const res = await this.doc.send(
      new ScanCommand({
        TableName: this.journeysTable,
        FilterExpression: '#status = :active',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: { ':active': 'ACTIVE' },
      })
    );
    return (res.Items as Journey[] | undefined) ?? [];
  }

  async getJourney(journeyId: string): Promise<Journey | null> {
    const res = await this.doc.send(
      new GetCommand({
        TableName: this.journeysTable,
        Key: { journeyId },
      })
    );
    return (res.Item as Journey | undefined) ?? null;
  }

  async saveJourney(journey: Journey): Promise<void> {
    await this.doc.send(
      new PutCommand({
        TableName: this.journeysTable,
        Item: journey,
      })
    );
  }

  async deleteJourney(journeyId: string): Promise<void> {
    await this.doc.send(
      new DeleteCommand({
        TableName: this.journeysTable,
        Key: { journeyId },
      })
    );
  }

  async listAlertsByUser(userId: string): Promise<AlertNotification[]> {
    const res = await this.doc.send(
      new QueryCommand({
        TableName: this.alertsTable,
        IndexName: 'UserAlertsIndex',
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: { ':userId': userId },
      })
    );
    return ((res.Items as AlertNotification[] | undefined) ?? []).sort((a, b) =>
      b.createdAtIso.localeCompare(a.createdAtIso)
    );
  }

  async saveAlertIfNew(alert: AlertNotification): Promise<boolean> {
    try {
      await this.doc.send(
        new PutCommand({
          TableName: this.alertsTable,
          Item: alert,
          ConditionExpression: 'attribute_not_exists(eventKey)',
        })
      );
      return true;
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'ConditionalCheckFailedException') {
        return false;
      }
      throw err;
    }
  }

  async markAlertRead(alertId: string, userId: string): Promise<boolean> {
    const alerts = await this.listAlertsByUser(userId);
    const target = alerts.find((a) => a.alertId === alertId);
    if (!target) return false;
    await this.doc.send(
      new UpdateCommand({
        TableName: this.alertsTable,
        Key: { eventKey: target.eventKey },
        UpdateExpression: 'SET #read = :true',
        ExpressionAttributeNames: { '#read': 'read' },
        ExpressionAttributeValues: { ':true': true },
      })
    );
    return true;
  }

  async markAllAlertsRead(userId: string): Promise<void> {
    const alerts = await this.listAlertsByUser(userId);
    await Promise.all(
      alerts.filter((a) => !a.read).map((a) => this.markAlertRead(a.alertId, userId))
    );
  }
}

let singletonStore: IDataStore | null = null;

export function getDataStore(): IDataStore {
  if (!singletonStore) {
    if (process.env.FOGM_MODE === 'aws' && process.env.DYNAMODB_TABLE_JOURNEYS) {
      singletonStore = new DynamoDbDataStore();
    } else {
      singletonStore = new InMemoryDataStore();
    }
  }
  return singletonStore;
}
