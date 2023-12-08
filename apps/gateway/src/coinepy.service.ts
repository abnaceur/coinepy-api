import { Injectable, Inject, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { GatewayRepository } from "./gateway.repository";
import { Pair, Price, Reserve, Token } from "@app/common/entities";
import { DataSource } from "typeorm";
import { GatewayService } from "./gateway.service";
import { Cron } from "@nestjs/schedule";
import { MailingService } from "./mailing/mailing.service";

@Injectable()
export class CoinepyService {
  private readonly logger = new Logger(CoinepyService.name);

  constructor(
    private readonly datasource: DataSource,
    @InjectRepository(Pair)
    private readonly gatewayRepository: GatewayRepository,
    private readonly mailingService: MailingService,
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

  calculateGrowthPercentage(prices) {
    if (prices.length < 2) {
      return 0; // Not enough data to calculate percentage change
    }
  
    const initialPrice = parseFloat(prices[0].value);
    const finalPrice = parseFloat(prices[prices.length - 1].value);
  
    const percentageChange = ((finalPrice - initialPrice) / initialPrice) * 100;
  
    // Format the result to two decimal places
    const formattedPercentageChange = percentageChange.toFixed(4);
  
    return parseFloat(formattedPercentageChange); // Convert the string back to a float
  }
  

  async getAllByTimeAndToken(hour, token) {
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
      .leftJoinAndSelect(
        "reserve.tokens",
        "token",
        "token.tokenName = :token",
        { token }
      )
      .getMany();

    if (pairs[0].reserves[0].tokens.length > 0) {
      const growthPercentage = this.calculateGrowthPercentage(
        pairs[0].reserves[0].prices
      );
      pairs[0].reserves[0].growthPercentage = growthPercentage;
      return pairs;
    }

    return {
      code: 200,
      data: null,
      msg: `Token ${token} not found.`,
    };
  }

  async getAll(page = 1, pageSize = 10) {
    const pairs = await this.gatewayRepository
      .createQueryBuilder("pair")
      .leftJoinAndSelect("pair.reserves", "reserve")
      .leftJoinAndSelect("reserve.prices", "price")
      .leftJoinAndSelect("reserve.tokens", "token")
      .skip((page - 1) * pageSize) // Calculate the number of items to skip based on the page and pageSize
      .take(pageSize) // Set the number of items to return per page
      .getMany();
  
    return pairs;
  }
  

  async calculatePrice() {
    let pairsList = await this.getAll();
    let savedPrice;

    pairsList.forEach(async (pairToken) => {
      // Get new reserve
      let reserve0,
        reserve1 = null;
      let results = await this.gatewayService.getPairReserves(pairToken);

      if (results) {
        reserve0 = results.reserve0;
        reserve1 = results.reserve1;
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

        // //  save price
        await this.gatewayService.savePrice(
          token0Value,
          pairToken.reserves[0].id
        );
      }
    });

    return { code: 200, msg: "Price has been updatedw" };
  }

  async checkGrowthNotifictaion() {
    let tokensPOriceBytime = await this.getAllByTime(48);
    let growth = 0;
    if (tokensPOriceBytime.length > 0) {
      tokensPOriceBytime.forEach(async (pair) => {
        if (pair.reserves.length > 0 && pair.reserves[0].prices) {
          growth = this.calculateGrowthPercentage(pair.reserves[0].prices);

          let msgEmail = {
            to: "demo@example.invalid",
            subject: "COINEPY BUMP DETECTED",
            text: `Growth for token ${pair.reserves[0].tokens[0].tokenName} /
            ${pair.reserves[0].tokens[1].tokenName} is ${growth} is ${growth}`,
            from: "demo@example.invalid",
            template: "./send-email",
            context: {
              subject: "COINEPY BUMP DETECTED",
              title: "COINEPY | YOU WAY TO GROWTH",
              text: `Growth for token ${pair.reserves[0].tokens[0].tokenName} /
              ${pair.reserves[0].tokens[1].tokenName} in the last 5 hours is ${growth}`,
            },
          };

          if (growth >= 3) this.mailingService.sendEmail(msgEmail);
          this.logger.log(
            `Growth for token ${pair.reserves[0].tokens[0].tokenName} /
            ${pair.reserves[0].tokens[1].tokenName} is ${growth} %`
          );
        } else this.logger.log("Error while retreiving price", pair);
      });
    }
  }

  @Cron("*/10 * * * *") // Run every minute
  async handleCron() {
    this.logger.log(
      "Cron job is running... a new coin price calculation will be executed"
    );
    // Call calculate price
    await this.calculatePrice();

    // Calculate growth Rate in the last 5 hours
    await this.checkGrowthNotifictaion();

    this.logger.log(
      "Cron job finished task... a new coin price calculation has been executed"
    );
  }
}
