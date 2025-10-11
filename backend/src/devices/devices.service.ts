import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceData } from './device.entity';

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(DeviceData)
    private readonly deviceRepo: Repository<DeviceData>,
  ) {}

  findAll() {
    return this.deviceRepo.find();
  }

  create(data: any) {
    const newData = this.deviceRepo.create(data);
    return this.deviceRepo.save(newData);
  }
}
