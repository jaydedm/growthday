// swiftlint:disable all
import Amplify
import Foundation

public struct RecommendedResult: Embeddable {
  var items: [RecommendedItem?]?
  var recommendationId: String?
}