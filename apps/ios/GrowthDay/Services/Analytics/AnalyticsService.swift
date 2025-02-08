import Foundation
import Rudder
import Statsig
import OSLog
import AppTrackingTransparency

struct Analytics {
    static func configure() {
        logger.info("Analytics Configuration Begin")
        let dataPlaneUrl = StatsigService.store(for: .rudderstackUrl, defaultValue: "")
        let writeKey = StatsigService.store(for: .rudderstackKey, defaultValue: "")

        let builder: RSConfigBuilder = RSConfigBuilder()
            .withDataPlaneUrl(dataPlaneUrl)

        RSClient.getInstance(writeKey, config: builder.build())

        ATTrackingManager.requestTrackingAuthorization { status in
            DispatchQueue.main.async {
                switch status {
                case .notDetermined:
                    RSClient.sharedInstance()?.context.putAppTrackingConsent(RSATTNotDetermined)
                case .restricted:
                    RSClient.sharedInstance()?.context.putAppTrackingConsent(RSATTRestricted)
                case .denied:
                    RSClient.sharedInstance()?.context.putAppTrackingConsent(RSATTDenied)
                case .authorized:
                    RSClient.sharedInstance()?.context.putAppTrackingConsent(RSATTAuthorize)
                @unknown default:
                    logger.error("ATT Status: Unknown")
                }
            }
        }
        logger.info("Analytics Configuration Finish")
    }

    static let logger = Logger(subsystem: "Analytics", category: "Observability")

    static func track(event: Trackable, throttlePolicy: ThrottlePolicy = .none, throttleKey: String = "") {
        guard !isEventThrottled(throttlePolicy, key: throttleKey) else { return }
        
        logger.info("Track Event: \(event.eventName) - \(event.properties)")
        RSClient.sharedInstance()?.track(event.eventName, properties: event.properties)
        throttleEvent(throttlePolicy, key: throttleKey)
    }

    static func screen(_ screenName: String) {
        logger.info("Screen Event: \(screenName) \n \n")
        RSClient.sharedInstance()?.screen(screenName)
    }

    static func identify(userId: String) {
        RSClient.sharedInstance()?.identify(userId)
    }

    static func reset() {
      // Clear the anonymousId in addition to other user properties stored locally
      RSClient.sharedInstance()?.reset(true)
    }
    
    private static func isEventThrottled(_ policy: ThrottlePolicy, key: String) -> Bool {
        switch policy {
        case .none:
            return false
        case .today:
            let eventKey = "throttle_\(key)"
            
            if let lastTrackedDate = UserDefaults.standard.object(forKey: eventKey) as? Date {
                return Calendar.current.isDateInToday(lastTrackedDate)
            } else {
                return false
            }
        }
    }

    private static func throttleEvent(_ policy: ThrottlePolicy, key: String) {
        if policy == .none { return }
        
        let eventKey = "throttle_\(key)"
        UserDefaults.standard.set(Date(), forKey: eventKey)
    }
}

enum InteractionType: String {
    case longPress = "Long Press"
    case swipe = "Swipe"
    case autoScroll = "Auto Scroll"
}

enum ThrottlePolicy {
    case none
    case today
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
    case radioButtons = "RADIO BUTTONS"
    case chips = "CHIPS"
    case tabs = "TABS"
    case toggle = "SWITCH" // 'switch' is used in Android, but is protected here - using toggle instead
    case brickedOverlay = "BRICKED_OVERLAY"
}
