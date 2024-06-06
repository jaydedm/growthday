// swiftlint:disable all
import Amplify
import Foundation

public struct ProfileImage: Embeddable {
  var height: Int?
  var width: Int?
  var url: String
}