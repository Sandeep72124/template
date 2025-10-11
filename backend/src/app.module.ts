import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { DevicesModule } from './devices/devices.module';
import { DeviceData } from './devices/device.entity';
import { MqttService } from './devices/mqtt.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'admin',
      database: 'iotdb',
      entities: [DeviceData],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([DeviceData]),
    DevicesModule,
  ],
  providers: [MqttService],
})
export class AppModule {}
