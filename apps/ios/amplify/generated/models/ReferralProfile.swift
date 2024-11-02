// swiftlint:disable all
import Amplify
import Foundation

public struct ReferralProfile: Embeddable {
  var referralCode: String
  var paypalEmail: String?
}