import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Pair } from './pair.entity';
import { Price } from './price.entity';
import { Token } from './token.entity';

@Entity()
export class Reserve {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  reserve0: string;

  @Column() 
  reserve1: string;

  @ManyToOne(() => Pair, pair => pair.reserves)
  @JoinColumn({ name: 'pair_id' })
  pair: Pair;

  @OneToMany(() => Price, price => price.reserve)
  @JoinColumn({ name: 'price_ids' })
  prices: Price[];

  @OneToMany(() => Token, token => token.reserve)
  @JoinColumn({ name: 'token_ids' })
  tokens: Token[];
  
}
