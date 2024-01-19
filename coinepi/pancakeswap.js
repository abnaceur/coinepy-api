const Web3 = require("web3");
const fs = require("fs/promises");

// Assuming you have a provider connected to the BSC network
const providerUrl = "https://bsc-dataseed.binance.org/";
const web3 = new Web3(new Web3.providers.HttpProvider(providerUrl));

// PancakeSwap Factory contract address on BSC
const pancakeFactoryAddress = "0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73"; // Replace with the actual PancakeSwap Factory address

// PancakeSwap Factory contract ABI
const pancakeFactoryABI = require("./abis/pancakeSwap.json");

const pancakeFactoryContract = new web3.eth.Contract(
  pancakeFactoryABI,
  pancakeFactoryAddress
);

let startingIndex = 876000;
const numberOfPairs = 1000;

async function getAllPairs() {
  try {
    // Get the total number of pairs
    const allPairsLength = await pancakeFactoryContract.methods
      .allPairsLength()
      .call();

      startingIndex = numberOfPairs + startingIndex;
    // Check if we should stop the interval
    if (numberOfPairs + startingIndex > allPairsLength) {
      clearInterval(intervalId);
      console.log("Interval stopped: Reached the end of allPairsList.");
      return;
    }

    const pairAddresses = await Promise.all(
      Array.from({ length: numberOfPairs }, (_, index) =>
        pancakeFactoryContract.methods.allPairs(startingIndex + index).call()
      )
    );

    // Initialize an array to store token information
    const tokenList = [];
    let index = startingIndex;

    // Iterate over pair addresses and fetch token information
    for (const pair of pairAddresses) {
      const pairContract = new web3.eth.Contract(
        require("./abis/pancakePair.json"),
        pair
      );

      const token0Address = await pairContract.methods.token0().call();
      const token1Address = await pairContract.methods.token1().call();

      const token0Contract = new web3.eth.Contract(
        require("./abis/erc20.json"),
        token0Address
      );
      const token1Contract = new web3.eth.Contract(
        require("./abis/erc20.json"),
        token1Address
      );

      const token0Symbol = await token0Contract.methods.symbol().call();
      const token1Symbol = await token1Contract.methods.symbol().call();

      const token0Decimals = await token0Contract.methods.decimals().call();
      const token1Decimals = await token1Contract.methods.decimals().call();

      console.log(
        `${index} : Pair ${token0Symbol} / ${token1Symbol} created ...`
      );
      index++;
      tokenList.push({
        pairAddress: pair,
        contractABI:
          '[{"inputs":[],"payable":false,"stateMutability":"nonpayable","type":"constructor"}, ...]',
        token0: token0Symbol,
        token0Address,
        token0Decimal: token0Decimals,
        token1: token1Symbol,
        token1Address,
        token1Decimal: token1Decimals,
        blockchain: "BSC",
      });
    }

    // Convert tokenList to JSON format
    const tokenListJSON = JSON.stringify(tokenList, null, 2); // Adds indentation for better readability

    // Specify the file path where you want to save the tokenList
    const filePath = `tokenList${startingIndex}--${numberOfPairs}.json`;

    // Write the tokenList to the file
    await fs.writeFile(filePath, tokenListJSON);

    console.log(`Token list successfully written to ${filePath}`);
  } catch (error) {
    console.error("Error:", error.message);
  }
}

// Set an interval for 1000 seconds (1000 * 1000 milliseconds) to execute getAllPairs
const intervalId = setInterval(getAllPairs, 1000 * 1000);