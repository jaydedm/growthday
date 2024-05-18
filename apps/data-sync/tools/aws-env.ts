import { config } from "dotenv";
config({ path: [".env", ".env.local"] });

export const {
  AWS_PROFILE = "elrond-dev/gd-elrond",
  AWS_REGION = "us-east-1",
  NIMBUS_APPSYNC_API_ID = "blkdgvjltzamrkvm5gqswb3kyy",
  NIMBUS_APPSYNC_ENDPOINT = "https://dvalsedzljhklfzyjvu4kx6d5i.appsync-api.us-east-1.amazonaws.com/graphql",
} = process.env;
