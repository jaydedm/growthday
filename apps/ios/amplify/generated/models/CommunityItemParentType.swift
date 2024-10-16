// swiftlint:disable all
import Amplify
import Foundation

public enum CommunityItemParentType: String, EnumPersistable {
  case entity = "ENTITY"
  case journal = "JOURNAL"
  case checklist = "CHECKLIST"
  case comment = "COMMENT"
}