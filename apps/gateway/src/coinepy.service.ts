import { Injectable, Inject } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { GatewayRepository } from "./gateway.repository";
import { Pair, Price, Reserve, Token } from "@app/common/entities";
import { DataSource } from "typeorm";
import { GatewayService } from "./gateway.service";

@Injectable()
export class CoinepyService {
  constructor(
    private readonly datasource: DataSource,
    @InjectRepository(Pair)
    private readonly gatewayRepository: GatewayRepository,
    private readonly gatewayService: GatewayService
  ) {}

  async getAllByTime(hour) {
    const fiveHoursAgo = new Date();
    fiveHoursAgo.setHours(fiveHoursAgo.getHours() - hour);

    const pairs = await this.gatewayRepository
      .createQueryBuilder("pair")
      .leftJoinAndSelect("pair.reserves", "reserve")
      .leftJoinAndSelect(
        "reserve.prices",
        "price",
        "price.date >= :fiveHoursAgo",
        { fiveHoursAgo }
      )
      .leftJoinAndSelect("reserve.tokens", "token")
      .getMany();

    return pairs;
  }

  async getAllByTimeAndToken(hour, token) {
    const fiveHoursAgo = new Date();
    fiveHoursAgo.setHours(fiveHoursAgo.getHours() - hour);

    console.log("====> :", token);

    const pairs = await this.gatewayRepository
      .createQueryBuilder("pair")
      .leftJoinAndSelect("pair.reserves", "reserve")
      .leftJoinAndSelect(
        "reserve.prices",
        "price",
        "price.date >= :fiveHoursAgo",
        { fiveHoursAgo }
      )
      .leftJoinAndSelect(
        "reserve.tokens",
        "token",
        "token.tokenName = :token",
        { token }
      )
      .getMany();

      if (pairs[0].reserves[0].tokens.lenght > 0)
        return pairs;
      return {
        code: 200,
        data: null,
        msg: `Token ${token} not found.`
      }
  }

  async getAll() {
    const pairs = await this.gatewayRepository
      .createQueryBuilder("pair")
      .leftJoinAndSelect("pair.reserves", "reserve")
      .leftJoinAndSelect("reserve.prices", "price")
      .leftJoinAndSelect("reserve.tokens", "token")
      .getMany();

    return pairs;
  }

  async calculatePrice() {
    let pairsList = await this.getAll();
    let savedPrice;

    pairsList.forEach(async (pairToken) => {
      // Get new reserve
      const { reserve0, reserve1 } = await this.gatewayService.getPairReserves(
        pairToken
      );

      // calculate price
      const token0Value = this.gatewayService.calculateWethBridgValues(
        reserve0,
        pairToken.reserves[0].tokens[0].decimal,
        reserve1,
        pairToken.reserves[0].tokens[1].decimal
      );

      // // save new reserve
      await this.gatewayService.updateReserve(
        reserve0,
        reserve1,
        pairToken.id,
        pairToken.reserves[0].id
      );

      // console.log("reservereCreated", reservereCreated);
      // //  save price
      await this.gatewayService.savePrice(
        token0Value,
        pairToken.reserves[0].id
      );
    });

    return { code: 200, msg: "Price has been updatedw" };
  }
}
