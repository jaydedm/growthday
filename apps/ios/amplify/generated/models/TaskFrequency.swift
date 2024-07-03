// swiftlint:disable all
import Amplify
import Foundation

public enum TaskFrequency: String, EnumPersistable {
  case single = "SINGLE"
  case daily = "DAILY"
  case weekly = "WEEKLY"
}