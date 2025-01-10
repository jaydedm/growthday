# BODi User Migration tool

This script generates sync events for active BODi users exported from Mongo.

### Data Flow

1. Reads user data from CSV file
2. Create a `SYNC_PURCHASE` event for every BODi user
3. Send the event to RudderStack

The events are then processed by `bodiEventHandler` lambda.

## Prerequisites

### Required API Keys

- `BODI_WEBHOOK_KEY`: RudderStack Webhook API key

## Input Files

### 1. bodi_users.csv

Required CSV file with the following columns:

To export it from Mongo

```sql
select uuid,
       email,
       level,
       fullName,
       partnerSku,
       partnerSubscriptionId,
       partnerSubscriptionRenewed,
       partnerSubscriptionStart,
       subscriptionExpiry
from User
where partnerId = 'bodi'
  and level != 'NONE';
```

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
