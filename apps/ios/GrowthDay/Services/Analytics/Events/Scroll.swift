import SwiftUI

struct Scroll: Trackable {
    let eventName = "Scroll"
    var id: String
    var parentId: String? = nil
    var parentName: String? = nil
    var type: InteractionType
    var properties: [String: Any] {
        return buildRudderProperties()
    }
    
    func buildRudderProperties() -> [String : Any] {
        var eventProperties = [String: Any]()
        eventProperties["element_id"] = id
        eventProperties["type"] = type.rawValue
        parentId.map { eventProperties["parent_id"] = $0 }
        parentName.map { eventProperties["parent_name"] = $0 }
        return eventProperties
    }
}
