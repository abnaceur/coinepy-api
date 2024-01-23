const axios = require('axios');
const fs = require('fs');

// Specify the URL where you want to post the data
// const apiUrl = 'http://localhost:2323/api/v1/coinepy/add';
const apiUrl = 'https://gateway.coinypie.com/api/v1/coinepy/add';


// Read data from the JSON file
const jsonData = fs.readFileSync('./tokenList/tokenList15000--1000.json', 'utf-8');

try { 
  // Parse JSON data from the file
  const dataArray = JSON.parse(jsonData);

  // Define a function to post data for each object
  const postData = async (data) => {
    try {
      const response = await axios.post(apiUrl, data);
      console.log('Data posted successfully:', response.data.id);
    } catch (error) {
      console.error('Error posting data:', error.message);
    }
  };

  const postAllData = async () => {
    for (const dataObject of dataArray) {
      await postData(dataObject);
    }
    console.log('All data posted successfully!');
  };

  // Call the async function
  postAllData();
} catch (error) {
  console.error('Error parsing JSON:', error.message);
}
