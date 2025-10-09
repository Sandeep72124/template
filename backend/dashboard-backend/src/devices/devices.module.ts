import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DevicesController } from './devices.controller';
import { DevicesService } from './devices.service';
import { DeviceData } from './device.entity';
import { MqttService } from '../mqtt/mqtt.service';

@Module({
  imports: [TypeOrmModule.forFeature([DeviceData])], // 🟢 THIS IS CRUCIAL
  controllers: [DevicesController],
  providers: [DevicesService, MqttService],
})
export class DevicesModule {}
