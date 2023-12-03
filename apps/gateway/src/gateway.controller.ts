import { Controller, Get, Req, Post, Body } from "@nestjs/common";
import { GatewayService } from "./gateway.service";
import { SendEmailRequest } from "./dto/send-email.request";
import { PairTokenDTO } from "./dto";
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

  @Get("/")
  async getCoinList() {
    return this.coinepyService.getAll();
  }

  @Get("calculate")
  async getCoinListCalculation() {
    return this.coinepyService.calculatePrice();
  }

  @Post("hour")
  async getCoinListByHour(@Body() request: any) {
    return this.coinepyService.getAllByTime(request.hour);
  }

  @Post("hour/token")
  async getCoinListByHourToken(@Body() request: any) {
    return this.coinepyService.getAllByTimeAndToken(request.hour, request.token);
  }
}
