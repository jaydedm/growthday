// swiftlint:disable all
import Amplify
import Foundation

public struct searchResults: Embeddable {
  var took: Int?
  var total: Int?
  var hits: [searchHitEntity?]?
  var suggest: String?
}