import { Controller, Get, Req, Post, Body, Param } from "@nestjs/common";
import { GatewayService } from "./gateway.service";
import { CoinepyService } from "./coinepy.service";

@Controller("coinepy")
export class GatewayController {
  constructor(
    private readonly gatewayService: GatewayService,
    private readonly coinepyService: CoinepyService
  ) {}

  @Post("add")
  async addNewCoin(@Body() request: any) {
    return this.gatewayService.add(request);
  }

  @Get("list/:page/:pageSize")
  async getCoinList(
    @Param("page") page: number,
    @Param("pageSize") pageSize: number
  ) {
    return this.coinepyService.getAll(page, pageSize);
  }

  @Get("calculate")
  async getCoinListCalculation() {
    return this.coinepyService.calculatePrice();
  }

  @Get("hour/:hour/:page/:pageSize")
  async getCoinListByHour(
    @Param("hour") hour: number,
    @Param("page") page: number,
    @Param("pageSize") pageSize: number
  ) {
    return this.coinepyService.getAllByTime(hour, page, pageSize);
  }

  @Post("hour/token")
  async getCoinListByHourToken(@Body() request: any) {
    return this.coinepyService.getAllByTimeAndToken(
      request.hour,
      request.token
    );
  }

  @Get("token/search/:searchkey/:page/:pageSize")
  async searchTokenController(
    @Param("searchkey") searchkey: string,
    @Param("page") page: number,
    @Param("pageSize") pageSize: number
  ) {
    return this.coinepyService.searchTokens(searchkey, page, pageSize);
  }

  @Post("invest")
  async investInToken(@Body() request: any) {
    return this.coinepyService.invest(request);
  }

  // @Get("invest/:pairId")
  // async getInvestInToken(@Param("pairId") pairID: number) {
  //   return this.coinepyService.getInvestByPairId(pairID);
  // }

  @Get("invest/:accountId/:blockchain")
  async getInvestInTokenByAccountId(
    @Param("accountId") accountId: number,
    @Param("blockchain") blockchain: string
  ) {
    return this.coinepyService.getInvestByAccountID(accountId, blockchain);
  }

  @Get("invest")
  async getInvest() {
    return this.coinepyService.getInvest();
  }

  @Get("watchlist/:page/:pageSize")
  async getWatchList(
    @Param("page") page: number,
    @Param("pageSize") pageSize: number
  ) {
    // return this.gatewayService.getwatchListPairs(page, pageSize);
    return this.coinepyService.getwatchListPairsList();
  }

  @Get("watchlist/byid/:watchListId")
  async getWatchListById(@Param("watchListId") watchListId: number) {
    return this.gatewayService.getWatchListById(watchListId);
  }

  @Post("watchlist")
  async createWatchList(@Body() createWatchListDto: any) {
    return this.gatewayService.createWatchList(createWatchListDto);
  }

  @Get("watchlist/delete")
  removeAllWatchList() {
    return this.gatewayService.removeWatchList();
  }

  @Post("account")
  async createAccountController(@Body() createWatchListDto: any) {
    return this.gatewayService.createAccount(createWatchListDto);
  }

  @Get("account/invest/:address")
  async getAccountInvestmentController(@Param("address") address: string) {
    return this.gatewayService.getAccountInvestment(address);
  }
}
