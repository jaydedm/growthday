// swiftlint:disable all
import Amplify
import Foundation

public enum NotePinnedState: String, EnumPersistable {
  case pinned = "PINNED"
  case unpinned = "UNPINNED"
}