import { Controller, Get, Req, Post, Body} from '@nestjs/common';
import { GatewayService } from './gateway.service';
import { SendEmailRequest } from './dto/send-email.request';
import { PairTokenDTO } from './dto';

@Controller('coinepy')
export class GatewayController {
  constructor(private readonly gatewayService: GatewayService) {}

  @Post('send')
  async sendEmail(@Body() request: SendEmailRequest) {
    return this.gatewayService.sendEmail(request);
  }

  @Post('add')
  async addNewCoin(@Body() request: PairTokenDTO) {
    console.log("Request :", request)
    return this.gatewayService.add(request)
  }

}
