// swiftlint:disable all
import Amplify
import Foundation

public struct SendViewHeartbeatReturnType: Embeddable {
  var sessionId: String?
  var heartbeatCount: Int?
  var updatedAt: Temporal.DateTime?
}