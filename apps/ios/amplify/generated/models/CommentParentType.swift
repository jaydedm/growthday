// swiftlint:disable all
import Amplify
import Foundation

public enum CommentParentType: String, EnumPersistable {
  case entity = "ENTITY"
  case journal = "JOURNAL"
  case checklist = "CHECKLIST"
  case comment = "COMMENT"
  case communityChat = "COMMUNITY_CHAT"
}