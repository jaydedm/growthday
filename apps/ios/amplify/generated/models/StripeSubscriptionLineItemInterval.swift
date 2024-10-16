// swiftlint:disable all
import Amplify
import Foundation

public enum StripeSubscriptionLineItemInterval: String, EnumPersistable {
  case day
  case month
  case week
  case year
}