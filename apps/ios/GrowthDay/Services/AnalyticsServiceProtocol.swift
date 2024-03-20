import Foundation
import Rudder

protocol AnalyticsServiceProtocol {
    func track(_ eventName: String, properties: [String : Any])
    func screen(_ screenName: String)
    func identify(_ userId: String?)
    func reset(_ clearAnonymousId: Bool)
}

extension RSClient: AnalyticsServiceProtocol {}
