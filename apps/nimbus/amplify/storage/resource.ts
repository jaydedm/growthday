import { defineStorage } from "@aws-amplify/backend";
import { getCdkContext } from "../utils/get-cdk-context";

export const storage = defineStorage({
  name: `${getCdkContext().name}-opensearch-backup-bucket`,
  access: (allow) => ({
    "public/*": [allow.guest.to(["list", "write", "get"])],
  }),
});
