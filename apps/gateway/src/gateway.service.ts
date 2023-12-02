import { Injectable, Inject } from "@nestjs/common";
import { SendEmailRequest } from "./dto/send-email.request";
import { MAILING_SERVICE } from "./constants/services";
import { ClientProxy } from "@nestjs/microservices";
import { InjectRepository } from "@nestjs/typeorm";
import { GatewayRepository } from "./gateway.repository";
import { Pair, Reserve } from "@app/common/entities";
import { PairTokenDTO } from "./dto";
import { DataSource } from "typeorm";

@Injectable()
export class GatewayService {
  constructor(
    private readonly datasource: DataSource,
    @Inject(MAILING_SERVICE)
    private mailingClient: ClientProxy,
    @InjectRepository(Pair)
    private readonly gatewayRepository: GatewayRepository
  ) {}

  getQueryRunner() {
    return this.datasource.createQueryRunner();
  }

  async sendEmail(request: SendEmailRequest) {
    try {
      this.mailingClient.emit("mailing_created", request);
    } catch (err) {
      throw err;
    }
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

      let pariCreated = await this.addNEwPair(request);
    } catch (err) {
      // Log or handle errors appropriately
      throw err;
    }
  }

  async addNEwPair(request: PairTokenDTO) {
    const queryRunner = this.getQueryRunner();
    try {
      await queryRunner.startTransaction();

      const prepareObject: any = {
        pairAddress: request.pairAddress,
        contractABI: request.contractABI,
        reserves: [], // Fix typo here
      };

      // Assuming Pair is the correct entity for your case
      const pairRepository = queryRunner.manager.getRepository(Pair);

      const newPair = await pairRepository.save(prepareObject);

      // commit the transaction
      await queryRunner.commitTransaction();

      return newPair; // Returning the result of the save operation
    } finally {
      // Ensure that the queryRunner is always released
      await queryRunner.release();
    }
  }
}
