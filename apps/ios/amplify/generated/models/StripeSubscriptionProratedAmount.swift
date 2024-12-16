// swiftlint:disable all
import Amplify
import Foundation

public struct StripeSubscriptionProratedAmount: Embeddable {
  var totalInCents: Int?
  var subTotalInCents: Int?
  var taxInCents: Int?
  var currency: String?
}