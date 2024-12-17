# Revenue Cat to Braze Migration Tool

This script facilitates the migration of subscription data from _RevenueCat_ to _Braze_, specifically handling Apple App
Store transactions. It processes historical subscription events and sends them to _Braze_ while maintaining proper event
ordering and user attributes.

### Data Flow

1. Reads user data from CSV file
2. Fetches transaction history from Apple App Store
3. Processes transactions and maps them to Braze events
4. Updates user attributes in Braze
5. Tracks processed transactions to prevent duplicates

## Prerequisites

### Required API Keys

- `REVENUE_CAT_API_KEY`: Revenue Cat API key
- `RC_V2_KEY`: Revenue Cat V2 API key
- `BRAZE_API_KEY`: Braze API key
- `APP_ID`: application ID (default: 'app5022f22f04')

### Apple App Store Configuration

- `issuerId`: Apple issuer ID
- `keyId`: Apple key ID
- `bundleId`: app's bundle ID (default: 'com.growthday.app')
- `filePath`: Path to your Apple P8 key file (default: './SubscriptionKey_3F7598CRXX.p8')

## Input Files

### 1. apple_users.csv

Required CSV file with the following columns:

To export it from Mongo

```sql
select 
  uuid, 
  email, 
  fullName, 
  phoneNumber, 
  appleSubscriptionId as transactionId 
from User 
where appleSubscriptionId is not null;
```

```sql
select 
  uuid,
  email, 
  fullName, 
  phoneNumber, 
  PurchasedOffers.subscriptionId as transactionId 
from PurchasedOffers inner join GrowthDay.User on user.uuid = PurchasedOffers.uuid 
where PurchasedOffers.paymentSystem ='APPLE' 
  and subscriptionId is not null 
  and subscriptionId != '';
```

Then we need to club the data from both csv file into single one

- `uuid`: User's unique identifier
- `email`: User's email address
- `fullName`: User's full name (will be split into first_name and last_name)
- `phoneNumber`: User's phone number
- `transactionId`: Apple transaction ID

Example:

```csv
uuid,email,fullName,phoneNumber,transactionId
12345,user@example.com,John Doe,+1234567890,1000000123456789
```

## Output Files

The tool generates three CSV files:

### 1. success.csv

Records successfully processed transactions:

- UUID
- TRANSACTION_ID

### 2. failure.csv

Records failed transactions:

- UUID
- TRANSACTION_ID
- ERROR

### 3. processed_transactions.csv

Tracks all processed transactions to prevent duplicates:

- UUID
- TRANSACTION_ID
- PROCESSED_AT

## Usage

```bash
node index.js
```

## Processing Logic

### Transaction Processing

- Transactions are processed in batches (default batch size: 1)
- Each transaction is checked against the processed transactions list
- Transactions after November 12, 2024, are skipped
- Events are mapped to appropriate Braze event types
- User attributes are updated in Braze

## Error Handling

- Failed transactions are logged to failure.csv
- Processing continues even if individual transactions fail
- Each processing step includes error logging

## Performance Considerations

- Uses caching for entitlements and subscription data
- Processes transactions in small batches to prevent API rate limiting
- Maintains processed transaction history to prevent duplicates
