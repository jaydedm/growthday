// swiftlint:disable all
import Amplify
import Foundation

public struct SearchHitEntity_source: Embeddable {
  var createdAt: Temporal.DateTime?
  var images: [EntityImage?]?
  var slugId: String?
  var visibility: String?
  var entityType: String?
  var rootSlugId: String?
  var description: String?
  var liveState: EntityLiveState?
  var startTime: Temporal.DateTime?
  var duration: Double?
  var title: String?
  var parentId: String?
  var order: Int?
  var updatedAt: Temporal.DateTime?
  var publishAt: Temporal.Date?
  var validUntil: Temporal.DateTime?
  var redirectId: String?
  var tags: [String?]?
}