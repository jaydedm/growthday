import SwiftUI

struct ElementVisible: Trackable {
    let eventName = "Element Visible"
    var id: String
    var type: ElementType
    var index: Int? = 0
    var parentId: String?
    var parentName: String?
    var name: String
    var interactionSessionId: String?
    var context: [String: Any]?
    
    var properties: [String: Any] {
        return buildRudderProperties()
    }

    func buildRudderProperties() -> [String: Any] {
        var eventProperties = [String: Any]()
        eventProperties["element_id"] = id
        eventProperties["type"] = type.rawValue
        eventProperties["index"] = index
        eventProperties["name"] = name
        interactionSessionId.map { eventProperties["interactionSessionId"] = $0 }
        parentId.map { eventProperties["parent_id"] = $0 }
        parentName.map { eventProperties["parent_name"] = $0 }
        if let context = context {
            eventProperties["context"] = context
        }
        return eventProperties
    }
}
