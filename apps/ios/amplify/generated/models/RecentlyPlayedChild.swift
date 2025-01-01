// swiftlint:disable all
import Amplify
import Foundation

public struct RecentlyPlayedChild: Embeddable {
  var lastPlayedAt: Temporal.DateTime
  var playbackPercentage: Double
  var entityId: String?
  var completeTime: Temporal.DateTime?
}