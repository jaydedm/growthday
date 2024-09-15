// swiftlint:disable all
import Amplify
import Foundation

public enum DashboardCardItemType: String, EnumPersistable {
  case entity = "ENTITY"
  case checklist = "CHECKLIST"
  case journal = "JOURNAL"
  case lifescore = "LIFESCORE"
}