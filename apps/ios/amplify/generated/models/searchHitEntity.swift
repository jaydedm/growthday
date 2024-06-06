// swiftlint:disable all
import Amplify
import Foundation

public struct searchHitEntity: Embeddable {
  var _index: String?
  var _id: String?
  var _score: Double?
  var _source: SearchHitEntity_source?
}