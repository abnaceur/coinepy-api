const Web3 = require("web3");
const axios = require("axios");

// Blockchains
const bscEndpoint = `https://bsc-dataseed.binance.org/`;
const ethEndpoint = `https://mainnet.infura.io/v3/${process.env.INFURA_API_KEY || ""}`;

class Coinepy {
  constructor(chainEndpoint, smcontractAddress, contractAbi) {
    this.chainEndpoint = chainEndpoint;
    this.smcontractAddress = smcontractAddress;
    this.contractAbi = contractAbi;

    this.initContract();
  }

  initContract() {
    this.web3 = new Web3(this.chainEndpoint);
    this.contract = new this.web3.eth.Contract(
      this.contractAbi,
      this.smcontractAddress
    );
  }

  async getTokenReserves() {
    try {
      const totalSupply = await this.contract.methods.getReserves().call();
      const decimals = await this.contract.methods.decimals().call();

      return {
        reserve0: totalSupply._reserve0,
        reserve1: totalSupply._reserve1,
      };
    } catch (error) {
      console.error("Error:", error.message || error);
    }
  }

  calculateWethBridgValues(
    tokenName,
    wethReserve,
    wethReserveDecimal,
    wethUsdtReserve,
    wethUsdtReserveDecimal,
    tokenReserve0,
    tokenReserve0Decimal,
    tokenWethReserve,
    tokenWethReserveDecimal
  ) {
    // Calculate the value of SKI in WETH
    let wethUsdt =
      wethUsdtReserve /
      10 ** wethUsdtReserveDecimal /
      (wethReserve / 10 ** wethReserveDecimal);

    let toekPrice =
      tokenWethReserve /
      10 ** tokenWethReserveDecimal /
      (tokenReserve0 / 10 ** tokenReserve0Decimal);

    const tokenValueInUSDT = toekPrice * wethUsdt;

    console.log(`1 ${tokenName} = ${tokenValueInUSDT.toFixed(6)} USDT`);
  }

  calculateValueInUSDT(
    tokenName,
    tokenReserve0,
    tokenReserve0Decimal,
    tokenWethReserve,
    tokenWethReserveDecimal
  ) {
    // Calculate the value of SKI in WETH
    let toekPrice =
      tokenWethReserve /
      10 ** tokenWethReserveDecimal /
      (tokenReserve0 / 10 ** tokenReserve0Decimal);

    const tokenValueInUSDT = toekPrice;

    console.log(`1 ${tokenName} = ${tokenValueInUSDT.toFixed(6)} USDT`);
  }
}

async function main() {
  // WETH to USDT
  const wethusdtAddress = "0x0d4a11d5EEaaC28EC3F61d100daF4d40471f1852";
  const wethusdtAbi = require("./abis/wethusdabi.json");

  let coinepy = new Coinepy(ethEndpoint, wethusdtAddress, wethusdtAbi);
  let wethusdt = await coinepy.getTokenReserves();

  // SKI to WETH coin
  const skiwethCnAddress = "0xDc02a27a9A4aCB8fC194004004e4aD3d703efEF3";
  const skiwethAbi = require("./abis/skiweythabi.json");

  coinepy = new Coinepy(ethEndpoint, skiwethCnAddress, skiwethAbi);
  const skiweth = await coinepy.getTokenReserves();

  coinepy.calculateWethBridgValues(
    "SKI",
    wethusdt.reserve0,
    18,
    wethusdt.reserve1,
    6,
    skiweth.reserve0,
    9,
    skiweth.reserve1,
    18
  );

  // WETH to USDT
  //   coinepy = new Coinepy(ethEndpoint, wethusdtAddress, wethusdtAbi);
  //   wethusdt = await coinepy.getTokenReserves();

  //   Irina classic tokenn
  // const orionToWethAddress = "0x2540E8A010c77119bb571E3A6C3EE42fe0a2E08E";
  // const orionwethabi = require("./abis/ornwethabi.json");

  // coinepy = new Coinepy(ethEndpoint, orionToWethAddress, orionwethabi);
  // const orionweth = await coinepy.getTokenReserves();

  // coinepy.calculateValueInUSDT(
  //   "ORN",
  //   orionweth.reserve0,
  //   8,
  //   orionweth.reserve1,
  //   6
  // );
// Auction token
  const auctionwethCnAddress = "0x30D4e73CC4580cbCf50BaAD3510d1E9Efa187716";
  const auctionwethCnAbi = require("./abis/auctionwethCnabi.json");

  coinepy = new Coinepy(ethEndpoint, auctionwethCnAddress, auctionwethCnAbi);
  const auctionweth = await coinepy.getTokenReserves();

  coinepy.calculateWethBridgValues(
    "AUCTION",
    wethusdt.reserve0,
    18,
    wethusdt.reserve1,
    6,
    auctionweth.reserve0,
    18,
    auctionweth.reserve1,
    18
  );

  // Self Token
  const selfwethCnAddress = "0xA6be7F7C6c454B364cDA446ea39Be9e5E4369DE8";
  const selfwethCnAbi = require("./abis/selfwethCnabi.json");

  coinepy = new Coinepy(ethEndpoint, selfwethCnAddress, selfwethCnAbi);
  const selfweth = await coinepy.getTokenReserves();

  coinepy.calculateWethBridgValues(
    "SELF",
    wethusdt.reserve0,
    18,
    wethusdt.reserve1,
    6,
    selfweth.reserve0,
    18,
    selfweth.reserve1,
    18
  );


}

// Call the async function
main();
