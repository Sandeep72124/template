import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class DeviceData {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  deviceId: string;

  @Column({ type: 'timestamp' })
  time: Date;

  @Column('float')
  BOD: number;

  @Column('float')
  COD: number;

  @Column('float')
  TSS: number;

  @Column('float')
  pH: number;

  @Column('float')
  Temp: number;

  @CreateDateColumn()
  createdAt: Date;
}
