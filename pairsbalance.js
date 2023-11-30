// var Web3 = require('web3');
// var web3 = new Web3('https://mainnet.infura.io/v3/REPLACE_WITH_LOCAL_ID');
// or
// var web3 = new Web3(new Web3.providers.HttpProvider('http://localhost:8545'));

// change provider
// web3.setProvider('ws://localhost:8546');

// or
// web3.setProvider(new Web3.providers.WebsocketProvider('ws://localhost:8546'));

// Using the IPC provider in node.js
// var net = require('net');
// var web3 = new Web3('/Users/myuser/Library/Ethereum/geth.ipc', net); // mac os path
// or
// var web3 = new Web3(new Web3.providers.IpcProvider('/Users/myuser/Library/Ethereum/geth.ipc', net)); // mac os path
// on windows the path is: "\\\\.\\pipe\\geth.ipc"
// on linux the path is: "/users/myuser/.ethereum/geth.ipc"

// web3.eth.getBalance('0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c' [, defaultBlock] [, callback])

// var totalTransactions = 0;
// for(var i=13320120; i <= 13320123; i++){
//     web3.eth.getBlockTransactionCount(i).then(res => {
//         console.log("totalTransactions :", res);
//         totalTransactions += res;
//     })
// }

// web3.eth.getBalance('0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c').then(res => console.log(res))

// const Web3 = require("web3");

// Replace 'YOUR_INFURA_API_KEY' with your Infura API key or provide your own Ethereum node URL
// const web3 = new Web3(new Web3.providers.HttpProvider('https://mainnet.infura.io/v3/REPLACE_WITH_LOCAL_ID'));
const Web3 = require("web3");

const infuraApiKey = 'REPLACE_WITH_LOCAL_ID';
// const bscEndpoint = `https://bsc-dataseed.binance.org/`;
const bscEndpoint = `https://mainnet.infura.io/v3/REPLACE_WITH_LOCAL_ID`;

// const web3 = new Web3(new Web3.providers.HttpProvider(bscEndpoint));
const web3 = new Web3(bscEndpoint);

// Replace 'YOUR_CONTRACT_ADDRESS' with the actual contract address
const contractAddress = "0x6De037ef9aD2725EB40118Bb1702EBb27e4Aeb24";

const btcusdabi = [{"constant":false,"inputs":[{"name":"newImplementation","type":"address"}],"name":"upgradeTo","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":false,"inputs":[{"name":"newImplementation","type":"address"},{"name":"data","type":"bytes"}],"name":"upgradeToAndCall","outputs":[],"payable":true,"stateMutability":"payable","type":"function"},{"constant":true,"inputs":[],"name":"implementation","outputs":[{"name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"newAdmin","type":"address"}],"name":"changeAdmin","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"admin","outputs":[{"name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"inputs":[{"name":"_implementation","type":"address"},{"name":"_data","type":"bytes"}],"payable":true,"stateMutability":"payable","type":"constructor"},{"payable":true,"stateMutability":"payable","type":"fallback"},{"anonymous":false,"inputs":[{"indexed":false,"name":"previousAdmin","type":"address"},{"indexed":false,"name":"newAdmin","type":"address"}],"name":"AdminChanged","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"name":"implementation","type":"address"}],"name":"Upgraded","type":"event"}]

// Create a contract instance
const contract = new web3.eth.Contract(btcusdabi, contractAddress);

// Function to get the total supply of the token
async function getTotalSupply() {
  try {
    // Call the totalSupply function on the contract to get the total supply of the token
    // const totalSupply = await contract.methods.totalSupply().call();

    console.log(`Total Supply of the Token: ${JSON.stringify(contract)}`);
  } catch (error) {
    console.error("Error:", error.message || error);
  }
}

getTotalSupply();


// const Web3 = require('web3');

// // Replace 'YOUR_INFURA_API_KEY' with your Infura API key or provide your own Ethereum node URL
// const infuraApiKey = 'REPLACE_WITH_LOCAL_ID';
// const web3 = new Web3(`https://mainnet.infura.io/v3/${infuraApiKey}`);

// // Replace 'YOUR_TOKEN_ADDRESS' with the actual ERC-20 token address
// const tokenAddress = '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c';

// // ERC-20 Total Supply ABI
// const erc20Abi = require('./abis/JoeAbi/btcusd.json');

// // Create an ERC-20 contract instance
// const tokenContract = new web3.eth.Contract(erc20Abi, tokenAddress);

// async function getTotalSupply() {
//   try {
//     // Call the totalSupply function on the ERC-20 contract
//     // const totalSupply = await tokenContract.methods.totalSupply().call();

//     console.log('Total Supply of the ERC-20 token:', web3.);
//   } catch (error) {
//     console.error('Error:', error.message);
//   }
// }

// // Call the function to get the total supply
// getTotalSupply();

// var Eth = require('web3-eth');

// "Eth.providers.givenProvider" will be set if in an Ethereum supported browser.
// var eth = new Eth(Eth.givenProvider || 'ws://mainnet.infura.io/v3/REPLACE_WITH_LOCAL_ID');

// or using the web3 umbrella package

// var Web3 = require('web3');
// var web3 = new Web3(Web3.givenProvider);
