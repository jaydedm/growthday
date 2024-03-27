import Foundation
import Rudder

struct Analytics {
    static func configure() {
        // TODO: These values should be fetched via Statsig dynamic config
        let dataPlaneUrl = ProcessInfo.processInfo.environment["ANALYTICS_DATA_PLANE"] ?? ""
        let writeKey = ProcessInfo.processInfo.environment["ANALYTICS_WRITE_KEY"] ?? ""
        
        // TODO: Send Errors to Datadog if the RudderSDK fails to initialize
        
        let config: RSConfig = RSConfig(writeKey: writeKey).dataPlaneURL(dataPlaneUrl)
        RSClient.sharedInstance().configure(with: config)
    }
    
    static func track(event: Trackable) {
        let tale = Tale(name: event.eventName, properties: event.properties)
        Tattle.instance.tell(tale)
        RSClient.sharedInstance().track(event.eventName, properties: event.properties)
    }
    
    static func screen(_ screenName: String) {
        let tale = Tale(name: "Loaded Screen: \(screenName)")
        Tattle.instance.tell(tale)
        let tales = Tattle.instance.getTales()
        RSClient.sharedInstance().screen(screenName)
    }
    
    static func identify(userId: String) {
        RSClient.sharedInstance().identify(userId)
    }
    
    static func reset() {
        RSClient.sharedInstance().reset()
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
