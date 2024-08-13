// swiftlint:disable all
import Amplify
import Foundation

public struct Address: Embeddable {
  var line1: String?
  var line2: String?
  var city: String?
  var state: String?
  var zip: String?
  var country: String?
}