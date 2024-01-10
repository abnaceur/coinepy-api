import { Entity, Column, PrimaryGeneratedColumn, OneToMany, JoinColumn, ManyToOne } from 'typeorm';
import { Pair } from './pair.entity';
import { Investment } from './investment.entity';

@Entity()
export class Account {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'wallet_address', nullable: false })
  walletAddress: string;

  @Column({ name: 'email', nullable: true })
  email: string;

  @Column({ name: 'is_active', nullable: false, default: true })
  isActive: boolean;

  @OneToMany(() => Investment, investment => investment.account)
  @JoinColumn({ name: 'investment_ids' })
  investments: Investment[];
}
