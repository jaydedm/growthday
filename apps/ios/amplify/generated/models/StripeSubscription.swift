// swiftlint:disable all
import Amplify
import Foundation

public struct StripeSubscription: Embeddable {
  var id: String
  var status: StripeSubscriptionStatus?
  var periodStart: String?
  var periodEnd: String?
  var trialStart: String?
  var trialEnd: String?
  var canceledAt: String?
  var endedAt: String?
  var createdAt: String?
  var startDate: String?
  var lineItems: [StripeSubscriptionLineItem?]
}