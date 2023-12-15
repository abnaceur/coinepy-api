import { Entity, Column, PrimaryGeneratedColumn, OneToMany, OneToOne, JoinColumn, ManyToOne } from 'typeorm';
import { Reserve } from './reserve.entity';

@Entity()
export class Token {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'token_name' })
  tokenName: string;

  @Column({ name: 'token_address', nullable: true })
  tokenAddress: string;

  @Column({ name: 'token_symbol', nullable: true })
  tokenSymbol: string;

  @Column()
  decimal: number;

  @ManyToOne(() => Reserve, reserve => reserve.tokens)
  @JoinColumn({ name: 'reserve_id' })
  reserve: Reserve;
}
