// swiftlint:disable all
import Amplify
import Foundation

public enum CommentType: String, EnumPersistable {
  case comment = "COMMENT"
  case reply = "REPLY"
}