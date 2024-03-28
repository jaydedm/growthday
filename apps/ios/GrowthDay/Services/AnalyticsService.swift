import Foundation
import Rudder
import Statsig

struct Analytics {
    static func configure() {
        let config = Statsig.getConfig("elrond")
        let dataPlaneUrl = config.getValue(forKey: "rudderstackDataPlaneUrl", defaultValue: "")
        let writeKey = config.getValue(forKey: "rudderstackiOSWriteKey", defaultValue: "")
        
        // TODO: Send Errors to Datadog if the RudderSDK fails to initialize
        
        let builder: RSConfigBuilder = RSConfigBuilder()
            .withDataPlaneUrl(dataPlaneUrl)
        
        RSClient.getInstance(writeKey, config: builder.build())

    }
    
    static func track(event: Trackable) {
        print("Track Event: \(event) \n \n")
        RSClient.sharedInstance()?.track(event.eventName, properties: event.properties)
    }
    
    static func screen(_ screenName: String) {
        print("Screen Event: \(screenName) \n \n")
        RSClient.sharedInstance()?.screen(screenName)
    }
    
    static func identify(userId: String) {
        RSClient.sharedInstance()?.identify(userId)
    }
    
    static func reset() {
        RSClient.sharedInstance()?.reset()
    }
}

enum InteractionType: String {
    case longPress = "Long Press"
    case swipe = "Swipe"
    case autoScroll = "Auto Scroll"
}

enum ElementType: String {
    case button = "BUTTON"
    case text = "TEXT"
    case slider = "SLIDER"
    case carousel = "CAROUSEL"
    case card = "CARD"
    case modal = "MODAL"
    case searchBar = "SEARCH BAR"
    case checkbox = "CHECKBOX"
    case radioButtons = "RADIO BUTTOONS"
    case chips = "CHIPS"
    case tabs = "TABS"
    case toggle = "SWITCH" // 'switch' is used in Android, but is protected here - using toggle instead
}
