import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Reserve } from './reserve.entity';

@Entity()
export class Token {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'token_name' })
  tokenName: string;

  @Column()
  decimal: number;

  @OneToMany(() => Reserve, reserve => reserve.pair)
  reserves: Reserve[];
}
