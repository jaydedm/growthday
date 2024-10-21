// swiftlint:disable all
import Amplify
import Foundation

public enum MessagePinnedState: String, EnumPersistable {
  case pinned = "PINNED"
  case unpinned = "UNPINNED"
}