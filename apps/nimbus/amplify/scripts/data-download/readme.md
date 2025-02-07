# Data download from 2.0 Script Execution Guide

## Prerequisites
Before running the scripts, ensure you have Node.js installed on your system.

## Setup
1. Install dependencies:
   ```sh
   npm install
   ```

2. Configure MongoDB connection:
  - Set the MongoDB connection string in the `mongoUrl` variable inside the script.

3. Set the email list:
  - Populate the `emails` array with the desired email addresses.

## Running the Scripts
### Running `plan.js`
Execute the following command:
```sh
node plan.js
```

### Running `journal.js`
In addition to setting up `mongoUrl` and `emails`, you must also define the `ENCRYPTION_KEY` variable.


