import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Reserve } from './reserve.entity';
import { Pair } from './pair.entity';

@Entity()
export class WatchList {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Pair, pair => pair.watchlist)
  @JoinColumn({ name: 'pair_id' })
  pair: Pair;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  date: Date;
}
