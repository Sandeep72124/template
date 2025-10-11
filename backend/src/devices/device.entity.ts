import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class DeviceData {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  deviceId: string;

  @Column({ nullable: true })
  time: string;

  @Column('float', { nullable: true })
  BOD: number;

  @Column('float', { nullable: true })
  COD: number;

  @Column('float', { nullable: true })
  TSS: number;

  @Column('float', { nullable: true })
  pH: number;

  @Column('float', { nullable: true })
  Temp: number;

  @Column('float', { nullable: true })
  RSSI: number;

  @Column({ nullable: true })
  Firm_Ver: string;
}
