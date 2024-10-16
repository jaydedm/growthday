// swiftlint:disable all
import Amplify
import Foundation

public enum StripeSubscriptionStatus: String, EnumPersistable {
  case active
  case canceled
  case incomplete
  case incompleteExpired = "incomplete_expired"
  case pastDue = "past_due"
  case paused
  case trialing
  case unpaid
}