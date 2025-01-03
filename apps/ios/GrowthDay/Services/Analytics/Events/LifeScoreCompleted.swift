import SwiftUI

struct LifeScoreCompleted: Trackable {
    let eventName = "lifescore_completed"
    let scoreType: ScoreType
    let averageScorePercentage: Int
    let scoreMap: [String: Int]

    var properties: [String: Any] {
        return buildRudderProperties()
    }
    
    func buildRudderProperties() -> [String: Any] {
        var eventProperties = [String: Any]()
        eventProperties["score_type"] = scoreType.rawValue
        eventProperties["average_score_percentage"] = averageScorePercentage
        eventProperties["score_map"] = scoreMap
        
        return eventProperties
    }
    
    enum ScoreType: String {
        case daily = "DAILY"
        case monthly = "MONTHLY"
    }
}
