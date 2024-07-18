// swiftlint:disable all
import Amplify
import Foundation

public enum DayOfWeek: String, EnumPersistable {
  case `none` = "NONE"
  case sunday = "SUNDAY"
  case monday = "MONDAY"
  case tuesday = "TUESDAY"
  case wednesday = "WEDNESDAY"
  case thursday = "THURSDAY"
  case friday = "FRIDAY"
  case saturday = "SATURDAY"
}