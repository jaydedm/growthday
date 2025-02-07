package com.growthday.enums

enum class ParameterStoreKey(val value: String) {
    WEB_SUBSCRIPTION_MANAGEMENT_URL("webSubscriptionManagementUrl"),
    BRAZE_API_KEY("brazeApiKey"),
    BRAZE_SDK_ENDPOINT("brazeSdkEndpoint"),
    DATADOG_APPLICATION_ID("datadogApplicationId"),
    DATADOG_CLIENT_TOKEN("datadogClientToken"),
    DATADOG_LOG_SAMPLE_RATE("datadogLogSampleRate"),
    RUM_SESSION_SAMPLE_RATE("rumSessionSampleRate"),
    RUDDERSTACK_URL("rudderstackUrl"),
    RUDDERSTACK_KEY("rudderstackKey"),
    REVENUECAT_API_KEY("revenueCatApiKey"),
    FIREBASE_MESSAGING_SENDER_ID("firebaseMessagingSenderId"),
    ENFORCE_ENTITLEMENTS_AT("enforceMediaEntitlementsAt"),
    MINIMUM_APP_VERSION("minimumAppVersionAndroid")
}
