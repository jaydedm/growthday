// swiftlint:disable all
import Amplify
import Foundation

public enum CommentVisibility: String, EnumPersistable {
  case visible = "VISIBLE"
  case hidden = "HIDDEN"
}