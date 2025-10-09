import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DevicesModule } from './devices/devices.module';
import { DeviceData } from './devices/device.entity';
import { MqttService } from './mqtt/mqtt.service'; // ✅ added MQTT service

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost', // or your server IP if using from another machine
      port: 5432,
      username: 'postgres',
      password: 'admin',
      database: 'iotdb',
      entities: [DeviceData],
      synchronize: true, // ✅ auto table creation for dev only
    }),

    // ✅ import devices module for /devices route
    DevicesModule,

    // ✅ register repository for MQTT service usage
    TypeOrmModule.forFeature([DeviceData]),
  ],

  // ✅ add providers so NestJS runs MQTT subscriber
  providers: [MqttService],
})
export class AppModule {}
