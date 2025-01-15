# RevenueCat entitlements script

This script generates grants entitlements in RevenueCat for a provided list of users.

### Data Flow

1. Reads user data from CSV file
2. Retrieves proper entitlement given the user `level` and entitlement expiry given `subscriptionExpiry`
3. Grants the entitlement in _RevenueCat_

