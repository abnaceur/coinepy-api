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
var CoinepyService_1;
var _a, _b, _c, _d, _e;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.CoinepyService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const typeorm_1 = __webpack_require__(/*! @nestjs/typeorm */ "@nestjs/typeorm");
const gateway_repository_1 = __webpack_require__(/*! ./gateway.repository */ "./apps/gateway/src/gateway.repository.ts");
const entities_1 = __webpack_require__(/*! @app/common/entities */ "./libs/common/src/entities/index.ts");
const typeorm_2 = __webpack_require__(/*! typeorm */ "typeorm");
const gateway_service_1 = __webpack_require__(/*! ./gateway.service */ "./apps/gateway/src/gateway.service.ts");
const mailing_service_1 = __webpack_require__(/*! ./mailing/mailing.service */ "./apps/gateway/src/mailing/mailing.service.ts");
let CoinepyService = CoinepyService_1 = class CoinepyService {
    constructor(datasource, gatewayRepository, mailingService, gatewayService, investementRepository) {
        this.datasource = datasource;
        this.gatewayRepository = gatewayRepository;
        this.mailingService = mailingService;
        this.gatewayService = gatewayService;
        this.investementRepository = investementRepository;
        this.logger = new common_1.Logger(CoinepyService_1.name);
    }
    getQueryRunner() {
        return this.datasource.createQueryRunner();
    }
    async getAllByTime(hour, page = 1, pageSize = 10) {
        const fiveHoursAgo = new Date();
        fiveHoursAgo.setHours(fiveHoursAgo.getHours() - hour);
        const [pairs, total] = await this.gatewayRepository
            .createQueryBuilder("pair")
            .leftJoinAndSelect("pair.reserves", "reserve")
            .leftJoinAndSelect("reserve.prices", "price", "price.date >= :fiveHoursAgo", { fiveHoursAgo })
            .leftJoinAndSelect("reserve.tokens", "token")
            .where("price.id IS NOT NULL")
            .andWhere("reserve.id IS NOT NULL")
            .andWhere("token.id IS NOT NULL")
            .getManyAndCount();
        if (page === 0) {
            page = 1;
            pageSize = total;
        }
        const totalPages = Math.ceil(total / pageSize);
        return {
            pairs,
            totalPages,
            totalPairs: total,
            currentPage: page,
        };
    }
    calculateGrowthPercentage(prices) {
        if (prices.length < 2) {
            return 0;
        }
        const initialPrice = parseFloat(prices[0].value);
        const finalPrice = parseFloat(prices[prices.length - 1].value);
        const percentageChange = ((finalPrice - initialPrice) / initialPrice) * 100;
        const formattedPercentageChange = percentageChange.toFixed(4);
        return parseFloat(formattedPercentageChange);
    }
    async getAllByTimeAndToken(hour, token) {
        const fiveHoursAgo = new Date();
        fiveHoursAgo.setHours(fiveHoursAgo.getHours() - hour);
        const pairs = await this.gatewayRepository
            .createQueryBuilder("pair")
            .leftJoinAndSelect("pair.reserves", "reserve")
            .leftJoinAndSelect("reserve.prices", "price", "price.date >= :fiveHoursAgo", { fiveHoursAgo })
            .leftJoinAndSelect("reserve.tokens", "token", "token.tokenName = :token", { token })
            .where("price.id IS NOT NULL")
            .andWhere("reserve.id IS NOT NULL")
            .andWhere("token.id IS NOT NULL")
            .getMany();
        let parsList = [];
        pairs.forEach((pair) => {
            if (pair.reserves[0])
                if (pair.reserves[0].tokens.length > 0) {
                    const growthPercentage = this.calculateGrowthPercentage(pair.reserves[0].prices);
                    pair.reserves[0].growthPercentage = growthPercentage;
                    parsList.push(pair);
                }
        });
        if (parsList.length > 0)
            return parsList;
        return {
            code: 200,
            data: null,
            msg: `Token ${token} not found.`,
        };
    }
    async getAll(page = 1, pageSize = 10) {
        const [pairs, total] = await this.gatewayRepository
            .createQueryBuilder("pair")
            .leftJoinAndSelect("pair.reserves", "reserve")
            .leftJoinAndSelect("reserve.prices", "price")
            .leftJoinAndSelect("reserve.tokens", "token")
            .where("price.id IS NOT NULL")
            .andWhere("reserve.id IS NOT NULL")
            .andWhere("token.id IS NOT NULL")
            .skip((page - 1) * pageSize)
            .take(pageSize)
            .getManyAndCount();
        const totalPages = Math.ceil(total / pageSize);
        return {
            pairs,
            totalPages,
            totalPairs: total,
            currentPage: page,
        };
    }
    async runWithDelay(pairsList, delay, chunkSize, callback) {
        let index = 0;
        const intervalId = setInterval(async () => {
            const chunk = pairsList.slice(index, index + chunkSize);
            index += chunkSize;
            if (chunk.length === 0) {
                clearInterval(intervalId);
            }
            else {
                await callback(chunk);
            }
        }, delay);
    }
    async calculatePrice() {
        try {
            let pairsList = await this.gatewayRepository
                .createQueryBuilder("pair")
                .leftJoinAndSelect("pair.reserves", "reserve")
                .leftJoinAndSelect("reserve.prices", "price")
                .leftJoinAndSelect("reserve.tokens", "token")
                .where("price.id IS NOT NULL")
                .andWhere("reserve.id IS NOT NULL")
                .andWhere("token.id IS NOT NULL")
                .getMany();
            const delay = 1000;
            const chunkSize = 20;
            await this.runWithDelay(pairsList, delay, chunkSize, async (chunk) => {
                console.log("chunk 222:", chunk.length);
                const promises = chunk.map(async (pairToken, i) => {
                    let reserve0, reserve1 = null;
                    let results = await this.gatewayService.getPairReserves(pairToken);
                    if (results)
                        if (pairToken.reserves[0])
                            if (pairToken.reserves[0].tokens[1] &&
                                pairToken.reserves[0].tokens[0]) {
                                reserve0 = results.reserve0;
                                reserve1 = results.reserve1;
                                const token0Value = this.gatewayService.calculateWethBridgValues(reserve0, pairToken.reserves[0].tokens[0].decimal, reserve1, pairToken.reserves[0].tokens[1].decimal);
                                await this.gatewayService.updateReserve(reserve0, reserve1, pairToken.id, pairToken.reserves[0].id);
                                await this.gatewayService.savePrice(token0Value, pairToken.reserves[0].id);
                            }
                });
                await Promise.all(promises);
            });
            return { code: 200, msg: "Price has been updated" };
        }
        catch (e) {
            return { code: 500, msg: e };
        }
    }
    async checkGrowthNotifictaion() {
        var _a;
        let tokensPOriceBytime = await this.getAllByTime(2, 0);
        let growth = 0;
        let growthTokens = "";
        let isGrowth = false;
        if (((_a = tokensPOriceBytime.pairs) === null || _a === void 0 ? void 0 : _a.length) > 0) {
            tokensPOriceBytime.pairs.forEach(async (pair) => {
                if (pair.reserves[0])
                    if (pair.reserves[0].tokens[0] && pair.reserves[0].tokens[1])
                        if (pair.reserves[0].tokens[0].tokenName &&
                            pair.reserves[0].tokens[1].tokenName)
                            if (pair.reserves.length > 0 && pair.reserves[0].prices) {
                                growth = this.calculateGrowthPercentage(pair.reserves[0].prices);
                                if (growth >= 3) {
                                    isGrowth = true;
                                    growthTokens =
                                        growthTokens +
                                            ` Growth for token ${pair.reserves[0].tokens[0].tokenName} /
          ${pair.reserves[0].tokens[1].tokenName} in the last 5 hours is ${growth} % <br></br> <br></br>`;
                                    this.logger.log(`Growth for token ${pair.reserves[0].tokens[0].tokenName} /
            ${pair.reserves[0].tokens[1].tokenName} is ${growth} %`);
                                }
                            }
                            else
                                this.logger.log("Error while retreiving price", pair);
            });
            let msgEmail = {
                to: "demo@example.invalid",
                subject: "COINEPY BUMP DETECTED",
                text: growthTokens,
                from: "demo@example.invalid",
                template: "./send-email",
                context: {
                    subject: "COINEPY BUMP DETECTED",
                    title: "COINEPY | YOU WAY TO GROWTH",
                    text: growthTokens,
                },
            };
            this.logger.log("Sending email started...");
            if (isGrowth)
                this.mailingService.sendEmail(msgEmail);
            this.logger.log("Sending email ended...");
        }
    }
    async getwatchListPairsList() {
        var _a;
        const tokensPOriceBytime = await this.getAllByTime(1);
        let growth = 0;
        if (((_a = tokensPOriceBytime.pairs) === null || _a === void 0 ? void 0 : _a.length) > 0) {
            tokensPOriceBytime.pairs.forEach(async (pair) => {
                if (pair.reserves[0])
                    if (pair.reserves[0].tokens[0] && pair.reserves[0].tokens[1])
                        if (pair.reserves[0].tokens[0].tokenName &&
                            pair.reserves[0].tokens[1].tokenName)
                            if (pair.reserves.length > 0 && pair.reserves[0].prices) {
                                growth = this.calculateGrowthPercentage(pair.reserves[0].prices);
                                pair.reserves[0].growth = growth;
                            }
                            else
                                this.logger.log("Error while retreiving price", pair);
            });
            let results = tokensPOriceBytime.pairs.filter((pair) => pair.reserves[0].growth > 0);
            return { pairs: results };
        }
        else
            return { pairs: [] };
    }
    async getInvest() {
        const investments = await this.gatewayRepository
            .createQueryBuilder("investment")
            .leftJoinAndSelect("investment.pair", "pair")
            .leftJoinAndSelect("pair.reserves", "reserve")
            .leftJoinAndSelect("reserve.prices", "price")
            .leftJoinAndSelect("reserve.tokens", "token")
            .getMany();
        return investments;
    }
    async getInvestByAccountID(accountId, blockchain) {
        try {
            const investments = await this.investementRepository
                .createQueryBuilder("investment")
                .where("investment.account = :accountId", { accountId })
                .where("investment.blockchain = :blockchain", { blockchain })
                .getMany();
            if (!investments || investments.length === 0) {
                throw new common_1.NotFoundException(`No investments found for account with id ${accountId} or blockchain ${blockchain}`);
            }
            return investments;
        }
        catch (error) {
            throw new common_1.NotFoundException(`No investments found for account with id ${accountId}`);
        }
    }
    async getInvestByPairId(pairId) {
        const investments = await this.gatewayRepository
            .createQueryBuilder("investment")
            .leftJoinAndSelect("investment.pair", "pair")
            .leftJoinAndSelect("pair.reserves", "reserve")
            .leftJoinAndSelect("reserve.prices", "price")
            .leftJoinAndSelect("reserve.tokens", "token", "tokens IS NOT NULL")
            .where("pair.id = :pairId", { pairId })
            .getMany();
        if (!investments || investments.length === 0) {
            throw new common_1.NotFoundException(`No investments found for pair with id ${pairId}`);
        }
        return investments;
    }
    async searchTokens(searchKey, page, pageSize) {
        const [pairs, total] = await this.gatewayRepository
            .createQueryBuilder("pair")
            .leftJoinAndSelect("pair.reserves", "reserve")
            .leftJoinAndSelect("reserve.prices", "price")
            .leftJoinAndSelect("reserve.tokens", "token")
            .where("price.id IS NOT NULL")
            .andWhere("reserve.id IS NOT NULL")
            .andWhere("token.id IS NOT NULL")
            .andWhere("token.tokenAddress IS NOT NULL")
            .andWhere("token.tokenName LIKE :searchKey OR token.tokenSymbol LIKE :searchKey OR token.tokenAddress LIKE :searchKey", { searchKey: `%${searchKey}%` })
            .skip((page - 1) * pageSize)
            .take(pageSize)
            .getManyAndCount();
        const totalPages = Math.ceil(total / pageSize);
        return {
            pairs,
            totalPages,
            totalPairs: total,
            currentPage: page,
        };
    }
    isValidTokenAddress(address) {
        const tokenAddressPattern = /^0x[0-9a-fA-F]{40}$/;
        return tokenAddressPattern.test(address);
    }
    async invest(request) {
        const queryRunner = this.getQueryRunner();
        try {
            if (request.investement.blockchain !== "BSC") {
                console.log("Blockchain not supported yet");
                return { code: 500, msg: "Blockchain not supported yet" };
            }
            if (!this.isValidTokenAddress(request.investement.tokenAddress))
                return { code: 500, msg: "Token address is not valid." };
            const investmentRepository = queryRunner.manager.getRepository(entities_1.Investment);
            const existingInvetsement = await investmentRepository.findOne({
                where: {
                    tokenAddress: request.investement.tokenAddress,
                    blockchain: request.investement.blockchain,
                },
            });
            if (existingInvetsement) {
                console.log("Investement already exists");
                return { code: 500, msg: "Investement already exists" };
            }
            let accountBalanaceOf = await this.gatewayService.getAccountBalance(request.investement.account_id, request.investement.tokenAddress, request.investement.blockchain);
            if (accountBalanaceOf == 0)
                return { code: 500, msg: "This account balance is 0" };
            await queryRunner.startTransaction();
            const prepareObject = {
                investedAmount: accountBalanaceOf,
                tokenAddress: request.investement.tokenAddress,
                account: request.investement.account_id,
                blockchain: request.investement.blockchain,
            };
            const newInvestment = await investmentRepository.save(prepareObject);
            await queryRunner.commitTransaction();
            return newInvestment;
        }
        catch (err) {
            console.log("Error : ", err);
            return { ccode: 500, msg: "An Error occured!" };
        }
        finally {
            await queryRunner.release();
        }
    }
};
CoinepyService = CoinepyService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Pair)),
    __param(4, (0, typeorm_1.InjectRepository)(entities_1.Investment)),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_2.DataSource !== "undefined" && typeorm_2.DataSource) === "function" ? _a : Object, typeof (_b = typeof gateway_repository_1.GatewayRepository !== "undefined" && gateway_repository_1.GatewayRepository) === "function" ? _b : Object, typeof (_c = typeof mailing_service_1.MailingService !== "undefined" && mailing_service_1.MailingService) === "function" ? _c : Object, typeof (_d = typeof gateway_service_1.GatewayService !== "undefined" && gateway_service_1.GatewayService) === "function" ? _d : Object, typeof (_e = typeof typeorm_2.Repository !== "undefined" && typeorm_2.Repository) === "function" ? _e : Object])
], CoinepyService);
exports.CoinepyService = CoinepyService;


/***/ }),

/***/ "./apps/gateway/src/constants/services.ts":
/*!************************************************!*\
  !*** ./apps/gateway/src/constants/services.ts ***!
  \************************************************/
/***/ ((__unused_webpack_module, exports) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.coinERC20Contract = exports.contractABI = exports.MAILING_SERVICE = void 0;
exports.MAILING_SERVICE = 'MAILING';
exports.contractABI = '[{"inputs":[],"payable":false,"stateMutability":"nonpayable","type":"constructor"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"owner","type":"address"},{"indexed":true,"internalType":"address","name":"spender","type":"address"},{"indexed":false,"internalType":"uint256","name":"value","type":"uint256"}],"name":"Approval","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"sender","type":"address"},{"indexed":false,"internalType":"uint256","name":"amount0","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"amount1","type":"uint256"},{"indexed":true,"internalType":"address","name":"to","type":"address"}],"name":"Burn","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"sender","type":"address"},{"indexed":false,"internalType":"uint256","name":"amount0","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"amount1","type":"uint256"}],"name":"Mint","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"sender","type":"address"},{"indexed":false,"internalType":"uint256","name":"amount0In","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"amount1In","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"amount0Out","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"amount1Out","type":"uint256"},{"indexed":true,"internalType":"address","name":"to","type":"address"}],"name":"Swap","type":"event"},{"anonymous":false,"inputs":[{"indexed":false,"internalType":"uint112","name":"reserve0","type":"uint112"},{"indexed":false,"internalType":"uint112","name":"reserve1","type":"uint112"}],"name":"Sync","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"from","type":"address"},{"indexed":true,"internalType":"address","name":"to","type":"address"},{"indexed":false,"internalType":"uint256","name":"value","type":"uint256"}],"name":"Transfer","type":"event"},{"constant":true,"inputs":[],"name":"DOMAIN_SEPARATOR","outputs":[{"internalType":"bytes32","name":"","type":"bytes32"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"MINIMUM_LIQUIDITY","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"PERMIT_TYPEHASH","outputs":[{"internalType":"bytes32","name":"","type":"bytes32"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"internalType":"address","name":"","type":"address"},{"internalType":"address","name":"","type":"address"}],"name":"allowance","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"internalType":"address","name":"spender","type":"address"},{"internalType":"uint256","name":"value","type":"uint256"}],"name":"approve","outputs":[{"internalType":"bool","name":"","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[{"internalType":"address","name":"","type":"address"}],"name":"balanceOf","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"internalType":"address","name":"to","type":"address"}],"name":"burn","outputs":[{"internalType":"uint256","name":"amount0","type":"uint256"},{"internalType":"uint256","name":"amount1","type":"uint256"}],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"decimals","outputs":[{"internalType":"uint8","name":"","type":"uint8"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"factory","outputs":[{"internalType":"address","name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"getReserves","outputs":[{"internalType":"uint112","name":"_reserve0","type":"uint112"},{"internalType":"uint112","name":"_reserve1","type":"uint112"},{"internalType":"uint32","name":"_blockTimestampLast","type":"uint32"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"internalType":"address","name":"_token0","type":"address"},{"internalType":"address","name":"_token1","type":"address"}],"name":"initialize","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"kLast","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"internalType":"address","name":"to","type":"address"}],"name":"mint","outputs":[{"internalType":"uint256","name":"liquidity","type":"uint256"}],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"name","outputs":[{"internalType":"string","name":"","type":"string"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"internalType":"address","name":"","type":"address"}],"name":"nonces","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"internalType":"address","name":"owner","type":"address"},{"internalType":"address","name":"spender","type":"address"},{"internalType":"uint256","name":"value","type":"uint256"},{"internalType":"uint256","name":"deadline","type":"uint256"},{"internalType":"uint8","name":"v","type":"uint8"},{"internalType":"bytes32","name":"r","type":"bytes32"},{"internalType":"bytes32","name":"s","type":"bytes32"}],"name":"permit","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"price0CumulativeLast","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"price1CumulativeLast","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"internalType":"address","name":"to","type":"address"}],"name":"skim","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":false,"inputs":[{"internalType":"uint256","name":"amount0Out","type":"uint256"},{"internalType":"uint256","name":"amount1Out","type":"uint256"},{"internalType":"address","name":"to","type":"address"},{"internalType":"bytes","name":"data","type":"bytes"}],"name":"swap","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"symbol","outputs":[{"internalType":"string","name":"","type":"string"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[],"name":"sync","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"token0","outputs":[{"internalType":"address","name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"token1","outputs":[{"internalType":"address","name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"totalSupply","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"value","type":"uint256"}],"name":"transfer","outputs":[{"internalType":"bool","name":"","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":false,"inputs":[{"internalType":"address","name":"from","type":"address"},{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"value","type":"uint256"}],"name":"transferFrom","outputs":[{"internalType":"bool","name":"","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"}]';
exports.coinERC20Contract = '[{\"constant\":true,\"inputs\":[],\"name\":\"name\",\"outputs\":[{\"name\":\"\",\"type\":\"string\"}],\"payable\":false,\"stateMutability\":\"view\",\"type\":\"function\"},{\"constant\":false,\"inputs\":[{\"name\":\"guy\",\"type\":\"address\"},{\"name\":\"wad\",\"type\":\"uint256\"}],\"name\":\"approve\",\"outputs\":[{\"name\":\"\",\"type\":\"bool\"}],\"payable\":false,\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"constant\":true,\"inputs\":[],\"name\":\"totalSupply\",\"outputs\":[{\"name\":\"\",\"type\":\"uint256\"}],\"payable\":false,\"stateMutability\":\"view\",\"type\":\"function\"},{\"constant\":false,\"inputs\":[{\"name\":\"src\",\"type\":\"address\"},{\"name\":\"dst\",\"type\":\"address\"},{\"name\":\"wad\",\"type\":\"uint256\"}],\"name\":\"transferFrom\",\"outputs\":[{\"name\":\"\",\"type\":\"bool\"}],\"payable\":false,\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"constant\":false,\"inputs\":[{\"name\":\"wad\",\"type\":\"uint256\"}],\"name\":\"withdraw\",\"outputs\":[],\"payable\":false,\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"constant\":true,\"inputs\":[],\"name\":\"decimals\",\"outputs\":[{\"name\":\"\",\"type\":\"uint8\"}],\"payable\":false,\"stateMutability\":\"view\",\"type\":\"function\"},{\"constant\":true,\"inputs\":[{\"name\":\"\",\"type\":\"address\"}],\"name\":\"balanceOf\",\"outputs\":[{\"name\":\"\",\"type\":\"uint256\"}],\"payable\":false,\"stateMutability\":\"view\",\"type\":\"function\"},{\"constant\":true,\"inputs\":[],\"name\":\"symbol\",\"outputs\":[{\"name\":\"\",\"type\":\"string\"}],\"payable\":false,\"stateMutability\":\"view\",\"type\":\"function\"},{\"constant\":false,\"inputs\":[{\"name\":\"dst\",\"type\":\"address\"},{\"name\":\"wad\",\"type\":\"uint256\"}],\"name\":\"transfer\",\"outputs\":[{\"name\":\"\",\"type\":\"bool\"}],\"payable\":false,\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"constant\":false,\"inputs\":[],\"name\":\"deposit\",\"outputs\":[],\"payable\":true,\"stateMutability\":\"payable\",\"type\":\"function\"},{\"constant\":true,\"inputs\":[{\"name\":\"\",\"type\":\"address\"},{\"name\":\"\",\"type\":\"address\"}],\"name\":\"allowance\",\"outputs\":[{\"name\":\"\",\"type\":\"uint256\"}],\"payable\":false,\"stateMutability\":\"view\",\"type\":\"function\"},{\"payable\":true,\"stateMutability\":\"payable\",\"type\":\"fallback\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"name\":\"src\",\"type\":\"address\"},{\"indexed\":true,\"name\":\"guy\",\"type\":\"address\"},{\"indexed\":false,\"name\":\"wad\",\"type\":\"uint256\"}],\"name\":\"Approval\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"name\":\"src\",\"type\":\"address\"},{\"indexed\":true,\"name\":\"dst\",\"type\":\"address\"},{\"indexed\":false,\"name\":\"wad\",\"type\":\"uint256\"}],\"name\":\"Transfer\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"name\":\"dst\",\"type\":\"address\"},{\"indexed\":false,\"name\":\"wad\",\"type\":\"uint256\"}],\"name\":\"Deposit\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"name\":\"src\",\"type\":\"address\"},{\"indexed\":false,\"name\":\"wad\",\"type\":\"uint256\"}],\"name\":\"Withdrawal\",\"type\":\"event\"}]';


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
    async getCoinList(page, pageSize) {
        return this.coinepyService.getAll(page, pageSize);
    }
    async getCoinListCalculation() {
        return this.coinepyService.calculatePrice();
    }
    async getCoinListByHour(hour, page, pageSize) {
        return this.coinepyService.getAllByTime(hour, page, pageSize);
    }
    async getCoinListByHourToken(request) {
        return this.coinepyService.getAllByTimeAndToken(request.hour, request.token);
    }
    async searchTokenController(searchkey, page, pageSize) {
        return this.coinepyService.searchTokens(searchkey, page, pageSize);
    }
    async investInToken(request) {
        return this.coinepyService.invest(request);
    }
    async getInvestInTokenByAccountId(accountId, blockchain) {
        return this.coinepyService.getInvestByAccountID(accountId, blockchain);
    }
    async getInvest() {
        return this.coinepyService.getInvest();
    }
    async getWatchList(page, pageSize) {
        return this.coinepyService.getwatchListPairsList();
    }
    async getWatchListById(watchListId) {
        return this.gatewayService.getWatchListById(watchListId);
    }
    async createWatchList(createWatchListDto) {
        return this.gatewayService.createWatchList(createWatchListDto);
    }
    removeAllWatchList() {
        return this.gatewayService.removeWatchList();
    }
    async createAccountController(createWatchListDto) {
        return this.gatewayService.createAccount(createWatchListDto);
    }
    async getAccountInvestmentController(address) {
        return this.gatewayService.getAccountInvestment(address);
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
    (0, common_1.Get)("list/:page/:pageSize"),
    __param(0, (0, common_1.Param)("page")),
    __param(1, (0, common_1.Param)("pageSize")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getCoinList", null);
__decorate([
    (0, common_1.Get)("calculate"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getCoinListCalculation", null);
__decorate([
    (0, common_1.Get)("hour/:hour/:page/:pageSize"),
    __param(0, (0, common_1.Param)("hour")),
    __param(1, (0, common_1.Param)("page")),
    __param(2, (0, common_1.Param)("pageSize")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Number]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getCoinListByHour", null);
__decorate([
    (0, common_1.Post)("hour/token"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getCoinListByHourToken", null);
__decorate([
    (0, common_1.Get)("token/search/:searchkey/:page/:pageSize"),
    __param(0, (0, common_1.Param)("searchkey")),
    __param(1, (0, common_1.Param)("page")),
    __param(2, (0, common_1.Param)("pageSize")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "searchTokenController", null);
__decorate([
    (0, common_1.Post)("invest"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "investInToken", null);
__decorate([
    (0, common_1.Get)("invest/:accountId/:blockchain"),
    __param(0, (0, common_1.Param)("accountId")),
    __param(1, (0, common_1.Param)("blockchain")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, String]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getInvestInTokenByAccountId", null);
__decorate([
    (0, common_1.Get)("invest"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getInvest", null);
__decorate([
    (0, common_1.Get)("watchlist/:page/:pageSize"),
    __param(0, (0, common_1.Param)("page")),
    __param(1, (0, common_1.Param)("pageSize")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getWatchList", null);
__decorate([
    (0, common_1.Get)("watchlist/byid/:watchListId"),
    __param(0, (0, common_1.Param)("watchListId")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getWatchListById", null);
__decorate([
    (0, common_1.Post)("watchlist"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "createWatchList", null);
__decorate([
    (0, common_1.Get)("watchlist/delete"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], GatewayController.prototype, "removeAllWatchList", null);
__decorate([
    (0, common_1.Post)("account"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "createAccountController", null);
__decorate([
    (0, common_1.Get)("account/invest/:address"),
    __param(0, (0, common_1.Param)("address")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GatewayController.prototype, "getAccountInvestmentController", null);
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
const schedule_1 = __webpack_require__(/*! @nestjs/schedule */ "@nestjs/schedule");
const mailing_module_1 = __webpack_require__(/*! ./mailing/mailing.module */ "./apps/gateway/src/mailing/mailing.module.ts");
const mailing_service_1 = __webpack_require__(/*! ./mailing/mailing.service */ "./apps/gateway/src/mailing/mailing.service.ts");
let GatewayModule = class GatewayModule {
};
GatewayModule = __decorate([
    (0, common_1.Module)({
        imports: [
            schedule_1.ScheduleModule.forRoot(),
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
                username: "abn",
                password: "root",
                database: "coinepy",
                entities: [entities_1.WatchList, entities_1.Pair, entities_1.Price, entities_1.Reserve, entities_1.Token, entities_1.Investment, entities_1.Account],
                synchronize: true,
            }),
            typeorm_1.TypeOrmModule.forFeature([entities_1.Pair, entities_1.Price, entities_1.Reserve, entities_1.Token, entities_1.Account, entities_1.Investment]),
            mailing_module_1.MailingModule,
        ],
        controllers: [gateway_controller_1.GatewayController],
        providers: [
            gateway_service_1.GatewayService,
            mailing_service_1.MailingService,
            coinepy_service_1.CoinepyService,
            { provide: "bscEndpoint", useValue: "https://bsc-dataseed.binance.org/" },
            {
                provide: "ethEndpoint",
                useValue: "https://mainnet.infura.io/v3/REPLACE_WITH_LOCAL_ID",
            },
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
var GatewayService_1;
var _a, _b, _c, _d, _e;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.GatewayService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const typeorm_1 = __webpack_require__(/*! @nestjs/typeorm */ "@nestjs/typeorm");
const gateway_repository_1 = __webpack_require__(/*! ./gateway.repository */ "./apps/gateway/src/gateway.repository.ts");
const entities_1 = __webpack_require__(/*! @app/common/entities */ "./libs/common/src/entities/index.ts");
const typeorm_2 = __webpack_require__(/*! typeorm */ "typeorm");
const web3_1 = __webpack_require__(/*! web3 */ "web3");
const services_1 = __webpack_require__(/*! ./constants/services */ "./apps/gateway/src/constants/services.ts");
let GatewayService = GatewayService_1 = class GatewayService {
    constructor(datasource, gatewayRepository, bscEndpoint, ethEndpoint, reserveRepository, tokenRepository, accountRepository) {
        this.datasource = datasource;
        this.gatewayRepository = gatewayRepository;
        this.bscEndpoint = bscEndpoint;
        this.ethEndpoint = ethEndpoint;
        this.reserveRepository = reserveRepository;
        this.tokenRepository = tokenRepository;
        this.accountRepository = accountRepository;
        this.logger = new common_1.Logger(GatewayService_1.name);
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
            const { reserve0, reserve1, token0Address, token1Address, token1Name, token0Name, } = await this.getPairReserves(request);
            let symboleList = ["BNB", "WBNB", "BUSD"];
            let tokenPrice = 0;
            console.log("===> ", symboleList.includes(request.token0));
            if (!symboleList.includes(request.token0)) {
                tokenPrice = this.calculateWethBridgValues(reserve0, request.token0Decimal, reserve1, request.token1Decimal);
            }
            else
                tokenPrice = this.calculateWethBridgValues(reserve1, request.token1Decimal, reserve0, request.token0Decimal);
            console.log("tokenPrice :", tokenPrice);
            if (tokenPrice < 0.00001)
                throw Error("Token Volum is too less!");
            let pariCreated = await this.addNEwPair(request);
            if (!reserve0 ||
                reserve0 === undefined ||
                !reserve1 ||
                reserve1 === undefined ||
                !token0Address ||
                !token1Address)
                throw new Error("Failed to retreive Pair reserves!");
            const reservereCreated = await this.saveReserve(reserve0, reserve1, pariCreated.id);
            await this.addTokens(request.token0, request.token0Decimal, token0Address, reservereCreated.id, token0Name);
            await this.addTokens(request.token1, request.token1Decimal, token1Address, reservereCreated.id, token1Name);
            const token0Value = this.calculateWethBridgValues(reserve0, request.token0Decimal, reserve1, request.token1Decimal);
            let savedPrice = await this.savePrice(token0Value, reservereCreated.id);
            return savedPrice;
        }
        catch (err) {
            this.logger.log("Error while adding new pair", err);
        }
    }
    async savePrice(value, reserveId) {
        try {
            const prepareObject = {
                value,
                reserve: reserveId,
            };
            const newPrice = await this.gatewayRepository.save(prepareObject);
            return newPrice;
        }
        catch (e) {
            this.logger.log("Errpr while saving pair ", e);
        }
    }
    calculateWethBridgValues(reserve0, yoken0Decimal, reserve1, reserve1Decimal) {
        return reserve1 / 10 ** reserve1Decimal / (reserve0 / 10 ** yoken0Decimal);
    }
    async addTokens(tokenSymbol, decimal, tokenAddress, reserveId, tokenName) {
        try {
            if (!decimal || !tokenName || !reserveId)
                return;
            if (decimal == undefined)
                return;
            const prepareObject = {
                tokenSymbol,
                tokenName,
                decimal,
                tokenAddress,
                reserve: reserveId,
            };
            const newToken = await this.tokenRepository.save(prepareObject);
            return newToken;
        }
        catch (e) {
            this.logger.log("Errpr addTokens", e);
        }
    }
    async addNEwPair(request) {
        try {
            const prepareObject = {
                pairAddress: request.pairAddress,
                contractABI: request.contractABI,
                reserves: [],
                investments: [],
                blockchain: request.blockchain,
            };
            const newPair = await this.gatewayRepository.save(prepareObject);
            return newPair;
        }
        catch (e) {
            this.logger.log("Error while  saving new pair ", e);
        }
    }
    async saveReserve(reserve0, reserve1, pairId) {
        try {
            const prepareObject = {
                reserve0,
                reserve1,
                pair: pairId,
            };
            const newReserve = await this.reserveRepository.save(prepareObject);
            return newReserve;
        }
        catch (e) {
            this.logger.log("Error while saving reserve", e);
        }
    }
    async updateReserve(reserve0, reserve1, pairId, reserveId) {
        const queryRunner = this.getQueryRunner();
        try {
            let existingReserve = await this.reserveRepository.findOne({
                where: { id: reserveId },
            });
            if (!existingReserve)
                throw new Error("Reserve Doesn not exit!");
            existingReserve.reserve0 = reserve0;
            existingReserve.reserve1 = reserve1;
            const newReserve = await this.reserveRepository.save(existingReserve);
            return existingReserve[0];
        }
        catch (e) {
            this.logger.log("Error updaeting reserve ", e);
        }
    }
    initProvider(blockchain) {
        this.web3 = new web3_1.default(blockchain === "ETH" ? this.ethEndpoint : this.bscEndpoint);
    }
    initContract(contractABI, { pairAddress }) {
        this.contract = new this.web3.eth.Contract(JSON.parse(contractABI), pairAddress);
    }
    async getPairReserves(request) {
        try {
            this.initProvider(request.blockchain);
            this.initContract(services_1.contractABI, request);
            let reserves = await this.contract.methods.getReserves().call();
            const token0Address = await this.contract.methods.token0().call();
            const token1Address = await this.contract.methods.token1().call();
            this.initContract(services_1.coinERC20Contract, { pairAddress: token0Address });
            const token0Name = await this.contract.methods.name().call();
            this.initContract(services_1.coinERC20Contract, { pairAddress: token1Address });
            const token1Name = await this.contract.methods.name().call();
            if (!reserves._reserve0 || !reserves._reserve1)
                throw new Error("Failed to retreive reserves");
            return {
                token0Address,
                token1Address,
                token0Name,
                token1Name,
                reserve0: reserves._reserve0 ? reserves._reserve0.toString() : null,
                reserve1: reserves._reserve1 ? reserves._reserve1.toString() : null,
            };
        }
        catch (e) {
            this.logger.log("Error getPairReserves", e);
        }
    }
    async getwatchListPairs(page, pageSize) {
        const [pairs, total] = await this.gatewayRepository
            .createQueryBuilder("pair")
            .innerJoinAndSelect("pair.watchlist", "watchList")
            .leftJoinAndSelect("pair.reserves", "reserve")
            .leftJoinAndSelect("reserve.prices", "price")
            .leftJoinAndSelect("reserve.tokens", "token")
            .where("price.id IS NOT NULL")
            .andWhere("reserve.id IS NOT NULL")
            .andWhere("token.id IS NOT NULL")
            .skip((page - 1) * pageSize)
            .take(pageSize)
            .getManyAndCount();
        const totalPages = Math.ceil(total / pageSize);
        return {
            pairs,
            totalPages,
            totalPairs: total,
            currentPage: page,
        };
    }
    async getWatchListById(watchListId) {
        const watchList = await this.gatewayRepository
            .createQueryBuilder("pair")
            .innerJoinAndSelect("pair.watchlist", "watchList")
            .leftJoinAndSelect("pair.reserves", "reserve")
            .leftJoinAndSelect("reserve.prices", "price")
            .leftJoinAndSelect("reserve.tokens", "token")
            .where("price.id IS NOT NULL")
            .andWhere("reserve.id IS NOT NULL")
            .andWhere("token.id IS NOT NULL")
            .where("pair.id = :pairId", { watchListId })
            .getMany();
        if (!watchList) {
            throw new common_1.NotFoundException(`WatchList with id ${watchListId} not found`);
        }
        return watchList;
    }
    async removeWatchList() {
        const result = await this.gatewayRepository
            .createQueryBuilder("watchlist")
            .delete()
            .from(entities_1.WatchList)
            .execute();
        if (result.affected === 0) {
            throw new common_1.NotFoundException(`No WatchList records found`);
        }
        return result;
    }
    async createWatchList(createWatchListDto) {
        const { pairId, date } = createWatchListDto;
        const queryRunner = this.getQueryRunner();
        const pairExists = await this.gatewayRepository
            .createQueryBuilder("pair")
            .where("pair.id = :pairId", { pairId })
            .getOneOrFail();
        if (!pairExists) {
            throw new common_1.NotFoundException(`Pair with id ${pairId} not found`);
        }
        const watchList = {
            pair: pairExists,
        };
        const rerveRepository = queryRunner.manager.getRepository(entities_1.WatchList);
        return rerveRepository.save(watchList);
    }
    async createAccount(createWatchListDto) {
        const { walletAddress } = createWatchListDto;
        try {
            let existingAccount = await this.accountRepository.findOne({
                where: { walletAddress: walletAddress },
            });
            if (existingAccount)
                return existingAccount;
            const newReserve = await this.accountRepository.save({ walletAddress });
            return newReserve;
        }
        catch (e) {
            throw e;
        }
    }
    async getAccountInvestment(walletAddress) {
        const investList = await this.accountRepository
            .createQueryBuilder("account")
            .leftJoinAndSelect("account.investments", "investments")
            .where("account.walletAddress = :walletAddress", { walletAddress })
            .getMany();
        if (!investList) {
            throw new common_1.NotFoundException(`investList with id ${investList} not found`);
        }
        return investList;
    }
    async getAccountBalance(account_id, tokenAddress, blockchain) {
        let existingAccount = await this.accountRepository.findOne({
            where: { id: account_id },
        });
        if (!existingAccount)
            return { code: 404, msg: "Account Does not exist" };
        console.log("existingAccount :", existingAccount);
        this.initProvider(blockchain);
        this.initContract(services_1.coinERC20Contract, { pairAddress: tokenAddress });
        const acountBalanace = await this.contract.methods
            .balanceOf(existingAccount.walletAddress)
            .call();
        return acountBalanace.toString();
    }
};
GatewayService = GatewayService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Pair)),
    __param(2, (0, common_1.Inject)("bscEndpoint")),
    __param(3, (0, common_1.Inject)("ethEndpoint")),
    __param(4, (0, typeorm_1.InjectRepository)(entities_1.Reserve)),
    __param(5, (0, typeorm_1.InjectRepository)(entities_1.Token)),
    __param(6, (0, typeorm_1.InjectRepository)(entities_1.Account)),
    __metadata("design:paramtypes", [typeof (_a = typeof typeorm_2.DataSource !== "undefined" && typeorm_2.DataSource) === "function" ? _a : Object, typeof (_b = typeof gateway_repository_1.GatewayRepository !== "undefined" && gateway_repository_1.GatewayRepository) === "function" ? _b : Object, String, String, typeof (_c = typeof typeorm_2.Repository !== "undefined" && typeorm_2.Repository) === "function" ? _c : Object, typeof (_d = typeof typeorm_2.Repository !== "undefined" && typeorm_2.Repository) === "function" ? _d : Object, typeof (_e = typeof typeorm_2.Repository !== "undefined" && typeorm_2.Repository) === "function" ? _e : Object])
], GatewayService);
exports.GatewayService = GatewayService;


/***/ }),

/***/ "./apps/gateway/src/mailing/config/app.config.ts":
/*!*******************************************************!*\
  !*** ./apps/gateway/src/mailing/config/app.config.ts ***!
  \*******************************************************/
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
exports["default"] = (0, config_1.registerAs)('app', () => ({
    nodeEnv: process.env.NODE_ENV,
    name: process.env.APP_NAME,
    workingDirectory: process.env.PWD || process.cwd(),
    port: parseInt(process.env.APP_PORT || process.env.PORT, 10) || 3000,
    apiPrefix: process.env.API_PREFIX || 'api',
}));


/***/ }),

/***/ "./apps/gateway/src/mailing/config/mail-config.service.ts":
/*!****************************************************************!*\
  !*** ./apps/gateway/src/mailing/config/mail-config.service.ts ***!
  \****************************************************************/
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
exports.MailConfigService = void 0;
const path = __webpack_require__(/*! path */ "path");
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const handlebars_adapter_1 = __webpack_require__(/*! @nestjs-modules/mailer/dist/adapters/handlebars.adapter */ "@nestjs-modules/mailer/dist/adapters/handlebars.adapter");
let MailConfigService = class MailConfigService {
    constructor(configService) {
        this.configService = configService;
    }
    createMailerOptions() {
        return {
            transport: {
                host: "send.one.com",
                port: 465,
                auth: {
                    user: "demo@example.invalid",
                    pass: "REPLACE_LOCALLY",
                },
            },
            template: {
                dir: path.join(process.env.PWD, 'apps/mailing/src/mail-templates'),
                adapter: new handlebars_adapter_1.HandlebarsAdapter(),
                options: {
                    partials: {
                        dir: path.join(process.env.PWD, 'apps/mailing/src/mail-templates'),
                        options: {
                            strict: true,
                        },
                    },
                },
            },
        };
    }
};
MailConfigService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof config_1.ConfigService !== "undefined" && config_1.ConfigService) === "function" ? _a : Object])
], MailConfigService);
exports.MailConfigService = MailConfigService;


/***/ }),

/***/ "./apps/gateway/src/mailing/config/mail.config.ts":
/*!********************************************************!*\
  !*** ./apps/gateway/src/mailing/config/mail.config.ts ***!
  \********************************************************/
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
exports["default"] = (0, config_1.registerAs)('mail', () => ({
    port: parseInt(process.env.MAIL_PORT, 10),
    host: process.env.MAIL_HOST,
    user: process.env.MAIL_USER,
    password: process.env.MAIL_PASSWORD,
    defaultEmail: process.env.MAIL_DEFAULT_EMAIL,
    defaultName: process.env.MAIL_DEFAULT_NAME,
    ignoreTLS: process.env.MAIL_IGNORE_TLS === 'true',
    secure: process.env.MAIL_SECURE === 'true',
    requireTLS: process.env.MAIL_REQUIRE_TLS === 'true',
}));


/***/ }),

/***/ "./apps/gateway/src/mailing/mailing.module.ts":
/*!****************************************************!*\
  !*** ./apps/gateway/src/mailing/mailing.module.ts ***!
  \****************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.MailingModule = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const mailing_service_1 = __webpack_require__(/*! ./mailing.service */ "./apps/gateway/src/mailing/mailing.service.ts");
const config_1 = __webpack_require__(/*! @nestjs/config */ "@nestjs/config");
const common_2 = __webpack_require__(/*! @app/common */ "./libs/common/src/index.ts");
const app_config_1 = __webpack_require__(/*! ./config/app.config */ "./apps/gateway/src/mailing/config/app.config.ts");
const mail_config_1 = __webpack_require__(/*! ./config/mail.config */ "./apps/gateway/src/mailing/config/mail.config.ts");
const mailer_1 = __webpack_require__(/*! @nestjs-modules/mailer */ "@nestjs-modules/mailer");
const mail_config_service_1 = __webpack_require__(/*! ./config/mail-config.service */ "./apps/gateway/src/mailing/config/mail-config.service.ts");
let MailingModule = class MailingModule {
};
MailingModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: [
                    app_config_1.default,
                    mail_config_1.default,
                ],
                envFilePath: ['.env'],
            }),
            mailer_1.MailerModule.forRootAsync({
                useClass: mail_config_service_1.MailConfigService,
            }),
            common_2.RmqModule
        ],
        controllers: [],
        providers: [mailing_service_1.MailingService],
    })
], MailingModule);
exports.MailingModule = MailingModule;


/***/ }),

/***/ "./apps/gateway/src/mailing/mailing.service.ts":
/*!*****************************************************!*\
  !*** ./apps/gateway/src/mailing/mailing.service.ts ***!
  \*****************************************************/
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
var MailingService_1;
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.MailingService = void 0;
const common_1 = __webpack_require__(/*! @nestjs/common */ "@nestjs/common");
const mailer_1 = __webpack_require__(/*! @nestjs-modules/mailer */ "@nestjs-modules/mailer");
let MailingService = MailingService_1 = class MailingService {
    constructor(mailerService) {
        this.mailerService = mailerService;
        this.logger = new common_1.Logger(MailingService_1.name);
    }
    async sendEmail(mailData) {
        this.logger.log("Mailing data...", mailData);
        await this.mailerService.sendMail(mailData);
    }
};
MailingService = MailingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof mailer_1.MailerService !== "undefined" && mailer_1.MailerService) === "function" ? _a : Object])
], MailingService);
exports.MailingService = MailingService;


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

/***/ "./libs/common/src/entities/account.entity.ts":
/*!****************************************************!*\
  !*** ./libs/common/src/entities/account.entity.ts ***!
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
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Account = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const investment_entity_1 = __webpack_require__(/*! ./investment.entity */ "./libs/common/src/entities/investment.entity.ts");
let Account = class Account {
};
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Account.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'wallet_address', nullable: false }),
    __metadata("design:type", String)
], Account.prototype, "walletAddress", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'email', nullable: true }),
    __metadata("design:type", String)
], Account.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', nullable: false, default: true }),
    __metadata("design:type", Boolean)
], Account.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => investment_entity_1.Investment, investment => investment.account),
    (0, typeorm_1.JoinColumn)({ name: 'investment_ids' }),
    __metadata("design:type", Array)
], Account.prototype, "investments", void 0);
Account = __decorate([
    (0, typeorm_1.Entity)()
], Account);
exports.Account = Account;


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
__exportStar(__webpack_require__(/*! ./investment.entity */ "./libs/common/src/entities/investment.entity.ts"), exports);
__exportStar(__webpack_require__(/*! ./watch-list.entity */ "./libs/common/src/entities/watch-list.entity.ts"), exports);
__exportStar(__webpack_require__(/*! ./account.entity */ "./libs/common/src/entities/account.entity.ts"), exports);


/***/ }),

/***/ "./libs/common/src/entities/investment.entity.ts":
/*!*******************************************************!*\
  !*** ./libs/common/src/entities/investment.entity.ts ***!
  \*******************************************************/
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
var _a, _b, _c;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.Investment = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const pair_entity_1 = __webpack_require__(/*! ./pair.entity */ "./libs/common/src/entities/pair.entity.ts");
const account_entity_1 = __webpack_require__(/*! ./account.entity */ "./libs/common/src/entities/account.entity.ts");
let Investment = class Investment {
};
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Investment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'invested_amount', nullable: true }),
    __metadata("design:type", String)
], Investment.prototype, "investedAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'purchase_token_price', nullable: true }),
    __metadata("design:type", String)
], Investment.prototype, "purchaseTokenPrice", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cutLost', nullable: true }),
    __metadata("design:type", String)
], Investment.prototype, "cutLost", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'retreived_amount', nullable: true }),
    __metadata("design:type", String)
], Investment.prototype, "retreivedAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }),
    __metadata("design:type", typeof (_a = typeof Date !== "undefined" && Date) === "function" ? _a : Object)
], Investment.prototype, "purchaseDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'token_address', nullable: true }),
    __metadata("design:type", String)
], Investment.prototype, "tokenAddress", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'blockchain', nullable: false }),
    __metadata("design:type", String)
], Investment.prototype, "blockchain", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => pair_entity_1.Pair, pair => pair.investments),
    (0, typeorm_1.JoinColumn)({ name: 'pair_id' }),
    __metadata("design:type", typeof (_b = typeof pair_entity_1.Pair !== "undefined" && pair_entity_1.Pair) === "function" ? _b : Object)
], Investment.prototype, "pair", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, account => account.investments),
    (0, typeorm_1.JoinColumn)({ name: 'account_id' }),
    __metadata("design:type", typeof (_c = typeof account_entity_1.Account !== "undefined" && account_entity_1.Account) === "function" ? _c : Object)
], Investment.prototype, "account", void 0);
Investment = __decorate([
    (0, typeorm_1.Entity)()
], Investment);
exports.Investment = Investment;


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
const investment_entity_1 = __webpack_require__(/*! ./investment.entity */ "./libs/common/src/entities/investment.entity.ts");
const watch_list_entity_1 = __webpack_require__(/*! ./watch-list.entity */ "./libs/common/src/entities/watch-list.entity.ts");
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
__decorate([
    (0, typeorm_1.OneToMany)(() => investment_entity_1.Investment, investment => investment.pair),
    (0, typeorm_1.JoinColumn)({ name: 'investment_ids' }),
    __metadata("design:type", Array)
], Pair.prototype, "investments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => watch_list_entity_1.WatchList, watchList => watchList.pair),
    (0, typeorm_1.JoinColumn)({ name: 'reserve_ids' }),
    __metadata("design:type", Array)
], Pair.prototype, "watchlist", void 0);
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
    (0, typeorm_1.Column)({ name: 'token_address', nullable: true }),
    __metadata("design:type", String)
], Token.prototype, "tokenAddress", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'token_symbol', nullable: true }),
    __metadata("design:type", String)
], Token.prototype, "tokenSymbol", void 0);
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

/***/ "./libs/common/src/entities/watch-list.entity.ts":
/*!*******************************************************!*\
  !*** ./libs/common/src/entities/watch-list.entity.ts ***!
  \*******************************************************/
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
exports.WatchList = void 0;
const typeorm_1 = __webpack_require__(/*! typeorm */ "typeorm");
const pair_entity_1 = __webpack_require__(/*! ./pair.entity */ "./libs/common/src/entities/pair.entity.ts");
let WatchList = class WatchList {
};
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], WatchList.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => pair_entity_1.Pair, pair => pair.watchlist),
    (0, typeorm_1.JoinColumn)({ name: 'pair_id' }),
    __metadata("design:type", typeof (_a = typeof pair_entity_1.Pair !== "undefined" && pair_entity_1.Pair) === "function" ? _a : Object)
], WatchList.prototype, "pair", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }),
    __metadata("design:type", typeof (_b = typeof Date !== "undefined" && Date) === "function" ? _b : Object)
], WatchList.prototype, "date", void 0);
WatchList = __decorate([
    (0, typeorm_1.Entity)()
], WatchList);
exports.WatchList = WatchList;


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

/***/ "@nestjs-modules/mailer":
/*!*****************************************!*\
  !*** external "@nestjs-modules/mailer" ***!
  \*****************************************/
/***/ ((module) => {

module.exports = require("@nestjs-modules/mailer");

/***/ }),

/***/ "@nestjs-modules/mailer/dist/adapters/handlebars.adapter":
/*!**************************************************************************!*\
  !*** external "@nestjs-modules/mailer/dist/adapters/handlebars.adapter" ***!
  \**************************************************************************/
/***/ ((module) => {

module.exports = require("@nestjs-modules/mailer/dist/adapters/handlebars.adapter");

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

/***/ "@nestjs/schedule":
/*!***********************************!*\
  !*** external "@nestjs/schedule" ***!
  \***********************************/
/***/ ((module) => {

module.exports = require("@nestjs/schedule");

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

/***/ }),

/***/ "path":
/*!***********************!*\
  !*** external "path" ***!
  \***********************/
/***/ ((module) => {

module.exports = require("path");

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
    app.enableCors();
    const apiVersion = 'api/v1';
    app.setGlobalPrefix(apiVersion);
    app.useGlobalPipes(new common_1.ValidationPipe());
    const configService = app.get(config_1.ConfigService);
    await app.listen(3000);
    common_1.Logger.log("Gateway is running on port ", configService.get('PORT'));
}
bootstrap();

})();

/******/ })()
;