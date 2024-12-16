// swiftlint:disable all
import Amplify
import Foundation

public enum ProductBillingInterval: String, EnumPersistable {
  case month = "MONTH"
  case year = "YEAR"
  case oneTime = "ONE_TIME"
}