// swiftlint:disable all
import Amplify
import Foundation

public enum CommunityItemPinnedState: String, EnumPersistable {
  case pinned = "PINNED"
  case unpinned = "UNPINNED"
}