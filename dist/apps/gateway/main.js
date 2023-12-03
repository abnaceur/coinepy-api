/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./apps/gateway/src/coinepy.service.ts":
/*!*********************************************!*\
  !*** ./apps/gateway/src/coinepy.service.ts ***!
  \*********************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var _a, _b, _c;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.CoinepyService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const typeorm_1 = __webpack_require__(/*! @nestjs/typeorm */ "@nestjs/typeorm");
const gateway_repository_1 = __webpack_require__(/*! ./gateway.repository */ "./apps/gateway/src/gateway.repository.ts");
const entities_1 = __webpack_require__(/*! @app/common/entities */ "./libs/common/src/entities/index.ts");
const typeorm_2 = __webpack_require__(/*! typeorm */ "typeorm");
const gateway_service_1 = __webpack_require__(/*! ./gateway.service */ "./apps/gateway/src/gateway.service.ts");
let CoinepyService = class CoinepyService {
    constructor(datasource, gatewayRepository, gatewayService) {
        this.datasource = datasource;
        this.gatewayRepository = gatewayRepository;
        this.gatewayService = gatewayService;
    }
    async getAllByTime(hour) {
        const fiveHoursAgo = new Date();
        fiveHoursAgo.setHours(fiveHoursAgo.getHours() - hour);
        const pairs = await this.gatewayRepository
            .createQueryBuilder("pair")
            .leftJoinAndSelect("pair.reserves", "reserve")
            .leftJoinAndSelect("reserve.prices", "price", "price.date >= :fiveHoursAgo", { fiveHoursAgo })
            .leftJoinAndSelect("reserve.tokens", "token")
            .getMany();
        return pairs;
    }
    async getAllByTimeAndToken(hour, token) {
        const fiveHoursAgo = new Date();
        fiveHoursAgo.setHours(fiveHoursAgo.getHours() - hour);
        console.log("====> :", token);
        const pairs = await this.gatewayRepository
            .createQueryBuilder("pair")
            .leftJoinAndSelect("pair.reserves", "reserve")
            .leftJoinAndSelect("reserve.prices", "price", "price.date >= :fiveHoursAgo", { fiveHoursAgo })
            .leftJoinAndSelect("reserve.tokens", "token", "token.tokenName = :token", { token })
            .getMany();
        if (pairs[0].reserves[0].tokens.lenght > 0)
            return pairs;
        return {
            code: 200,
            data: null,
            msg: `Token ${token} not found.`
        };
    }
    async getAll() {
        const pairs = await this.gatewayRepository
            .createQueryBuilder("pair")
            .leftJoinAndSelect("pair.reserves", "reserve")
            .leftJoinAndSelect("reserve.prices", "price")
            .leftJoinAndSelect("reserve.tokens", "token")
            .getMany();
        return pairs;
    }
    async calculatePrice() {
        let pairsList = await this.getAll();
        let savedPrice;
        pairsList.forEach(async (pairToken) => {
            const { reserve0, reserve1 } = await this.gatewayService.getPairReserves(pairToken);
            const token0Value = this.gatewayService.calculateWethBridgValues(reserve0, pairToken.reserves[0].tokens[0].decimal, reserve1, pairToken.reserves[0].tokens[1].decimal);
            await this.gatewayService.updateReserve(reserve0, reserve1, pairToken.id, pairToken.reserves[0].id);
            await this.gatewayService.savePrice(token0Value, pairToken.reserves[0].id);
        });
        return { code: 200, msg: "Price has been updatedw" };
    }
};
CoinepyService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Pair)),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_2.DataSource !== "undefined" && typeorm_2.DataSource) === "function" ? _a : Object, typeof (_b = typeof gateway_repository_1.GatewayRepository !== "undefined" && gateway_repository_1.GatewayRepository) === "function" ? _b : Object, typeof (_c = typeof gateway_service_1.GatewayService !== "undefined" && gateway_service_1.GatewayService) === "function" ? _c : Object])
], CoinepyService);
exports.CoinepyService = CoinepyService;


/***/ }),

/***/ "./apps/gateway/src/constants/services.ts":
/*!************************************************!*\
  !*** ./apps/gateway/src/constants/services.ts ***!
  \************************************************/
/***/ ((__unused_webpack_module, exports) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.MAILING_SERVICE = void 0;
exports.MAILING_SERVICE = 'MAILING';


/***/ }),

/***/ "./apps/gateway/src/gateway.controller.ts":
/*!************************************************!*\
  !*** ./apps/gateway/src/gateway.controller.ts ***!
  \************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var _a, _b;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.GatewayController = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const gateway_service_1 = __webpack_require__(/*! ./gateway.service */ "./apps/gateway/src/gateway.service.ts");
const coinepy_service_1 = __webpack_require__(/*! ./coinepy.service */ "./apps/gateway/src/coinepy.service.ts");
let GatewayController = class GatewayController {
    constructor(gatewayService, coinepyService) {
        this.gatewayService = gatewayService;
        this.coinepyService = coinepyService;
    }
    async addNewCoin(request) {
        return this.gatewayService.add(request);
    }
    async getCoinList() {
        return this.coinepyService.getAll();
    }
    async getCoinListCalculation() {
        return this.coinepyService.calculatePrice();
    }
    async getCoinListByHour(request) {
        return this.coinepyService.getAllByTime(request.hour);
    }
    async getCoinListByHourToken(request) {
        return this.coinepyService.getAllByTimeAndToken(request.hour, request.token);
    }
};
__decorate([
    (0, common_1.Post)("add"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "addNewCoin", null);
__decorate([
    (0, common_1.Get)("/"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getCoinList", null);
__decorate([
    (0, common_1.Get)("calculate"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getCoinListCalculation", null);
__decorate([
    (0, common_1.Post)("hour"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getCoinListByHour", null);
__decorate([
    (0, common_1.Post)("hour/token"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getCoinListByHourToken", null);
GatewayController = __decorate([
    (0, common_1.Controller)("coinepy"),
    __metadata("design:paramtypes", [typeof (_a = typeof gateway_service_1.GatewayService !== "undefined" && gateway_service_1.GatewayService) === "function" ? _a : Object, typeof (_b = typeof coinepy_service_1.CoinepyService !== "undefined" && coinepy_service_1.CoinepyService) === "function" ? _b : Object])
], GatewayController);
exports.GatewayController = GatewayController;


/***/ }),

/***/ "./apps/gateway/src/gateway.module.ts":
/*!********************************************!*\
  !*** ./apps/gateway/src/gateway.module.ts ***!
  \********************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.GatewayModule = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const gateway_controller_1 = __webpack_require__(/*! ./gateway.controller */ "./apps/gateway/src/gateway.controller.ts");
const gateway_service_1 = __webpack_require__(/*! ./gateway.service */ "./apps/gateway/src/gateway.service.ts");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const common_2 = __webpack_require__(/*! @app/common */ "./libs/common/src/index.ts");
const services_1 = __webpack_require__(/*! ./constants/services */ "./apps/gateway/src/constants/services.ts");
const typeorm_1 = __webpack_require__(/*! @nestjs/typeorm */ "@nestjs/typeorm");
const entities_1 = __webpack_require__(/*! @app/common/entities */ "./libs/common/src/entities/index.ts");
const gateway_repository_1 = __webpack_require__(/*! ./gateway.repository */ "./apps/gateway/src/gateway.repository.ts");
const coinepy_service_1 = __webpack_require__(/*! ./coinepy.service */ "./apps/gateway/src/coinepy.service.ts");
let GatewayModule = class GatewayModule {
};
GatewayModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([entities_1.Pair, gateway_repository_1.GatewayRepository]),
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: "./apps/gateway/.env",
            }),
            common_2.RmqModule.register({
                name: services_1.MAILING_SERVICE,
            }),
            typeorm_1.TypeOrmModule.forRoot({
                type: "mysql",
                host: "localhost",
                port: 3306,
                username: "root",
                password: "root",
                database: "coinepy",
                entities: [entities_1.Pair, entities_1.Price, entities_1.Reserve, entities_1.Token],
                synchronize: true,
            }),
            typeorm_1.TypeOrmModule.forFeature([entities_1.Pair, entities_1.Price, entities_1.Reserve, entities_1.Token]),
        ],
        controllers: [gateway_controller_1.GatewayController],
        providers: [
            gateway_service_1.GatewayService,
            coinepy_service_1.CoinepyService,
            { provide: "bscEndpoint", useValue: "https://bsc-dataseed.binance.org/" },
            { provide: "ethEndpoint", useValue: "https://mainnet.infura.io/v3/REPLACE_WITH_LOCAL_ID" },
        ],
    })
], GatewayModule);
exports.GatewayModule = GatewayModule;


/***/ }),

/***/ "./apps/gateway/src/gateway.repository.ts":
/*!************************************************!*\
  !*** ./apps/gateway/src/gateway.repository.ts ***!
  \************************************************/
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.GatewayRepository = void 0;
const common_1 = __webpack_require__(/*! @app/common */ "./libs/common/src/index.ts");
class GatewayRepository extends common_1.BaseRepository {
}
exports.GatewayRepository = GatewayRepository;


/***/ }),

/***/ "./apps/gateway/src/gateway.service.ts":
/*!*********************************************!*\
  !*** ./apps/gateway/src/gateway.service.ts ***!
  \*********************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var _a, _b, _c;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.GatewayService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const typeorm_1 = __webpack_require__(/*! @nestjs/typeorm */ "@nestjs/typeorm");
const gateway_repository_1 = __webpack_require__(/*! ./gateway.repository */ "./apps/gateway/src/gateway.repository.ts");
const entities_1 = __webpack_require__(/*! @app/common/entities */ "./libs/common/src/entities/index.ts");
const typeorm_2 = __webpack_require__(/*! typeorm */ "typeorm");
const web3_1 = __webpack_require__(/*! web3 */ "web3");
let GatewayService = class GatewayService {
    constructor(datasource, gatewayRepository, bscEndpoint, ethEndpoint, reserveRepository) {
        this.datasource = datasource;
        this.gatewayRepository = gatewayRepository;
        this.bscEndpoint = bscEndpoint;
        this.ethEndpoint = ethEndpoint;
        this.reserveRepository = reserveRepository;
        this.bscEndpoint = `https://bsc-dataseed.binance.org/`;
        this.ethEndpoint = `https://mainnet.infura.io/v3/REPLACE_WITH_LOCAL_ID`;
    }
    getQueryRunner() {
        return this.datasource.createQueryRunner();
    }
    async add(request) {
        try {
            const existingPair = await this.gatewayRepository.findOne({
                where: { pairAddress: request.pairAddress },
            });
            if (existingPair) {
                throw new Error("Pair already exists");
            }
            let pariCreated = await this.addNEwPair(request);
            const { reserve0, reserve1 } = await this.getPairReserves(request);
            const reservereCreated = await this.saveReserve(reserve0, reserve1, pariCreated.id);
            await this.addTokens(request.token0, request.token0Decimal, reservereCreated.id);
            await this.addTokens(request.token1, request.token1Decimal, reservereCreated.id);
            const token0Value = this.calculateWethBridgValues(reserve0, request.token0Decimal, reserve1, request.token1Decimal);
            let savedPrice = await this.savePrice(token0Value, reservereCreated.id);
            return pariCreated;
        }
        catch (err) {
            throw err;
        }
    }
    async savePrice(value, reserveId) {
        const queryRunner = this.getQueryRunner();
        try {
            await queryRunner.startTransaction();
            const prepareObject = {
                value,
                reserve: reserveId,
            };
            const priceRepository = queryRunner.manager.getRepository(entities_1.Price);
            const newPrice = await priceRepository.save(prepareObject);
            await queryRunner.commitTransaction();
            return newPrice;
        }
        finally {
            await queryRunner.release();
        }
    }
    calculateWethBridgValues(reserve0, yoken0Decimal, reserve1, reserve1Decimal) {
        return reserve1 / 10 ** reserve1Decimal / (reserve0 / 10 ** yoken0Decimal);
    }
    async addTokens(tokenName, decimal, reserveId) {
        const queryRunner = this.getQueryRunner();
        try {
            await queryRunner.startTransaction();
            const prepareObject = {
                tokenName,
                decimal,
                reserve: reserveId,
            };
            const tokenRepository = queryRunner.manager.getRepository(entities_1.Token);
            const newToken = await tokenRepository.save(prepareObject);
            await queryRunner.commitTransaction();
            return newToken;
        }
        finally {
            await queryRunner.release();
        }
    }
    async addNEwPair(request) {
        const queryRunner = this.getQueryRunner();
        try {
            await queryRunner.startTransaction();
            const prepareObject = {
                pairAddress: request.pairAddress,
                contractABI: request.contractABI,
                reserves: [],
                blockchain: request.blockchain,
            };
            const pairRepository = queryRunner.manager.getRepository(entities_1.Pair);
            const newPair = await pairRepository.save(prepareObject);
            await queryRunner.commitTransaction();
            return newPair;
        }
        finally {
            await queryRunner.release();
        }
    }
    async saveReserve(reserve0, reserve1, pairId) {
        const queryRunner = this.getQueryRunner();
        try {
            await queryRunner.startTransaction();
            const prepareObject = {
                reserve0,
                reserve1,
                pair: pairId,
            };
            const rerveRepository = queryRunner.manager.getRepository(entities_1.Reserve);
            const newReserve = await rerveRepository.save(prepareObject);
            await queryRunner.commitTransaction();
            return newReserve;
        }
        finally {
            await queryRunner.release();
        }
    }
    async updateReserve(reserve0, reserve1, pairId, reserveId) {
        const queryRunner = this.getQueryRunner();
        try {
            await queryRunner.startTransaction();
            let existingReserve = await this.reserveRepository.findOne({
                where: { id: reserveId },
            });
            if (!existingReserve)
                throw new Error("Reserve Doesn not exit!");
            existingReserve.reserve0 = reserve0;
            existingReserve.reserve1 = reserve1;
            const newReserve = await this.reserveRepository.save(existingReserve);
            await queryRunner.commitTransaction();
            return existingReserve[0];
        }
        finally {
            await queryRunner.release();
        }
    }
    initProvider(blockchain) {
        this.web3 = new web3_1.default(blockchain === "ETH" ? this.ethEndpoint : this.ethEndpoint);
    }
    initContract({ contractABI, pairAddress }) {
        this.contract = new this.web3.eth.Contract(JSON.parse(contractABI), pairAddress);
    }
    async getPairReserves(request) {
        try {
            this.initProvider(request.blockchain);
            this.initContract(request);
            let reserves = await this.contract.methods.getReserves().call();
            return {
                reserve0: reserves._reserve0.toString(),
                reserve1: reserves._reserve1.toString(),
            };
        }
        catch (e) {
            throw e;
        }
    }
};
GatewayService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Pair)),
    __param(2, (0, common_1.Inject)("bscEndpoint")),
    __param(3, (0, common_1.Inject)("ethEndpoint")),
    __param(4, (0, typeorm_1.InjectRepository)(entities_1.Reserve)),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_2.DataSource !== "undefined" && typeorm_2.DataSource) === "function" ? _a : Object, typeof (_b = typeof gateway_repository_1.GatewayRepository !== "undefined" && gateway_repository_1.GatewayRepository) === "function" ? _b : Object, String, String, typeof (_c = typeof typeorm_2.Repository !== "undefined" && typeorm_2.Repository) === "function" ? _c : Object])
], GatewayService);
exports.GatewayService = GatewayService;


/***/ }),

/***/ "./libs/common/src/base/base-repository.ts":
/*!*************************************************!*\
  !*** ./libs/common/src/base/base-repository.ts ***!
  \*************************************************/
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.BaseRepository = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
class BaseRepository extends typeorm_1.Repository {
}
exports.BaseRepository = BaseRepository;


/***/ }),

/***/ "./libs/common/src/base/index.ts":
/*!***************************************!*\
  !*** ./libs/common/src/base/index.ts ***!
  \***************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
__exportStar(__webpack_require__(/*! ./base-repository */ "./libs/common/src/base/base-repository.ts"), exports);


/***/ }),

/***/ "./libs/common/src/entities/index.ts":
/*!*******************************************!*\
  !*** ./libs/common/src/entities/index.ts ***!
  \*******************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
__exportStar(__webpack_require__(/*! ./pair.entity */ "./libs/common/src/entities/pair.entity.ts"), exports);
__exportStar(__webpack_require__(/*! ./price.entity */ "./libs/common/src/entities/price.entity.ts"), exports);
__exportStar(__webpack_require__(/*! ./reserve.entity */ "./libs/common/src/entities/reserve.entity.ts"), exports);
__exportStar(__webpack_require__(/*! ./token.entity */ "./libs/common/src/entities/token.entity.ts"), exports);


/***/ }),

/***/ "./libs/common/src/entities/pair.entity.ts":
/*!*************************************************!*\
  !*** ./libs/common/src/entities/pair.entity.ts ***!
  \*************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Pair = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const reserve_entity_1 = __webpack_require__(/*! ./reserve.entity */ "./libs/common/src/entities/reserve.entity.ts");
let Pair = class Pair {
};
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Pair.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Pair.prototype, "pairAddress", void 0);
__decorate([
    (0, typeorm_1.Column)('text'),
    __metadata("design:type", String)
], Pair.prototype, "contractABI", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Pair.prototype, "blockchain", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => reserve_entity_1.Reserve, reserve => reserve.pair),
    (0, typeorm_1.JoinColumn)({ name: 'reserve_ids' }),
    __metadata("design:type", Array)
], Pair.prototype, "reserves", void 0);
Pair = __decorate([
    (0, typeorm_1.Entity)()
], Pair);
exports.Pair = Pair;


/***/ }),

/***/ "./libs/common/src/entities/price.entity.ts":
/*!**************************************************!*\
  !*** ./libs/common/src/entities/price.entity.ts ***!
  \**************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a, _b;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Price = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const reserve_entity_1 = __webpack_require__(/*! ./reserve.entity */ "./libs/common/src/entities/reserve.entity.ts");
let Price = class Price {
};
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Price.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => reserve_entity_1.Reserve, reserve => reserve.prices),
    (0, typeorm_1.JoinColumn)({ name: 'reserve_id' }),
    __metadata("design:type", typeof (_a = typeof reserve_entity_1.Reserve !== "undefined" && reserve_entity_1.Reserve) === "function" ? _a : Object)
], Price.prototype, "reserve", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Price.prototype, "value", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }),
    __metadata("design:type", typeof (_b = typeof Date !== "undefined" && Date) === "function" ? _b : Object)
], Price.prototype, "date", void 0);
Price = __decorate([
    (0, typeorm_1.Entity)()
], Price);
exports.Price = Price;


/***/ }),

/***/ "./libs/common/src/entities/reserve.entity.ts":
/*!****************************************************!*\
  !*** ./libs/common/src/entities/reserve.entity.ts ***!
  \****************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Reserve = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const pair_entity_1 = __webpack_require__(/*! ./pair.entity */ "./libs/common/src/entities/pair.entity.ts");
const price_entity_1 = __webpack_require__(/*! ./price.entity */ "./libs/common/src/entities/price.entity.ts");
const token_entity_1 = __webpack_require__(/*! ./token.entity */ "./libs/common/src/entities/token.entity.ts");
let Reserve = class Reserve {
};
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Reserve.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Reserve.prototype, "reserve0", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Reserve.prototype, "reserve1", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => pair_entity_1.Pair, pair => pair.reserves),
    (0, typeorm_1.JoinColumn)({ name: 'pair_id' }),
    __metadata("design:type", typeof (_a = typeof pair_entity_1.Pair !== "undefined" && pair_entity_1.Pair) === "function" ? _a : Object)
], Reserve.prototype, "pair", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => price_entity_1.Price, price => price.reserve),
    (0, typeorm_1.JoinColumn)({ name: 'price_ids' }),
    __metadata("design:type", Array)
], Reserve.prototype, "prices", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => token_entity_1.Token, token => token.reserve),
    (0, typeorm_1.JoinColumn)({ name: 'token_ids' }),
    __metadata("design:type", Array)
], Reserve.prototype, "tokens", void 0);
Reserve = __decorate([
    (0, typeorm_1.Entity)()
], Reserve);
exports.Reserve = Reserve;


/***/ }),

/***/ "./libs/common/src/entities/token.entity.ts":
/*!**************************************************!*\
  !*** ./libs/common/src/entities/token.entity.ts ***!
  \**************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Token = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const reserve_entity_1 = __webpack_require__(/*! ./reserve.entity */ "./libs/common/src/entities/reserve.entity.ts");
let Token = class Token {
};
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Token.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'token_name' }),
    __metadata("design:type", String)
], Token.prototype, "tokenName", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], Token.prototype, "decimal", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => reserve_entity_1.Reserve, reserve => reserve.tokens),
    (0, typeorm_1.JoinColumn)({ name: 'reserve_id' }),
    __metadata("design:type", typeof (_a = typeof reserve_entity_1.Reserve !== "undefined" && reserve_entity_1.Reserve) === "function" ? _a : Object)
], Token.prototype, "reserve", void 0);
Token = __decorate([
    (0, typeorm_1.Entity)()
], Token);
exports.Token = Token;


/***/ }),

/***/ "./libs/common/src/index.ts":
/*!**********************************!*\
  !*** ./libs/common/src/index.ts ***!
  \**********************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
__exportStar(__webpack_require__(/*! ./rmq/rmq.service */ "./libs/common/src/rmq/rmq.service.ts"), exports);
__exportStar(__webpack_require__(/*! ./rmq/rmq.module */ "./libs/common/src/rmq/rmq.module.ts"), exports);
__exportStar(__webpack_require__(/*! ./base */ "./libs/common/src/base/index.ts"), exports);


/***/ }),

/***/ "./libs/common/src/rmq/rmq.module.ts":
/*!*******************************************!*\
  !*** ./libs/common/src/rmq/rmq.module.ts ***!
  \*******************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var RmqModule_1;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.RmqModule = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const microservices_1 = __webpack_require__(/*! @nestjs/microservices */ "@nestjs/microservices");
const rmq_service_1 = __webpack_require__(/*! ./rmq.service */ "./libs/common/src/rmq/rmq.service.ts");
let RmqModule = RmqModule_1 = class RmqModule {
    static register({ name }) {
        return {
            module: RmqModule_1,
            imports: [
                microservices_1.ClientsModule.registerAsync([
                    {
                        name,
                        useFactory: (configService) => ({
                            transport: microservices_1.Transport.RMQ,
                            options: {
                                urls: [configService.get('RABBIT_MQ_URI')],
                                queue: configService.get(`RABBIT_MQ_${name}_QUEUE`),
                            },
                        }),
                        inject: [config_1.ConfigService],
                    },
                ]),
            ],
            exports: [microservices_1.ClientsModule],
        };
    }
};
RmqModule = RmqModule_1 = __decorate([
    (0, common_1.Module)({
        providers: [rmq_service_1.RmqService],
        exports: [rmq_service_1.RmqService],
    })
], RmqModule);
exports.RmqModule = RmqModule;


/***/ }),

/***/ "./libs/common/src/rmq/rmq.service.ts":
/*!********************************************!*\
  !*** ./libs/common/src/rmq/rmq.service.ts ***!
  \********************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.RmqService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const microservices_1 = __webpack_require__(/*! @nestjs/microservices */ "@nestjs/microservices");
let RmqService = class RmqService {
    constructor(configService) {
        this.configService = configService;
    }
    getOptions(queue, noAck = false) {
        return {
            transport: microservices_1.Transport.RMQ,
            options: {
                urls: [this.configService.get('RABBIT_MQ_URI')],
                queue: this.configService.get(`RABBIT_MQ_MAILING_QUEUE`),
                noAck,
                persistent: true,
            },
        };
    }
    ack(context) {
        const channel = context.getChannelRef();
        const originalMessage = context.getMessage();
        channel.ack(originalMessage);
    }
};
RmqService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _a : Object])
], RmqService);
exports.RmqService = RmqService;


/***/ }),

/***/ "@nestjs/common":
/*!*********************************!*\
  !*** external "@nestjs/common" ***!
  \*********************************/
/***/ ((module) => {

module.exports = require("@nestjs/common");

/***/ }),

/***/ "@nestjs/config":
/*!*********************************!*\
  !*** external "@nestjs/config" ***!
  \*********************************/
/***/ ((module) => {

module.exports = require("@nestjs/config");

/***/ }),

/***/ "@nestjs/core":
/*!*******************************!*\
  !*** external "@nestjs/core" ***!
  \*******************************/
/***/ ((module) => {

module.exports = require("@nestjs/core");

/***/ }),

/***/ "@nestjs/microservices":
/*!****************************************!*\
  !*** external "@nestjs/microservices" ***!
  \****************************************/
/***/ ((module) => {

module.exports = require("@nestjs/microservices");

/***/ }),

/***/ "@nestjs/typeorm":
/*!**********************************!*\
  !*** external "@nestjs/typeorm" ***!
  \**********************************/
/***/ ((module) => {

module.exports = require("@nestjs/typeorm");

/***/ }),

/***/ "typeorm":
/*!**************************!*\
  !*** external "typeorm" ***!
  \**************************/
/***/ ((module) => {

module.exports = require("typeorm");

/***/ }),

/***/ "web3":
/*!***********************!*\
  !*** external "web3" ***!
  \***********************/
/***/ ((module) => {

module.exports = require("web3");

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId].call(module.exports, module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry need to be wrapped in an IIFE because it need to be isolated against other modules in the chunk.
(() => {
var exports = __webpack_exports__;
/*!**********************************!*\
  !*** ./apps/gateway/src/main.ts ***!
  \**********************************/

Object.defineProperty(exports, "__esModule", ({ value: true }));
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const core_1 = __webpack_require__(/*! @nestjs/core */ "@nestjs/core");
const gateway_module_1 = __webpack_require__(/*! ./gateway.module */ "./apps/gateway/src/gateway.module.ts");
async function bootstrap() {
    const app = await core_1.NestFactory.create(gateway_module_1.GatewayModule);
    const apiVersion = 'api/v1';
    app.setGlobalPrefix(apiVersion);
    app.useGlobalPipes(new common_1.ValidationPipe());
    const configService = app.get(config_1.ConfigService);
    await app.listen(configService.get('PORT'));
}
bootstrap();

})();

/******/ })()
;