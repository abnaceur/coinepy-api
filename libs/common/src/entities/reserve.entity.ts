import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Pair } from './pair.entity';
import { Price } from './price.entity';

@Entity()
export class Reserve {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  reserve0: number;

  @Column() 
  reserve1: number;

  @Column({ name: 'token0_id' })
  token0Id: number;

  @Column({ name: 'token1_id' })
  token1Id: number;

  @ManyToOne(() => Pair, pair => pair.reserves)
  @JoinColumn({ name: 'pair_id' })
  pair: Pair;

  @OneToMany(() => Price, price => price.reserve)
  prices: Price[];
  
}
