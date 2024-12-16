// swiftlint:disable all
import Amplify
import Foundation

public enum TeamSubscriptionState: String, EnumPersistable {
  case canceled = "CANCELED"
  case active = "ACTIVE"
}