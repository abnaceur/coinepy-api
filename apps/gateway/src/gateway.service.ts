import { Injectable, Inject, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { GatewayRepository } from "./gateway.repository";
import {
  Account,
  Pair,
  Price,
  Reserve,
  Token,
  WatchList,
} from "@app/common/entities";
import { PairTokenDTO } from "./dto";
import { DataSource, Repository } from "typeorm";
import Web3 from "web3";
import { coinERC20Contract, contractABI } from "./constants/services";

@Injectable()
export class GatewayService {
  private web3: Web3;
  private contract;
  private readonly logger = new Logger(GatewayService.name);

  constructor(
    private readonly datasource: DataSource,
    @InjectRepository(Pair)
    private readonly gatewayRepository: GatewayRepository,
    @Inject("bscEndpoint") private bscEndpoint: string,
    @Inject("ethEndpoint") private ethEndpoint: string,
    @InjectRepository(Reserve)
    private readonly reserveRepository: Repository<Reserve>,
    @InjectRepository(Token)
    private readonly tokenRepository: Repository<Token>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>
  ) {
    this.bscEndpoint = `https://bsc-dataseed.binance.org/`;
    this.ethEndpoint = `https://mainnet.infura.io/v3/${process.env.INFURA_API_KEY || ""}`;
  }

  getQueryRunner() {
    return this.datasource.createQueryRunner();
  }

  async add(request: PairTokenDTO) {
    try {
      // Check if it already exists
      const existingPair = await this.gatewayRepository.findOne({
        where: { pairAddress: request.pairAddress },
      });

      if (existingPair) {
        // Pair already exists, handle accordingly (throw an error, return, etc.)
        throw new Error("Pair already exists");
      }

      // Get REserves
      const {
        reserve0,
        reserve1,
        token0Address,
        token1Address,
        token1Name,
        token0Name,
      } = await this.getPairReserves(request);

      // check if volume is enough
      let symboleList = ["BNB", "WBNB", "BUSD"];
      let tokenPrice = 0;
      console.log("===> ", symboleList.includes(request.token0));
      if (!symboleList.includes(request.token0)) {
        tokenPrice = this.calculateWethBridgValues(
          reserve0,
          request.token0Decimal,
          reserve1,
          request.token1Decimal
        );
      } else
        tokenPrice = this.calculateWethBridgValues(
          reserve1,
          request.token1Decimal,
          reserve0,
          request.token0Decimal
        );

      console.log("tokenPrice :", tokenPrice);
      if (tokenPrice < 0.00001) throw Error("Token Volum is too less!");

      // Add new Paris
      let pariCreated = await this.addNEwPair(request);

      // save reserves
      if (
        !reserve0 ||
        reserve0 === undefined ||
        !reserve1 ||
        reserve1 === undefined ||
        !token0Address ||
        !token1Address
      )
        throw new Error("Failed to retreive Pair reserves!");

      const reservereCreated = await this.saveReserve(
        reserve0,
        reserve1,
        pariCreated.id
      );

      // Save Tokens information
      await this.addTokens(
        request.token0,
        request.token0Decimal,
        token0Address,
        reservereCreated.id,
        token0Name
      );

      await this.addTokens(
        request.token1,
        request.token1Decimal,
        token1Address,
        reservereCreated.id,
        token1Name
      );

      // calculate price
      const token0Value = this.calculateWethBridgValues(
        reserve0,
        request.token0Decimal,
        reserve1,
        request.token1Decimal
      );

      // Save tokens
      let savedPrice = await this.savePrice(token0Value, reservereCreated.id);

      return savedPrice;
    } catch (err) {
      // Log or handle errors appropriately
      this.logger.log("Error while adding new pair", err);
      // throw err;
    }
  }

  // Save price
  async savePrice(value, reserveId) {
    // const queryRunner = this.getQueryRunner();
    try {
      // await queryRunner.startTransaction();

      const prepareObject: any = {
        value,
        reserve: reserveId, // Fix typo here
      };

      // Assuming Pair is the correct entity for your case
      // const priceRepository = queryRunner.manager.getRepository(Price);

      const newPrice = await this.gatewayRepository.save(prepareObject);

      // commit the transaction
      // await queryRunner.commitTransaction();

      return newPrice; // Returning the result of the save operation
    } catch (e) {
      this.logger.log("Errpr while saving pair ", e);
      // Ensure that the queryRunner is always released
      // await queryRunner.release();
    }
  }

  // Calculate the price
  calculateWethBridgValues(reserve0, yoken0Decimal, reserve1, reserve1Decimal) {
    return reserve1 / 10 ** reserve1Decimal / (reserve0 / 10 ** yoken0Decimal);
  }

  // Save token
  async addTokens(
    tokenSymbol: String,
    decimal: Number,
    tokenAddress: string,
    reserveId: Number,
    tokenName: string
  ) {
    // const queryRunner = this.getQueryRunner();
    try {
      if (!decimal || !tokenName || !reserveId) return;
      if (decimal == undefined) return;
      // await queryRunner.startTransaction();

      const prepareObject: any = {
        tokenSymbol,
        tokenName,
        decimal,
        tokenAddress,
        reserve: reserveId, // Fix typo here
      };

      // Assuming Pair is the correct entity for your case
      // const tokenRepository = queryRunner.manager.getRepository(Token);

      const newToken = await this.tokenRepository.save(prepareObject);

      // commit the transaction
      // await queryRunner.commitTransaction();

      return newToken; // Returning the result of the save operation
    } catch (e) {
      this.logger.log("Errpr addTokens", e);
    }
  }

  async addNEwPair(request: PairTokenDTO) {
    // const queryRunner = this.getQueryRunner();
    try {
      // await queryRunner.startTransaction();

      const prepareObject: any = {
        pairAddress: request.pairAddress,
        contractABI: request.contractABI,
        reserves: [], // Fix typo here
        investments: [],
        blockchain: request.blockchain,
      };

      // Assuming Pair is the correct entity for your case
      // const pairRepository = queryRunner.manager.getRepository(Pair);

      const newPair = await this.gatewayRepository.save(prepareObject);

      // commit the transaction
      // await queryRunner.commitTransaction();

      return newPair; // Returning the result of the save operation
    } catch (e) {
      this.logger.log("Error while  saving new pair ", e);
      // Ensure that the queryRunner is always released
      // await queryRunner.release();
    }
  }

  // saveReserve;
  async saveReserve(reserve0: Number, reserve1: Number, pairId: Number) {
    // const queryRunner = this.getQueryRunner();
    try {
      // await queryRunner.startTransaction();

      const prepareObject: any = {
        reserve0,
        reserve1,
        pair: pairId,
      };

      // Assuming Pair is the correct entity for your case
      // const rerveRepository = queryRunner.manager.getRepository(Reserve);

      const newReserve = await this.reserveRepository.save(prepareObject);

      // commit the transaction
      // await queryRunner.commitTransaction();
      return newReserve; // Returning the result of the save operation
    } catch (e) {
      this.logger.log("Error while saving reserve", e);
      // Ensure that the queryRunner is always released
      // await queryRunner.release();
    }
  }

  // Upodate reserve
  async updateReserve(
    reserve0: string,
    reserve1: string,
    pairId: number,
    reserveId: number
  ) {
    const queryRunner = this.getQueryRunner();
    try {
      // await queryRunner.startTransaction();

      // Assuming Pair is the correct entity for your case
      let existingReserve = await this.reserveRepository.findOne({
        where: { id: reserveId },
      });

      if (!existingReserve) throw new Error("Reserve Doesn not exit!");

      existingReserve.reserve0 = reserve0;
      existingReserve.reserve1 = reserve1;

      const newReserve = await this.reserveRepository.save(existingReserve);

      // commit the transaction
      // await queryRunner.commitTransaction();
      return existingReserve[0]; // Returning the result of the save operation
    } catch (e) {
      this.logger.log("Error updaeting reserve ", e);
    }
  }

  initProvider(blockchain) {
    this.web3 = new Web3(
      blockchain === "ETH" ? this.ethEndpoint : this.bscEndpoint
    );
  }

  initContract(contractABI, { pairAddress }) {
    this.contract = new this.web3.eth.Contract(
      JSON.parse(contractABI),
      pairAddress
    );
  }

  async getPairReserves(request: PairTokenDTO) {
    try {
      this.initProvider(request.blockchain);
      this.initContract(contractABI, request);
      let reserves: any = await this.contract.methods.getReserves().call();

      const token0Address = await this.contract.methods.token0().call();
      const token1Address = await this.contract.methods.token1().call();

      // Get token names
      this.initContract(coinERC20Contract, { pairAddress: token0Address });
      const token0Name = await this.contract.methods.name().call();
      this.initContract(coinERC20Contract, { pairAddress: token1Address });
      const token1Name = await this.contract.methods.name().call();

      if (!reserves._reserve0 || !reserves._reserve1)
        throw new Error("Failed to retreive reserves");
      return {
        token0Address,
        token1Address,
        token0Name,
        token1Name,
        reserve0: reserves._reserve0 ? reserves._reserve0.toString() : null,
        reserve1: reserves._reserve1 ? reserves._reserve1.toString() : null,
      }; // Return the reserves or handle it as needed
    } catch (e) {
      this.logger.log("Error getPairReserves", e);
      // throw e;
    }
  }

  async getwatchListPairs(page: number, pageSize: number) {
    const [pairs, total] = await this.gatewayRepository
      .createQueryBuilder("pair")
      .innerJoinAndSelect("pair.watchlist", "watchList") // Use inner join to only fetch pairs with associated watchlist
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

  async getWatchListById(watchListId: number): Promise<any> {
    const watchList = await this.gatewayRepository
      .createQueryBuilder("pair")
      .innerJoinAndSelect("pair.watchlist", "watchList") // Use inner join to only fetch pairs with associated watchlist
      .leftJoinAndSelect("pair.reserves", "reserve")
      .leftJoinAndSelect("reserve.prices", "price")
      .leftJoinAndSelect("reserve.tokens", "token")
      .where("price.id IS NOT NULL")
      .andWhere("reserve.id IS NOT NULL")
      .andWhere("token.id IS NOT NULL")
      .where("pair.id = :pairId", { watchListId })
      .getMany();

    if (!watchList) {
      throw new NotFoundException(`WatchList with id ${watchListId} not found`);
    }

    return watchList;
  }

  async removeWatchList(): Promise<any> {
    const result = await this.gatewayRepository
      .createQueryBuilder("watchlist")
      .delete()
      .from(WatchList)
      .execute();

    if (result.affected === 0) {
      throw new NotFoundException(`No WatchList records found`);
    }

    return result;
  }

  async createWatchList(createWatchListDto: any): Promise<any> {
    const { pairId, date } = createWatchListDto;
    const queryRunner = this.getQueryRunner();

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

    const rerveRepository = queryRunner.manager.getRepository(WatchList);

    return rerveRepository.save(watchList);
  }

  async createAccount(createWatchListDto: any): Promise<any> {
    const { walletAddress } = createWatchListDto;
    // const queryRunner = this.getQueryRunner();
    try {
      // await queryRunner.startTransaction();

      // Assuming Pair is the correct entity for your case
      let existingAccount = await this.accountRepository.findOne({
        where: { walletAddress: walletAddress },
      });

      if (existingAccount) return existingAccount;

      const newReserve = await this.accountRepository.save({ walletAddress });

      // commit the transaction
      // await queryRunner.commitTransaction();
      return newReserve; // Returning the result of the save operation
    } catch (e) {
      throw e;
    }
  }

  async getAccountInvestment(walletAddress) {
    const investList = await this.accountRepository
      .createQueryBuilder("account")
      .leftJoinAndSelect("account.investments", "investments")
      .where("account.walletAddress = :walletAddress", { walletAddress })
      .getMany();

    if (!investList) {
      throw new NotFoundException(`investList with id ${investList} not found`);
    }

    return investList;
  }

  async getAccountBalance(account_id, tokenAddress, blockchain) {
    let existingAccount = await this.accountRepository.findOne({
      where: { id: account_id },
    });

    if (!existingAccount) return { code: 404, msg: "Account Does not exist" };

    console.log("existingAccount :", existingAccount);

    this.initProvider(blockchain);
    this.initContract(coinERC20Contract, { pairAddress: tokenAddress });
    const acountBalanace = await this.contract.methods
      .balanceOf(existingAccount.walletAddress)
      .call();

    return acountBalanace.toString();
  }
}
