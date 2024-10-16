// swiftlint:disable all
import Amplify
import Foundation

public struct CommunityItemEntityInfo: Embeddable {
  var slugId: String?
  var entityType: String?
  var images: [EntityImage?]?
  var rootSlugId: String?
  var description: String?
  var liveState: EntityLiveState?
  var startTime: Temporal.DateTime?
  var duration: Double?
  var title: String?
}