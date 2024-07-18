// swiftlint:disable all
import Amplify
import Foundation

public enum ItemFrequency: String, EnumPersistable {
  case `none` = "NONE"
  case daily = "DAILY"
  case weekly = "WEEKLY"
}