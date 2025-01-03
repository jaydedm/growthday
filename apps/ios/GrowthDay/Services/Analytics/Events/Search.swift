import SwiftUI

struct Search: Trackable {
    let eventName = "Universal Search"
    var queryContent: String
    var resultCount: Int
    var properties: [String: Any] {
        return buildRudderProperties()
    }
    
    func buildRudderProperties() -> [String: Any] {
        var eventProperties = [String: Any]()
        eventProperties["query_content"] = queryContent
        eventProperties["result_count"] = resultCount
        return eventProperties
    }
}
