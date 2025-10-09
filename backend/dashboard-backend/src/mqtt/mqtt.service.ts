import { Injectable, OnModuleInit } from '@nestjs/common';
import { connect } from 'mqtt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceData } from '../devices/device.entity';

@Injectable()
export class MqttService implements OnModuleInit {
  private client;

  constructor(
    @InjectRepository(DeviceData)
    private readonly deviceRepo: Repository<DeviceData>,
  ) {}

  onModuleInit() {
    this.client = connect('mqtt://192.168.1.14:1883'); // change this to your broker

    this.client.on('connect', () => {
      console.log('✅ Connected to MQTT Broker');
      this.client.subscribe('device/data'); // topic where device publishes
    });

    this.client.on('message', async (topic, message) => {
      try {
        const payload = JSON.parse(message.toString());
        console.log('📩 Received MQTT Data:', payload);

        const newEntry = this.deviceRepo.create({
          deviceId: payload.deviceId,
          time: new Date().toISOString(),
          BOD: payload.BOD,
          COD: payload.COD,
          TSS: payload.TSS,
          pH: payload.pH,
          Temp: payload.Temp,
          createdAt: new Date(),
        });

        await this.deviceRepo.save(newEntry);
        console.log('✅ Saved to database');
      } catch (err) {
        console.error('❌ Error saving MQTT data:', err.message);
      }
    });
  }
}
