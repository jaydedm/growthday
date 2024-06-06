// swiftlint:disable all
import Amplify
import Foundation

public struct EntityImage: Embeddable {
  var height: Int?
  var width: Int?
  var imageType: EntityImageType
  var url: String
}