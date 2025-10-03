//HANDLES LOGIC
// Contains the business logic for devices.
// Talks to database (PostgreSQL via Prisma/TypeORM).
//Acts like the chef → does the actual cooking (logic/database work).
import { Injectable } from '@nestjs/common';

@Injectable()
export class DevicesService {
  private deviceData = [
    { time: '10:00', BOD: 12, COD: 18, TSS: 20, pH: 7.1, Temp: 27 },
    { time: '10:30' ,BOD: 14, COD: 15, TSS: 22, pH: 7.2, Temp: 28},
    { time: '11:00', BOD: 15, COD: 35, TSS: 25, pH: 7.3, Temp: 29 },
    { time: '11:30' ,BOD: 17, COD: 17, TSS: 30, pH: 7.4, Temp: 30},
    { time: '12:00' ,BOD: 18, COD: 30, TSS: 32, pH: 7.5, Temp: 31},
  ];

  getData() {
    return this.deviceData; 
  }

  addData(newData: any) {
    this.deviceData.push(newData);
    return { message: 'Data added successfully', data: newData };
  }
}
