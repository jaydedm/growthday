// swiftlint:disable all
import Amplify
import Foundation

public enum AddMessagePinnedState: String, EnumPersistable {
  case pinned = "PINNED"
  case unpinned = "UNPINNED"
}