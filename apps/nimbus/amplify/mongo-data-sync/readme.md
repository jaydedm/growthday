# mongo-data-sync

This project handles data migration from MongoDB to 3.0.

## High-level Overview

The step functions will migrate and sync the current mongo DB to 3.0/Nimbus.

1. Intent ideally we will be able to sync the content without dumping the entire 3.0 DB to run a manual migration again the

Step 1: Create a count batch to limit how many users we attempt to migrate.  
Step 2: Extract the User DB to CSV
Step 3: Using StepFunction Map create many parallel workers to process each item from the CSV
For Each User
Create a Cognito User ID for the Mongo User.
|
Parallel Tasks - parallel tasks will get the full UserDocument along with a new cognitoUserId field

1. third_party user sync - First Promoter Migration/Revenue Cat/Braze
2. Daily Life Score ()
3. Whole Life Socre
4. Journals
5. Notes
6. Growth Coin Transactions

## Project Structure

```
mongo-data-sync/
├── functions/
│   ├── daily-life-score/
│   │   └── handler.ts
│   ├── growth-coin-transactions/
│   │   └── handler.ts
│   ├── journal/
│   │   └── handler.ts
│   ├── monthly-life-score/
│   │   └── handler.ts
│   ├── note/
│   │   └── handler.ts
│   ├── common-handler.test.ts
│   └── common-handler.ts
├── models/
│   └── mongo/
│       ├── growth-coin-transactions.test.ts
│       ├── growth-coin-transactions.ts
│       ├── journal.test.ts
│       ├── journal.ts
│       ├── life-score.test.ts
│       ├── life-score.ts
│       ├── note.test.ts
│       └── note.ts
└── utils/
    ├── appsync-util.ts
    ├── encryption-util.test.ts
    ├── encryption-util.ts
    ├── mongo-util.ts
    └── resource.ts
```

## Project Overview

It's divided into three main sections: functions, models, and utils.

### Functions

The `functions` folder contains handlers for different models:

- `daily-life-score`: Manages daily life score migration
- `growth-coin-transactions`: Handles growth coin transaction migration
- `journal`: Manages journal migration
- `monthly-life-score`: Manages monthly life migration
- `note`: Handles user note migration

The `common-handler.ts` file contains shared functionality used across different handlers.

### Models

The `models/mongo` folder contains the mongo data models and their corresponding test files for transform method:

- `growth-coin-transactions`: Model for growth coin transactions
- `journal`: Model for journal entries
- `life-score`: Model for life scores
- `note`: Model for notes

Each model has its own test file to test the transform method (that converts the mongo 2.0 model to 3.0 dynamo schema)

### Utils

The `utils` folder contains utility functions:

- `appsync-util.ts`: Contains utilities for working with AWS AppSync query generation
- `encryption-util.ts`: Handles encryption for journals in 2.0
- `mongo-util.ts`: Contains MongoDB utility functions
- `resource.ts`: Contains CDK code for creating various aws resources

## How It Works

The data migration follows these steps:

1. First, the auth user migration lambda triggers the SNS topic. This topic is defined in the resource.ts file.
2. Then, the SNS topic sends the events to all the connected SQS (Simple Queue Service) queues. These queues are also defined in the resource.ts file.
3. Each SQS queue is subscribed to by a lambda handler. These handlers are located in the functions folder, with each handler corresponding to a specific model (e.g., daily-life-score, growth-coin-transactions, etc.).
4. When triggered, each handler performs the following actions:

- Calls the MongoDB to retrieve the relevant records
- Transforms the MongoDB records to the 3.0 model format
- Stores the transformed data back to DynamoDB using AppSync

This process ensures that data is properly migrated and transformed from the MongoDB structure to the new DynamoDB structure, maintaining consistency across the application.
