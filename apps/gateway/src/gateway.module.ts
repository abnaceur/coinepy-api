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
      envFilePath: "./apps/gateway/.env",
    }),
    RmqModule.register({
      name: MAILING_SERVICE,
    }),
    TypeOrmModule.forRoot({
      type: "mysql",
      host: "localhost",
      port: 3306,
      username: "abn",
<<<<<<< HEAD
      password: "REPLACE_LOCALLY",
=======
      password: "root",
>>>>>>> 3bcee48ecf7e4eee0acac34b4c881fa5899f08c3
      database: "coinepy",
      entities: [WatchList,  Pair, Price, Reserve, Token, Investment, Account],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([Pair, Price, Reserve, Token, Account, Investment]),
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
      useValue: "https://mainnet.infura.io/v3/REPLACE_WITH_LOCAL_ID",
    },
  ],
})
export class GatewayModule {}
