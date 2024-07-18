// swiftlint:disable all
import Amplify
import Foundation

public struct UserProfileImage: Embeddable {
  var height: Int?
  var width: Int?
  var s3Key: String
}