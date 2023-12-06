const axios = require('axios');

const binanceAPIBaseUrl = 'https://api.binance.com/api/v3';

async function getBinancePairs() {
  try {
    console.log('Binance API URL:', `${binanceAPIBaseUrl}/exchangeInfo`);
    const response = await axios.get(`${binanceAPIBaseUrl}/exchangeInfo`);

    if (response.status === 200) {
      const pairs = response.data.symbols.map(pair => {
        return {
          pair: pair.symbol,
          baseAsset: pair.baseAsset,
          quoteAsset: pair.quoteAsset,
          decimalPlaces: pair.baseAssetPrecision,
        };
      });

      console.log('Binance Trading Pairs:');
      pairs.forEach(pair => {
        console.log(`Pair: ${pair.pair}, Base Asset: ${pair.baseAsset}, Quote Asset: ${pair.quoteAsset}, Decimal Places: ${pair.decimalPlaces}`);
      });
    } else {
      console.error('Failed to fetch Binance pairs. Status:', response.status);
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

getBinancePairs();
