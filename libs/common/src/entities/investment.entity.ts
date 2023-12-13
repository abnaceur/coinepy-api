import { Entity, Column, PrimaryGeneratedColumn, OneToMany, JoinColumn, ManyToOne } from 'typeorm';
import { Pair } from './pair.entity';

@Entity()
export class Investment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  investedAmount: string;

  @Column()
  purchaseTokenPrice: string;

  @Column()
  cutLost: string;

  @Column()
  retreivedAmount: string;

  @Column()
  purchaseDate: string;

  @ManyToOne(() => Pair, pair => pair.investments)
  @JoinColumn({ name: 'pair_id' })
  pair: Pair;
}
 