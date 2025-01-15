import SwiftUI

struct GrowthCoinEarnedEvent: Trackable {
    let eventName: String
    var source: String
    var sourceEvent: String
    var count: Int
    var balance: Int
    
    var properties: [String: Any] {
        return buildRudderProperties()
    }
    
    func buildRudderProperties() -> [String: Any] {
        var eventProperties = [String: Any]()
        eventProperties["source"] = source
        eventProperties["source_event"] = sourceEvent
        eventProperties["count"] = count
        eventProperties["balance"] = balance
        return eventProperties
    }
}
