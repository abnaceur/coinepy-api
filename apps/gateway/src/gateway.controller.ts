import { Controller, Get, Req, Post, Body } from "@nestjs/common";
import { GatewayService } from "./gateway.service";
import { SendEmailRequest } from "./dto/send-email.request";
import { PairTokenDTO } from "./dto";

@Controller("coinepy")
export class GatewayController {
  constructor(private readonly gatewayService: GatewayService) {}


  @Post("add")
  async addNewCoin(@Body() request: any) {
    return this.gatewayService.add(request);
  }
}
