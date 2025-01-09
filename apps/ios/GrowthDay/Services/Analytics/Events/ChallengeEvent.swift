import SwiftUI

struct ChallengeEvent: Trackable {
    let eventName: String
    var challengeId: String
    var challengeTaskId: Int?
    var challengeDayId: Int?
    var coinsEarned: Int?
    var properties: [String: Any] {
        return buildRudderProperties()
    }
    
    func buildRudderProperties() -> [String: Any] {
        var eventProperties = [String: Any]()
        eventProperties["challenge_id"] = challengeId
        challengeTaskId.map { eventProperties["challenge_task_id"] = $0 }
        challengeDayId.map { eventProperties["challenge_day_id"] = $0 }
        coinsEarned.map { eventProperties["coins_earned"] = $0 }
        
        return eventProperties
    }
}
