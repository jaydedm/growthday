// swiftlint:disable all
import Amplify
import Foundation

public struct ChallengeTaskProgress: Embeddable {
  var id: String
  var completeTime: Temporal.DateTime?
  var entityId: String
}