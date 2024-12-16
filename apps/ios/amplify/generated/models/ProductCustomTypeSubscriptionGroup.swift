// swiftlint:disable all
import Amplify
import Foundation

public enum ProductCustomTypeSubscriptionGroup: String, EnumPersistable {
  case membershipPlans = "MEMBERSHIP_PLANS"
  case `none` = "NONE"
}