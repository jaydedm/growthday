// Import required libraries
import {
  AppStoreServerAPIClient,
  Environment
} from '@apple/app-store-server-library';
import { readFile } from '@apple/app-store-server-library/dist/tests/util.js';
import { createObjectCsvWriter as createCsvWriter } from 'csv-writer';
import fs from 'fs';
import csv from 'csv-parser';
import axios from 'axios';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// Get sensitive information from .env file
const issuerId = process.env.ISSUER_ID;
const keyId = process.env.KEY_ID;
const bundleId = process.env.BUNDLE_ID;
const filePath = process.env.KEY_FILE_PATH;
const revenueCatApiKey = process.env.REVENUE_CAT_API_KEY;

// Read the encoded key from file
const encodedKey = readFile(filePath);
const environment = Environment.PRODUCTION;

// Initialize AppStoreServerAPIClient
const client = new AppStoreServerAPIClient(
  encodedKey,
  keyId,
  issuerId,
  bundleId,
  environment
);

// Utility function to introduce delay
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Set up CSV writer
const csvWriter = createCsvWriter({
  path: 'apple_transactions_output.csv',
  header: [
    { id: 'uuid', title: 'UUID' },
    { id: 'transactionId', title: 'Transaction' }
  ]
});

// Function to process transactions
const processTransactions = async (usersTransactions) => {
  const records = [];

  for (const {
    userId,
    transactionId,
    email,
    name,
    phone
  } of usersTransactions) {
    try {
      // Get transaction history from Apple
      const response = await client.getTransactionHistory(transactionId, null, {
        startDate: 1609498800 // Unix timestamp for January 1, 2021
      });
      const transactionData = response.signedTransactions[0];

      // Call Revenue Cat API
      const revenueCatResponse = await axios.post(
        'https://api.revenuecat.com/v1/receipts',
        {
          app_user_id: userId,
          fetch_token: transactionData
        },
        {
          headers: {
            'X-Platform': 'ios',
            Authorization: `Bearer ${revenueCatApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Call Revenue Cat API to update subscriber attributes
      await axios.post(
        `https://api.revenuecat.com/v1/subscribers/${userId}/attributes`,
        {
          attributes: {
            $displayName: {
              value: name
            },
            $email: {
              value: email
            },
            $phoneNumber: {
              value: phone
            }
          }
        },
        {
          headers: {
            Authorization: `Bearer ${revenueCatApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Store the transaction data and Revenue Cat response
      records.push({
        uuid: userId,
        transaction: JSON.stringify(transactionData),
        revenueCatData: JSON.stringify(revenueCatResponse.data)
      });

      console.log('Transaction Data:', transactionData);
      console.log('Revenue Cat Response:', revenueCatResponse.data);
    } catch (e) {
      console.error(e);
    }

    await delay(50); // Wait for 50ms to avoid rate limiting
  }

  // Write records to CSV file
  csvWriter.writeRecords(records).then(() => {
    console.log('...Done');
  });
};

// Function to read input CSV file
const readInputCsv = () => {
  return new Promise((resolve, reject) => {
    const usersTransactions = [];
    fs.createReadStream('./transactions.csv')
      .pipe(csv())
      .on('data', (row) => {
        usersTransactions.push(row);
      })
      .on('end', () => {
        resolve(usersTransactions);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};

// Main execution
readInputCsv()
  .then((transactions) => {
    processTransactions(transactions);
  })
  .catch((error) => {
    console.error('Error reading CSV file:', error);
  });
