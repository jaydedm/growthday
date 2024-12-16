// swiftlint:disable all
import Amplify
import Foundation

public struct StripeSubscription: Embeddable {
  var id: String
  var status: StripeSubscriptionStatus?
  var periodStart: Temporal.DateTime?
  var periodEnd: Temporal.DateTime?
  var trialStart: Temporal.DateTime?
  var trialEnd: Temporal.DateTime?
  var canceledAt: Temporal.DateTime?
  var endedAt: Temporal.DateTime?
  var createdAt: Temporal.DateTime?
  var startDate: Temporal.DateTime?
  var item: StripePurchaseLineItem
  var product: ProductCustomType
  var type: StripeSubscriptionType?
}