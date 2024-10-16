// swiftlint:disable all
import Amplify
import Foundation

public struct CommunityFeedResponse: Embeddable {
  var interactionId: String?
  var nextToken: String?
  var items: [CommunityItem?]?
}