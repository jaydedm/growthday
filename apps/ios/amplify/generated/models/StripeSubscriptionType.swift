// swiftlint:disable all
import Amplify
import Foundation

public enum StripeSubscriptionType: String, EnumPersistable {
  case membership = "MEMBERSHIP"
  case teams = "TEAMS"
  case giftSubscription = "GIFT_SUBSCRIPTION"
  case `none` = "NONE"
}