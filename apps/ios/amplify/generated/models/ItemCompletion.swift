// swiftlint:disable all
import Amplify
import Foundation

public struct ItemCompletion: Embeddable {
  var itemId: String?
  var completed: Bool?
  var deleted: Bool?
  var order: Int?
}