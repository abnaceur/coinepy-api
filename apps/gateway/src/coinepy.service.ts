import { Injectable, Inject } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { GatewayRepository } from "./gateway.repository";
import { Pair, Price, Reserve, Token } from "@app/common/entities";
import { DataSource } from "typeorm";

@Injectable()
export class CoinepyService {
  constructor(
    private readonly datasource: DataSource,
    @InjectRepository(Pair)
    private readonly gatewayRepository: GatewayRepository
  ) {}

  async getAll() {
    const pairs = await this.gatewayRepository
      .createQueryBuilder("pair")
      .leftJoinAndSelect("pair.reserves", "reserve")
      .leftJoinAndSelect("reserve.prices", "price")
      .leftJoinAndSelect("reserve.tokens", "token")
      .getMany();

    return pairs;
  }
}
