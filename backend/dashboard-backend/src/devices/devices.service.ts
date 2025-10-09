//HANDLES LOGIC
// Contains the business logic for devices.
// Talks to database (PostgreSQL via Prisma/TypeORM).
//Acts like the chef → does the actual cooking (logic/database work).
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceData } from './device.entity';

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(DeviceData)
    private readonly deviceRepository: Repository<DeviceData>,
  ) {}

  async getData() {
    return await this.deviceRepository.find({ order: { time: 'ASC' } });
  }

  async addData(newData: Partial<DeviceData>) {
    const data = this.deviceRepository.create(newData);
    return await this.deviceRepository.save(data);
  }
}
