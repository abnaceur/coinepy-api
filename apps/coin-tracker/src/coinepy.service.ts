import { Injectable, Inject, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { GatewayRepository } from "./gateway.repository";
import { Pair, Price, Reserve, Token, WatchList } from "@app/common/entities";
import { DataSource, Repository } from "typeorm";
import { GatewayService } from "./gateway.service";
import { Cron } from "@nestjs/schedule";
import { MailingService } from "./mailing/mailing.service";

@Injectable()
export class CoinepyService {
  private readonly logger = new Logger(CoinepyService.name);
  // Zero-based offsets. A second worker can take a different interval.
  private readonly startRange = Number(process.env.TRACKER_START || 0);
  private readonly endRange = Number(process.env.TRACKER_END || 350);

  constructor(
    private readonly datasource: DataSource,
    @InjectRepository(Pair)
    private readonly gatewayRepository: GatewayRepository,
    @InjectRepository(WatchList)
    private readonly watchlistRepository: Repository<WatchList>,
    private readonly mailingService: MailingService,
    private readonly gatewayService: GatewayService
  ) {}

  getQueryRunner() {
    return this.datasource.createQueryRunner();
  }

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
      // .where("token.id IS NOT NULL AND price.id IS NOT NULL") // Add this condition for non-empty tokens and prices
      .getMany();

    return pairs;
  }

  async createWatchList(createWatchListDto: any): Promise<any> {
    const { pairId } = createWatchListDto;
    // const queryRunner = this.getQueryRunner();

    try {
      // Assuming Pair entity has an id property
      const pairExists = await this.gatewayRepository
        .createQueryBuilder("pair")
        .where("pair.id = :pairId", { pairId })
        .getOneOrFail();

      if (!pairExists) {
        throw new NotFoundException(`Pair with id ${pairId} not found`);
      }

      const watchList = {
        pair: pairExists,
        // date: date, // Make sure to assign the date property
      };

      // const rerveRepository = queryRunner.manager.getRepository(WatchList);

      this.watchlistRepository.save(watchList);
      return true;
    } catch (e) {
      this.logger.log("An error occured createWatchList ", e);
    }
  }

  calculateGrowthPercentage(prices) {
    if (prices.length < 2) {
      return 0; // Not enough data to calculate percentage change
    }

    const initialPrice = parseFloat(prices[0].value);
    const finalPrice = parseFloat(prices[prices.length - 1].value);

    let percentageChange = ((finalPrice - initialPrice) / initialPrice) * 100;
    // if (finalPrice < initialPrice) percentageChange *= -1;

    // Format the result to two decimal places
    let formattedPercentageChange = percentageChange.toFixed(4);

    console.log("formattedPercentageChange :", formattedPercentageChange);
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

    let parsList = [];
    pairs.forEach((pair) => {
      if (pair.reserves[0])
        if (pair.reserves[0].tokens.length > 0) {
          const growthPercentage = this.calculateGrowthPercentage(
            pair.reserves[0].prices
          );
          pair.reserves[0].growthPercentage = growthPercentage;
          parsList.push(pair);
        }
    });

    if (parsList.length > 0) return parsList;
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
  async runWithDelay(pairsList, delay, chunkSize, callback) {
    let index = 0;

    const processChunk = async () => {
      const chunk = pairsList.slice(index, index + chunkSize);
      index += chunkSize;

      console.log("Count :", index);

      if (chunk.length === 0 || index >= pairsList.length) {
        this.logger.log("All pairs price has been calculated.");
        clearInterval(intervalId);
      } else {
        try {
          await callback(chunk);
        } catch (error) {
          console.error("Error in callback:", error);
          clearInterval(intervalId);
        }
      }
    };

    const intervalId = setInterval(processChunk, delay);

    // Process the initial chunk immediately
    await processChunk();
  }

  async calculatePrice() {
    try {
      const pairsList = await this.gatewayRepository
        .createQueryBuilder("pair")
        .leftJoinAndSelect("pair.reserves", "reserve")
        .leftJoinAndSelect("reserve.prices", "price")
        .leftJoinAndSelect("reserve.tokens", "token")
        .skip(this.startRange) // Skip pairs before the start of the range
        .take(this.endRange - this.startRange) // Limit the number of pairs within the range
        .getMany();

      const delay = 1000; // 1 second
      const chunkSize = 20;

      await this.runWithDelay(pairsList, delay, chunkSize, async (chunk) => {
        const promises = chunk.map(async (pairToken) => {
          try {
            let reserve0,
              reserve1 = null;

            let results = await this.gatewayService.getPairReserves(pairToken);

            if (results && pairToken.reserves[0]) {
              const tokens = pairToken.reserves[0].tokens;
              if (tokens[1] && tokens[0]) {
                reserve0 = results.reserve0;
                reserve1 = results.reserve1;

                this.logger.log("Calculate value ...");
                const token0Value =
                  this.gatewayService.calculateWethBridgValues(
                    reserve0,
                    tokens[0].decimal,
                    reserve1,
                    tokens[1].decimal
                  );

                this.logger.log("Update reserve ...");
                await this.gatewayService.updateReserve(
                  reserve0,
                  reserve1,
                  pairToken.id,
                  pairToken.reserves[0].id
                );

                this.logger.log("Save price ...");
                await this.gatewayService.savePrice(
                  token0Value,
                  pairToken.reserves[0].id
                );
              }
            }
          } catch (error) {
            console.error("Error processing pair:", error);
          }
        });

        await Promise.all(promises);
      });

      return { code: 200, msg: "Price has been updated" };
    } catch (e) {
      console.error("Error calculating price:", e);
      return { code: 500, msg: "Internal server error" };
    }
  }

  async checkGrowthNotifictaion() {
    const fiveHoursAgo = new Date();
    fiveHoursAgo.setHours(fiveHoursAgo.getHours() - 1);

    let tokensPOriceBytime = await this.gatewayRepository
      .createQueryBuilder("pair")
      .leftJoinAndSelect("pair.reserves", "reserve")
      .leftJoinAndSelect(
        "reserve.prices",
        "price",
        "price.date >= :fiveHoursAgo",
        { fiveHoursAgo }
      )
      .leftJoinAndSelect("reserve.tokens", "token")
      // .where("token.id IS NOT NULL AND price.id IS NOT NULL") // Add this condition for non-empty tokens and prices
      .skip(this.startRange) // Skip pairs before the start of the range
      .take(this.endRange - this.startRange) // Limit the number of pairs within the range
      .getMany();

    let growth = 0;
    let growthTokens = "";
    let isGrowth = false;

    if (tokensPOriceBytime.length > 0) {
      await this.removeWatchList();
      tokensPOriceBytime.forEach(async (pair, idx) => {
        if (pair.reserves[0])
          if (pair.reserves[0].tokens[0] && pair.reserves[0].tokens[1])
            if (
              pair.reserves[0].tokens[0].tokenName &&
              pair.reserves[0].tokens[1].tokenName
            )
              if (pair.reserves.length > 0 && pair.reserves[0].prices) {
                growth = this.calculateGrowthPercentage(
                  pair.reserves[0].prices
                );

                // this.logger.log(
                //   `${idx}: - ${pair.reserves[0].tokens[0].tokenName} growth is `,
                //   growth
                // );

                if (growth >= 3) {
                  this.createWatchList({ pairId: pair.id });
                  isGrowth = true;
                  growthTokens =
                    growthTokens +
                    ` Growth for token ${pair.reserves[0].tokens[0].tokenName} /
          ${pair.reserves[0].tokens[1].tokenName} in the last 5 hours is ${growth} % <br></br> <br></br>`;

                  //       this.logger.log(
                  //         `Growth for token ${pair.reserves[0].tokens[0].tokenName} /
                  // ${pair.reserves[0].tokens[1].tokenName} is ${growth} %`
                  //       );
                }
              } else this.logger.log("Error while retreiving price", pair);
      });

      let msgEmail = {
        to: process.env.ALERT_RECIPIENT || "demo@example.invalid",
        subject: "COINEPY BUMP DETECTED",
        text: growthTokens,
        from: process.env.MAIL_DEFAULT_EMAIL || "demo@example.invalid",
        template: "./send-email",
        context: {
          subject: "COINEPY BUMP DETECTED",
          title: "COINEPY | YOU WAY TO GROWTH",
          text: growthTokens,
        },
      };
      this.logger.log("Sending email started...");
      if (isGrowth) {
        this.mailingService.sendEmail(msgEmail);
      }
      this.logger.log("Sending email ended...");
    }
  }

  async removeWatchList(): Promise<any> {
    const result = await this.gatewayRepository
      .createQueryBuilder("watchlist")
      .delete()
      .from(WatchList)
      .execute();

    if (result.affected === 0) {
      this.logger.log("No WatchList records found");
      // throw new NotFoundException(`No WatchList records found`);
    }

    return result;
  }

  // @Cron("* * * * * *") // Run every second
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
