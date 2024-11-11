// swiftlint:disable all
import Amplify
import Foundation

public enum SearchNotesPinnedState: String, EnumPersistable {
  case pinned = "PINNED"
  case unpinned = "UNPINNED"
}