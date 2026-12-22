import { Injectable, Inject, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { GatewayRepository } from "./gateway.repository";
import {
  Account,
  Investment,
  Pair,
  Price,
  Reserve,
  Token,
} from "@app/common/entities";
import { DataSource, Repository } from "typeorm";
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
    private readonly gatewayService: GatewayService,
    @InjectRepository(Investment)
    private readonly investementRepository: Repository<Investment>
  ) {}

  getQueryRunner() {
    return this.datasource.createQueryRunner();
  }

  async getAllByTime(hour, page = 1, pageSize = 10) {
    const fiveHoursAgo = new Date();
    fiveHoursAgo.setHours(fiveHoursAgo.getHours() - hour);

    const [pairs, total] = await this.gatewayRepository
      .createQueryBuilder("pair")
      .leftJoinAndSelect("pair.reserves", "reserve")
      .leftJoinAndSelect(
        "reserve.prices",
        "price",
        "price.date >= :fiveHoursAgo",
        { fiveHoursAgo }
      )
      .leftJoinAndSelect("reserve.tokens", "token")
      .where("price.id IS NOT NULL")
      .andWhere("reserve.id IS NOT NULL")
      .andWhere("token.id IS NOT NULL")
      // .skip((page - 1) * pageSize)
      // .take(pageSize)
      .getManyAndCount();

    if (page === 0) {
      page = 1;
      pageSize = total;
    }

    const totalPages = Math.ceil(total / pageSize);

    return {
      pairs,
      totalPages,
      totalPairs: total,
      currentPage: page,
    };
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
      .where("price.id IS NOT NULL") // Assuming price has an 'id' column, adjust as needed
      .andWhere("reserve.id IS NOT NULL")
      .andWhere("token.id IS NOT NULL") // Assuming token has an 'id' column, adjust as needed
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
    const [pairs, total] = await this.gatewayRepository
      .createQueryBuilder("pair")
      .leftJoinAndSelect("pair.reserves", "reserve")
      .leftJoinAndSelect("reserve.prices", "price")
      .leftJoinAndSelect("reserve.tokens", "token")
      .where("price.id IS NOT NULL")
      .andWhere("reserve.id IS NOT NULL")
      .andWhere("token.id IS NOT NULL")
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount(); // getManyAndCount returns an array [results, total]

    const totalPages = Math.ceil(total / pageSize);

    return {
      pairs,
      totalPages,
      totalPairs: total,
      currentPage: page,
    };
  }

  async runWithDelay(pairsList, delay, chunkSize, callback) {
    let index = 0;

    const intervalId = setInterval(async () => {
      const chunk = pairsList.slice(index, index + chunkSize);
      index += chunkSize;

      if (chunk.length === 0) {
        clearInterval(intervalId);
      } else {
        await callback(chunk);
      }
    }, delay);
  }

  async calculatePrice() {
    try {
      let pairsList = await this.gatewayRepository
        .createQueryBuilder("pair")
        .leftJoinAndSelect("pair.reserves", "reserve")
        .leftJoinAndSelect("reserve.prices", "price")
        .leftJoinAndSelect("reserve.tokens", "token")
        .where("price.id IS NOT NULL")
        .andWhere("reserve.id IS NOT NULL")
        .andWhere("token.id IS NOT NULL")
        .getMany();

      const delay = 1000; // 1 seconds
      const chunkSize = 20;

      await this.runWithDelay(pairsList, delay, chunkSize, async (chunk) => {
        console.log("chunk 222:", chunk.length);

        const promises = chunk.map(async (pairToken, i) => {
          let reserve0,
            reserve1 = null;
          let results = await this.gatewayService.getPairReserves(pairToken);

          if (results)
            if (pairToken.reserves[0])
              if (
                pairToken.reserves[0].tokens[1] &&
                pairToken.reserves[0].tokens[0]
              ) {
                reserve0 = results.reserve0;
                reserve1 = results.reserve1;

                const token0Value =
                  this.gatewayService.calculateWethBridgValues(
                    reserve0,
                    pairToken.reserves[0].tokens[0].decimal,
                    reserve1,
                    pairToken.reserves[0].tokens[1].decimal
                  );

                await this.gatewayService.updateReserve(
                  reserve0,
                  reserve1,
                  pairToken.id,
                  pairToken.reserves[0].id
                );

                await this.gatewayService.savePrice(
                  token0Value,
                  pairToken.reserves[0].id
                );
              }
        });

        await Promise.all(promises);
      });

      return { code: 200, msg: "Price has been updated" };
    } catch (e) {
      return { code: 500, msg: e };
    }
  }

  async checkGrowthNotifictaion() {
    let tokensPOriceBytime = await this.getAllByTime(2, 0);
    let growth = 0;
    let growthTokens = "";
    let isGrowth = false;

    if (tokensPOriceBytime.pairs?.length > 0) {
      tokensPOriceBytime.pairs.forEach(async (pair) => {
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

                if (growth >= 3) {
                  isGrowth = true;
                  growthTokens =
                    growthTokens +
                    ` Growth for token ${pair.reserves[0].tokens[0].tokenName} /
          ${pair.reserves[0].tokens[1].tokenName} in the last 5 hours is ${growth} % <br></br> <br></br>`;

                  this.logger.log(
                    `Growth for token ${pair.reserves[0].tokens[0].tokenName} /
            ${pair.reserves[0].tokens[1].tokenName} is ${growth} %`
                  );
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
      if (isGrowth) this.mailingService.sendEmail(msgEmail);
      this.logger.log("Sending email ended...");
    }
  }

  async getwatchListPairsList() {
    const tokensPOriceBytime = await this.getAllByTime(1);
    // const totalPages = Math.ceil(total / pageSize);
    let growth = 0;

    if (tokensPOriceBytime.pairs?.length > 0) {
      tokensPOriceBytime.pairs.forEach(async (pair) => {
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
                pair.reserves[0].growth = growth;
              } else this.logger.log("Error while retreiving price", pair);
      });

      let results = tokensPOriceBytime.pairs.filter(
        (pair) => pair.reserves[0].growth > 0
      );
      return { pairs: results };
    } else return { pairs: [] };
  }

  async getInvest() {
    const investments = await this.gatewayRepository
      .createQueryBuilder("investment")
      .leftJoinAndSelect("investment.pair", "pair")
      .leftJoinAndSelect("pair.reserves", "reserve")
      .leftJoinAndSelect("reserve.prices", "price")
      .leftJoinAndSelect("reserve.tokens", "token")
      .getMany();

    return investments;
  }

  async getInvestByAccountID(
    accountId: number,
    blockchain: string
  ): Promise<Investment[]> {
    try {
      const investments = await this.investementRepository
        .createQueryBuilder("investment")
        .where("investment.account = :accountId", { accountId })
        .where("investment.blockchain = :blockchain", { blockchain })
        .getMany();

      if (!investments || investments.length === 0) {
        throw new NotFoundException(
          `No investments found for account with id ${accountId} or blockchain ${blockchain}`
        );
      }

      return investments;
    } catch (error) {
      throw new NotFoundException(
        `No investments found for account with id ${accountId}`
      );
    }
  }

  async getInvestByPairId(pairId: number): Promise<Investment[]> {
    const investments = await this.gatewayRepository
      .createQueryBuilder("investment")
      .leftJoinAndSelect("investment.pair", "pair")
      .leftJoinAndSelect("pair.reserves", "reserve")
      .leftJoinAndSelect("reserve.prices", "price")
      .leftJoinAndSelect("reserve.tokens", "token", "tokens IS NOT NULL")
      .where("pair.id = :pairId", { pairId })
      .getMany();

    if (!investments || investments.length === 0) {
      throw new NotFoundException(
        `No investments found for pair with id ${pairId}`
      );
    }

    return investments;
  }

  async searchTokens(
    searchKey: string,
    page: number,
    pageSize: number
  ): Promise<any> {
    const [pairs, total] = await this.gatewayRepository
      .createQueryBuilder("pair")
      .leftJoinAndSelect("pair.reserves", "reserve")
      .leftJoinAndSelect("reserve.prices", "price")
      .leftJoinAndSelect("reserve.tokens", "token")
      .where("price.id IS NOT NULL")
      .andWhere("reserve.id IS NOT NULL")
      .andWhere("token.id IS NOT NULL")
      .andWhere("token.tokenAddress IS NOT NULL")
      .andWhere(
        "token.tokenName LIKE :searchKey OR token.tokenSymbol LIKE :searchKey OR token.tokenAddress LIKE :searchKey",
        { searchKey: `%${searchKey}%` }
      )
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    const totalPages = Math.ceil(total / pageSize);

    return {
      pairs,
      totalPages,
      totalPairs: total,
      currentPage: page,
    };
  }

  isValidTokenAddress(address) {
    // Define a regular expression pattern for a valid token address
    const tokenAddressPattern = /^0x[0-9a-fA-F]{40}$/;

    // Check if the provided address matches the pattern
    return tokenAddressPattern.test(address);
  }

  async invest(request: any) {
    const queryRunner = this.getQueryRunner();

    try {
      if (request.investement.blockchain !== "BSC") {
        console.log("Blockchain not supported yet");
        return { code: 500, msg: "Blockchain not supported yet" };
      }

      if (!this.isValidTokenAddress(request.investement.tokenAddress))
        return { code: 500, msg: "Token address is not valid." };

      const investmentRepository =
        queryRunner.manager.getRepository(Investment);

      const existingInvetsement = await investmentRepository.findOne({
        where: {
          tokenAddress: request.investement.tokenAddress,
          blockchain: request.investement.blockchain,
        },
      });

      if (existingInvetsement) {
        console.log("Investement already exists");
        return { code: 500, msg: "Investement already exists" };
      }

      // Get the almce pf the account
      let accountBalanaceOf = await this.gatewayService.getAccountBalance(
        request.investement.account_id,
        request.investement.tokenAddress,
        request.investement.blockchain
      );

      if (accountBalanaceOf == 0)
        return { code: 500, msg: "This account balance is 0" };

      await queryRunner.startTransaction();

      const prepareObject: any = {
        investedAmount: accountBalanaceOf,
        // purchaseTokenPrice,
        // cutLost,
        tokenAddress: request.investement.tokenAddress,
        account: request.investement.account_id,
        blockchain: request.investement.blockchain,
      };

      // Assuming Pair is the correct entity for your case

      const newInvestment = await investmentRepository.save(prepareObject);

      // commit the transaction
      await queryRunner.commitTransaction();

      return newInvestment; // Returning the result of the save operation
    } catch (err) {
      console.log("Error : ", err);
      return { ccode: 500, msg: "An Error occured!" };
    } finally {
      // Ensure that the queryRunner is always released
      await queryRunner.release();
    }
  }

  // @Cron("* * * * * *") // Run every second
  // @Cron("*/1 * * * *") // Run every minute
  // async handleCron() {
  //   this.logger.log(
  //     "Cron job is running... a new coin price calculation will be executed"
  //   );
  //   // Call calculate price
  //   await this.calculatePrice();

  //   // Calculate growth Rate in the last 5 hours
  //   await this.checkGrowthNotifictaion();

  //   this.logger.log(
  //     "Cron job finished task... a new coin price calculation has been executed"
  //   );
  // }
}
