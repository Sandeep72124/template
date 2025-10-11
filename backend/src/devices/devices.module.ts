import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DevicesController } from './devices.controller';
import { DevicesService } from './devices.service';
import { DeviceData } from './device.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DeviceData])],
  controllers: [DevicesController],
  providers: [DevicesService],
})
export class DevicesModule {}
