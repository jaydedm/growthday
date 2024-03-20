import Foundation
import Rudder

@Observable class AnalyticsService {
    
    private let tag = "AnalyticsService"
    private let noSharedInstanceError = "ERROR: Rudderstack Client has not been initialized"
    private var rudderClient: AnalyticsServiceProtocol?
    
    init(rudderClient: AnalyticsServiceProtocol? = RSClient.sharedInstance()) {
        self.rudderClient = rudderClient
    }
    
    func track(event: Trackable) {
        guard let analytics = rudderClient else {
            print(noSharedInstanceError)
            return
        }
        analytics.track(event.eventName, properties: event.properties)
    }
    
    func screen(screenName: String) {
        guard let analytics = rudderClient else {
            print(noSharedInstanceError)
            return
        }
        analytics.screen(screenName)
    }
    
    func identify(userId: String) {
        guard let analytics = rudderClient else {
            print(noSharedInstanceError)
            return
        }
        analytics.identify(userId)
    }
    
    func reset(clearAnonymousId: Bool = false) {
        guard let analytics = rudderClient else {
            print(noSharedInstanceError)
            return
        }
        analytics.reset(clearAnonymousId)
    }
}

enum InteractionType: String {
    case longPress = "Long Press"
    case swipe = "Swipe"
    case autoScroll = "Auto Scroll"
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
    case radioButtons = "RADIO BUTTOONS"
    case chips = "CHIPS"
    case tabs = "TABS"
    case toggle = "SWITCH" // 'switch' is used in Android, but is protected here - using toggle instead
}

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

struct ElementVisible: Trackable {
    let eventName = "Element Visible"
    var id: String
    var type: ElementType
    var index: Int? = 0
    var parentId: String? = nil
    var parentName: String? = nil
    var name: String
    var properties: [String: Any] {
        return buildRudderProperties()
    }
    
    func buildRudderProperties() -> [String : Any] {
        var eventProperties = [String: Any]()
        eventProperties["element_id"] = id
        eventProperties["type"] = type.rawValue
        eventProperties["index"] = index
        eventProperties["name"] = name
        parentId.map { eventProperties["parent_id"] = $0 }
        parentName.map { eventProperties["parent_name"] = $0 }
        return eventProperties
    }
}
