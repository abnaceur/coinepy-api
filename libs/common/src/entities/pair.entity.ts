import { Entity, Column, PrimaryGeneratedColumn, OneToMany, JoinColumn } from 'typeorm';
import { Reserve } from './reserve.entity';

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
}
 