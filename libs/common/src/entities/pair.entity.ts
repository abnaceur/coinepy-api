import { Entity, Column, PrimaryGeneratedColumn, OneToMany, JoinColumn } from 'typeorm';
import { Reserve } from './reserve.entity';
import { Investment } from './investment.entity';
import { WatchList } from './watch-list.entity';

@Entity()
export class Pair {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  pairAddress: string;

  @Column('text') // Assuming contractABI is a JSON string
  contractABI: string;

  @Column()
  blockchain: string;

  @OneToMany(() => Reserve, reserve => reserve.pair)
  @JoinColumn({ name: 'reserve_ids' })
  reserves: Reserve[]; 

  @OneToMany(() => Investment, investment => investment.pair)
  @JoinColumn({ name: 'investment_ids' })
  investments: Investment[];

  @OneToMany(() => WatchList, watchList => watchList.pair)
  @JoinColumn({ name: 'reserve_ids' })
  watchlist: WatchList[];  
}
 