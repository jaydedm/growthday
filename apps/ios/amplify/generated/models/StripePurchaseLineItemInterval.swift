// swiftlint:disable all
import Amplify
import Foundation

public enum StripePurchaseLineItemInterval: String, EnumPersistable {
  case day
  case month
  case week
  case year
  case oneTime = "one_time"
}