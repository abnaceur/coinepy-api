import { Module } from "@nestjs/common";
import { GatewayController } from "./gateway.controller";
import { GatewayService } from "./gateway.service";
import { ConfigModule } from "@nestjs/config";
import { RmqModule } from "@app/common";
import { MAILING_SERVICE } from "./constants/services";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Price, Pair, Reserve, Token } from "@app/common/entities";
import { GatewayRepository } from "./gateway.repository";
import { CoinepyService } from "./coinepy.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([Pair, GatewayRepository]),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: "./apps/gateway/.env",
    }),
    RmqModule.register({
      name: MAILING_SERVICE,
    }),
    TypeOrmModule.forRoot({
      type: "mysql",
      host: "localhost",
      port: 3306,
      username: "root",
      password: "root",
      database: "coinepy",
      entities: [Pair, Price, Reserve, Token],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([Pair, Price, Reserve, Token]),
  ],
  controllers: [GatewayController],
  providers: [
    GatewayService,
    CoinepyService,
    { provide: "bscEndpoint", useValue: "https://bsc-dataseed.binance.org/" },
    { provide: "ethEndpoint", useValue: "https://mainnet.infura.io/v3/REPLACE_WITH_LOCAL_ID" },
  ],
})
export class GatewayModule {}
