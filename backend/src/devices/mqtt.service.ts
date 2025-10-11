import { Injectable, OnModuleInit } from '@nestjs/common';
import { connect } from 'mqtt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceData } from './device.entity';
import * as dotenv from 'dotenv';

dotenv.config();

@Injectable()
export class MqttService implements OnModuleInit {
  private client;

  constructor(
    @InjectRepository(DeviceData)
    private readonly deviceRepo: Repository<DeviceData>,
  ) {}

  onModuleInit() {
    const brokerHost = process.env.broker_host;
    const brokerPort = process.env.broker_port;
    const username = process.env.broker_username;
    const password = process.env.broker_password;
    const topic = process.env.publish_topic;
    const brokerUrl = `mqtt://${brokerHost}:${brokerPort}`;

    this.client = connect(brokerUrl, { username, password });

    this.client.on('connect', () => {
      console.log(`✅ Connected to MQTT broker at ${brokerUrl}`);
      this.client.subscribe(topic, (err) => {
        if (err) console.error('❌ Subscription error:', err);
        else console.log(`📡 Subscribed to topic: ${topic}`);
      });
    });

    this.client.on('message', async (topic, message) => {
      try {
        const payload = JSON.parse(message.toString());
        let intVal = payload.Int_val;

        if (typeof intVal === 'string') {
          try {
            intVal = JSON.parse(intVal);
          } catch {
            intVal = {};
          }
        }

        // Normalize keys (like "PH TEMP")
        const normalized = Object.keys(intVal || {}).reduce((acc, key) => {
          acc[key.replace(/\s+/g, '').toUpperCase()] = intVal[key];
          return acc;
        }, {} as Record<string, any>);

        const data = {
          deviceId: payload['Device Id'] || payload.deviceId || 'unknown',
          time: formatTimestamp(payload['Time Stamp']),
          BOD: parseNumber(normalized?.BOD),
          COD: parseNumber(normalized?.COD),
          TSS: parseNumber(normalized?.TSS),
          pH: parseNumber(normalized?.PH),
          Temp: parseNumber(normalized?.PHTEMP || normalized?.PHTEMPERATURE),
          RSSI: parseNumber(payload?.RSSI),
          Firm_Ver: payload?.Firm_Ver || 'Unknown',
        };

        await this.deviceRepo.save(data);
        console.log('✅ Data Saved:', data);
      } catch (err) {
        console.error('❌ MQTT message error:', err.message);
      }
    });
  }
}

function parseNumber(value: any): number {
  if (value === undefined || value === null) return 0;
  if (typeof value === 'string') {
    const num = parseFloat(value.replace(/[^\d.-]/g, ''));
    return isNaN(num) ? 0 : num;
  }
  if (typeof value === 'number') return value;
  return 0;
}

function formatTimestamp(ts: string): string {
  try {
    const [datePart, timePart] = ts.split(',');
    const [yy, mm, dd] = datePart.split('/').map(Number);
    const [hh, mi, ss] = timePart.split(':').map(Number);
    return new Date(2000 + yy, mm - 1, dd, hh, mi, ss).toISOString();
  } catch {
    return new Date().toISOString();
  }
}
