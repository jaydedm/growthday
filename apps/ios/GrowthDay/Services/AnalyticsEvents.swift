import Foundation

protocol Trackable {
    var eventName: String { get }
    var properties: [String: Any] { get }
    func buildRudderProperties() -> [String: Any]
}

struct Click: Trackable {
    let eventName = "Click"
    var id: String
    var type: ElementType
    var index: Int? = 0
    var parentId: String? = nil
    var parentName: String? = nil
    var interactionSessionId: String?
    var name: String
    var value: String? = nil
    var context: Any? = nil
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
        value.map { eventProperties["value"] = $0 }
        context.map { eventProperties["context"] = $0 }
        return eventProperties
    }
}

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

struct ElementVisible: Trackable {
    let eventName = "Element Visible"
    var id: String
    var type: ElementType
    var index: Int? = 0
    var parentId: String? = nil
    var parentName: String? = nil
    var name: String
    var interactionSessionId: String?
    var properties: [String: Any] {
        return buildRudderProperties()
    }
    
    func buildRudderProperties() -> [String : Any] {
        var eventProperties = [String: Any]()
        eventProperties["element_id"] = id
        eventProperties["type"] = type.rawValue
        eventProperties["index"] = index
        eventProperties["name"] = name
        interactionSessionId.map { eventProperties["interactionSessionId"] = $0 }
        parentId.map { eventProperties["parent_id"] = $0 }
        parentName.map { eventProperties["parent_name"] = $0 }
        return eventProperties
    }
}
