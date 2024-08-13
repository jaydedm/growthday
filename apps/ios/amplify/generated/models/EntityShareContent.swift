// swiftlint:disable all
import Amplify
import Foundation

public struct EntityShareContent: Embeddable {
  var title: String?
  var description: String?
  var images: [EntityImage?]?
}