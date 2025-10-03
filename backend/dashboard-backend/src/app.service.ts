// THIS FILE IS FOR DEMO 
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'This is server page ';
  }
}
