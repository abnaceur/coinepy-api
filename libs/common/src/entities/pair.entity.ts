import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Reserve } from './reserve.entity';

@Entity()
export class Pair {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  pairAddress: string;

  @Column('text') // Assuming contractABI is a JSON string
  contractABI: string;

  
  @OneToMany(() => Reserve, reserve => reserve.pair)
  reserves: Reserve[];
}
 