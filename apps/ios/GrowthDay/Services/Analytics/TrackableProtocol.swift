import Foundation

protocol Trackable {
    var eventName: String { get }
    var properties: [String: Any] { get }
    func buildRudderProperties() -> [String: Any]
}










