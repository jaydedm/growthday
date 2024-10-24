// swiftlint:disable all
import Amplify
import Foundation

public struct CommunityItemEntityInfo: Embeddable {
  var entityId: String?
  var entityType: String?
  var images: [EntityImage?]?
  var rootEntityId: String?
  var description: String?
  var liveState: EntityLiveState?
  var startTime: Temporal.DateTime?
  var duration: Double?
  var title: String?
}