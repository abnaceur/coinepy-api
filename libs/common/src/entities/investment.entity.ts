import { Entity, Column, PrimaryGeneratedColumn, OneToMany, JoinColumn, ManyToOne } from 'typeorm';
import { Pair } from './pair.entity';
import { Account } from './account.entity';

@Entity()
export class Investment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'invested_amount', nullable: true })
  investedAmount: string;

  @Column({ name: 'purchase_token_price', nullable: true })
  purchaseTokenPrice: string;

  @Column({ name: 'cutLost', nullable: true })
  cutLost: string;

  @Column({ name: 'retreived_amount', nullable: true })
  retreivedAmount: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  purchaseDate: Date;

  @Column({ name: 'token_address', nullable: true })
  tokenAddress: string;

  @Column({ name: 'blockchain', nullable: false })
  blockchain: string;

  @ManyToOne(() => Pair, pair => pair.investments)
  @JoinColumn({ name: 'pair_id' })
  pair: Pair;

  @ManyToOne(() => Account, account => account.investments)
  @JoinColumn({ name: 'account_id' })
  account: Account;
}
