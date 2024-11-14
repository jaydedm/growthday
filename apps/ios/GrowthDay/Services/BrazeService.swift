import BrazeKit
import Foundation

@Observable
class BrazeService {
    static var shared: Braze? = nil

    static func configure() {
        let apiKey = StatsigService.store(for: .brazeApiKey)
        let endpoint = StatsigService.store(for: .brazeSdkEndpoint)

        let configuration = Braze.Configuration(
            apiKey: apiKey,
            endpoint: endpoint
        )

        configuration.logger.level = .info

        let braze = Braze(configuration: configuration)
        shared = braze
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
        // TODO: Remove this for real code.
        try? await Task.sleep(seconds: 2)
    }
    
}

enum BrazeCardType: String {
    case recommended
    case streaks = "leaderboard-reward"
}
