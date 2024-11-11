// swiftlint:disable all
import Amplify
import Foundation

public struct CompleteProfileReturnType: Embeddable {
  var given_name: String?
  var family_name: String?
  var name: String?
  var phone_number: String?
}