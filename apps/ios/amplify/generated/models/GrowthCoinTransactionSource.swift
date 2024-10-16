// swiftlint:disable all
import Amplify
import Foundation

public enum GrowthCoinTransactionSource: String, EnumPersistable {
  case lifescore = "LIFESCORE"
  case journal = "JOURNAL"
  case feedback = "FEEDBACK"
  case challenge = "CHALLENGE"
  case dashboard = "DASHBOARD"
}