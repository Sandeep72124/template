// HANDLES ROUTE
// Handles incoming HTTP requests for devices (/devices).
// Calls the service to get data.
//Acts like a waiter → takes request from frontend and asks the service for data.
import { Controller, Get, Post, Body } from '@nestjs/common';
import { DevicesService } from './devices.service';

@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Get()
  findAll() {
    return this.devicesService.getData(); 
  }

  @Post()
  create(@Body() data: any) {
    return this.devicesService.addData(data); 
  }
}
