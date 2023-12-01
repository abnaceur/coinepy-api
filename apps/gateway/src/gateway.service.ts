import { Injectable, Inject } from "@nestjs/common";
import { SendEmailRequest } from "./dto/send-email.request";
import { MAILING_SERVICE } from "./constants/services";
import { ClientProxy } from "@nestjs/microservices";
import { InjectRepository } from "@nestjs/typeorm";
import { GatewayRepository } from "./gateway.repository";
import { Reserve } from "@app/common/entities";
import { PairTokenDTO } from "./dto";

@Injectable()
export class GatewayService {
  constructor(
    @Inject(MAILING_SERVICE) 
    private mailingClient: ClientProxy,
    @InjectRepository(Reserve)
    private readonly gatewayRepository: GatewayRepository,
    ) {}

  async sendEmail(request: SendEmailRequest) {
    try {
      this.mailingClient.emit("mailing_created", request);
    } catch (err) {
      throw err;
    }
  }

  async add(request: PairTokenDTO) {
    try {
      const newReserve = await this.gatewayRepository.createReserve(reserveData);
      // Perform any additional logic or return the new reserve as needed
      return newReserve;
    } catch (err) {
      // Handle errors appropriately
      throw err;
    }
  }
}
