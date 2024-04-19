import { config } from "dotenv";
config({ path: [".env", ".env.local"] });

export const {
  AWS_PROFILE = "elrond-dev/gd-elrond",
  AWS_REGION = "us-east-1",
  NIMBUS_ENV = "dev",
  NIMBUS_APPSYNC_API_ID,
  NIMBUS_APPSYNC_ENDPOINT,
} = process.env;
