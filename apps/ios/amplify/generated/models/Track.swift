// swiftlint:disable all
import Amplify
import Foundation

public struct Track: Embeddable {
  var lang: String
  var label: String
  var src: String?
  var content: String?
  var trackType: String?
  var kind: String?
  var isDefault: Bool?
}