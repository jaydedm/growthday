import Foundation

class MockRudderStackClient: AnalyticsServiceProtocol {
    var trackedEvent: TrackedEvent? = nil
    var shownScreen: String? = nil
    var identifiedUser: String? = nil
    var clearAnonId: Bool = true
    
    func track(_ eventName: String, properties: [String : Any]) {
        trackedEvent = TrackedEvent(name: eventName, properties: properties)
    }
    
    func screen(_ screenName: String) {
        shownScreen = screenName
    }
    
    func identify(_ userId: String?) {
        identifiedUser = userId
    }
    
    func reset(_ clearAnonymousId: Bool) {
        clearAnonId = clearAnonymousId
    }
}

struct TrackedEvent {
    var name: String
    var properties: [String: Any]
}


