# Apple Transaction migration Script

This script processes customer transactions using the Apple App Store Server API and Revenue Cat API. It reads customer data from a CSV file, retrieves transaction history, and updates subscriber attributes.

## Installation

1. Clone this repository or download the script file.
2. Navigate to the project directory in your terminal.
3. Install the required dependencies:

```bash
npm install @apple/app-store-server-library csv-writer csv-parser axios dotenv
```

## Configuration

1. Create a `.env` file in the root directory of the project.
2. Add the following environment variables to the `.env` file:

```
ISSUER_ID=issuer_id
KEY_ID=key_id
BUNDLE_ID=bundle_id
KEY_FILE_PATH=path_to_p8_file
REVENUE_CAT_API_KEY=revenue_cat_api_key
```

Replace the values with actual credentials and configuration.

## Usage

1. Prepare a CSV file named `transactions.csv` with the following columns:

- userId
- email
- name
- phone
- transactionId

2. Run the script:

```bash
node index.js
```

## Script Overview

The script performs the following operations:

1. Reads customer data from `transactions.csv`.
2. For each customer:

- Retrieves transaction history from the Apple App Store Server API.
- Sends the transaction data to Revenue Cat API.
- Updates subscriber attributes in Revenue Cat.

3. Writes the processed data to `apple_transactions_output.csv`.
