import { Module } from "@nestjs/common";
import { GatewayController } from "./gateway.controller";
import { GatewayService } from "./gateway.service";
import { ConfigModule } from "@nestjs/config";
import { RmqModule } from "@app/common";
import { MAILING_SERVICE } from "./constants/services";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Price, Pair, Reserve, Token, Investment, WatchList, Account } from "@app/common/entities";
import { GatewayRepository } from "./gateway.repository";
import { CoinepyService } from "./coinepy.service";
import { ScheduleModule } from "@nestjs/schedule";
import { MailingModule } from "./mailing/mailing.module";
import { MailingService } from "./mailing/mailing.service";

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([Pair, GatewayRepository]),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ["./apps/coin-tracker/.env", ".env"],
    }),
    RmqModule.register({
      name: MAILING_SERVICE,
    }),
    TypeOrmModule.forRoot({
      type: "mysql",
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || 3306),
      username: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      entities: [WatchList, Pair, Price, Reserve, Token, Investment, Account],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([WatchList, Pair, Price, Reserve, Token, Account]),
    MailingModule,
  ],
  controllers: [GatewayController],
  providers: [
    GatewayService,
    MailingService,
    CoinepyService,
    { provide: "bscEndpoint", useValue: "https://bsc-dataseed.binance.org/" },
    {
      provide: "ethEndpoint",
      useValue: `https://mainnet.infura.io/v3/${process.env.INFURA_API_KEY || ""}`,
    },
  ],
})
export class GatewayModule {}
