// swiftlint:disable all
import Amplify
import Foundation

public struct ChallengeDayProgress: Embeddable {
  var id: String
  var startTime: Temporal.DateTime
  var completeTime: Temporal.DateTime?
  var entityId: String
  var coinsEarned: Int?
  var children: [ChallengeTaskProgress?]?
}