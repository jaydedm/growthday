// swiftlint:disable all
import Amplify
import Foundation

public struct PurchaseTeamResponse: Embeddable {
  var success: Bool
  var message: String
  var requiresAction: Bool
  var teamId: String?
  var subscriptionId: String?
  var subscriptionItemId: String?
  var stripeIntentId: String?
  var stripeIntentClientSecret: String?
  var stripeIntentType: String?
}