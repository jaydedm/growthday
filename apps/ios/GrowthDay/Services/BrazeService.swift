import BrazeKit
import BrazeUI
import Foundation
import OSLog
import UserNotifications

@Observable
class BrazeService {
    static var shared: Braze? = nil
    static let logger = Logger(subsystem: "Braze Service", category: "Vendors")

    @MainActor
    static func configure() {
        let environment = AppEnvironment.load()
        var apiKey: String = "c7ccd743-01f8-4fc5-9046-0a9c1656d9d4"
        var endpoint: String = "sdk.iad-07.braze.com"
        
        if environment == .dev {
            apiKey = "a31ec993-2737-4970-a4f6-c0fe181f389a"
            endpoint = "sdk.iad-07.braze.com"
        } else {
            apiKey = "c7ccd743-01f8-4fc5-9046-0a9c1656d9d4"
            endpoint = "sdk.iad-07.braze.com"
        }

        let configuration = Braze.Configuration(
            apiKey: apiKey,
            endpoint: endpoint
        )
        configuration.logger.level = .info
        configuration.push.automation = true
        configuration.push.automation.requestAuthorizationAtLaunch = false

        let braze = Braze(configuration: configuration)
        shared = braze
        shared?.inAppMessagePresenter = BrazeInAppMessageUI()
    }

    static func Identify(_ user: User) {
        if let userId = user.userId {
            BrazeService.shared?.changeUser(userId: userId)
        }
    }

    static func cards(for type: BrazeCardType) -> [Braze.ContentCard]? {
        return shared?.contentCards.cards.compactMap { card in
            if let cardtype = card.extras["type"] as? String {
                if cardtype == type.rawValue {
                    return card
                }
            }

            return nil
        }
    }

    static func requestNotificationPermission() async {
        let notificationCenter = UNUserNotificationCenter.current()

        // Request notification permissions
        let authorizationOptions: UNAuthorizationOptions = [
            .alert, .sound, .badge,
        ]
        do {
            let granted = try await notificationCenter.requestAuthorization(
                options: authorizationOptions)
            if granted {
                logger.info("Notification permission granted.")

                // Retrieve device token from Braze once available
                if let braze = BrazeService.shared,
                    let token = braze.notifications.deviceToken
                {
                    braze.notifications.register(deviceToken: token)
                    logger.info("Device token registered with Braze: \(token)")
                }

            } else {
                logger.info("Notification permission denied.")
            }
        } catch {
            logger.error("Failed to request notification permissions: \(error)")
        }
    }

}

enum BrazeCardType: String {
    case recommended
    case streaks = "leaderboard-reward"
}
