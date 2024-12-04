# Stripe to Braze Migration Script

This script migrates subscription and invoice data from Stripe to Braze, handling customer entitlements, membership statuses, and purchase events.

## Overview

The script processes two main types of data:

1. Stripe Subscriptions
2. One time Invoices

For each record, it:

- Maps customer data between systems
- Calculates membership status
- Generates appropriate Braze events
- Tracks successful and failed migrations

## Prerequisites

### Required Node.js packages

```bash
npm install stripe axios csv-parse csv-writer p-limit
```

### Required Environment Variables

```
STRIPE_SECRET_KEY=your_stripe_secret_key
BRAZE_API_ENDPOINT=your_braze_api_endpoint
BRAZE_API_KEY=your_braze_api_key
RC_V2_KEY=your_revenuecat_v2_key
```

### Required Input Files

1`user_data.csv`:

- Contains user profile information
- Required columns: `uuid`, `email`, `fullName`, `phone`, `zipCode`, `region`, `iso2`
- `select uuid, email, fullName, phone, zipCode, region, iso2 from User where stripeCustomerId is not null`

## Output Files

The script generates three CSV files:

1. `successful_migrations.csv`: Records of successful migrations
2. `failed_migrations.csv`: Records of failed migrations with error details
3. `processed_items.csv`: Tracks all processed items to prevent duplication

## Execution Flow

1. **Initialization**

- Loads required input files
- Initializes caches and tracking systems

2. **Subscription Migration**

- Fetches active Stripe subscriptions in batches
- Processes each subscription:
  - Maps to Braze events
  - Calculates membership status
  - Sends data to Braze

3. **Invoice Migration**

- Fetches paid manual invoices from Stripe
- Processes each invoice:
  - Creates purchase events
  - Updates user attributes
  - Sends data to Braze

4. **Error Handling & Retry Logic**

- Implements rate limiting
- Records failed migrations
- Maintains processing state for resume capability

## Running the Script

```bash
# Ensure environment variables are set
export STRIPE_SECRET_KEY=your_stripe_secret_key
export BRAZE_API_ENDPOINT=your_braze_api_endpoint
export BRAZE_API_KEY=your_braze_api_key
export RC_V2_KEY=your_revenuecat_v2_key

# Run the script
node migration-script.js
```

## Monitoring & Validation

- Check console output for batch processing status
- Review generated CSV files for:
  - Successful migrations
  - Failed migrations and error patterns
  - Processing completeness

## Error Recovery

The script maintains state in `processed_items.csv`, allowing for safe reruns:

- Already processed items will be skipped
- Failed items can be retried
- Script can be stopped and resumed

# NOTE

- We Might see some entitlements not found error in beginning since those invoices are new after 12 Nov so they don't exist in RC.
- It will be fixed once we will do the differential run
