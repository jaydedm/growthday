// swiftlint:disable all
import Amplify
import Foundation

public enum CommentPinnedState: String, EnumPersistable {
  case pinned = "PINNED"
  case unpinned = "UNPINNED"
}