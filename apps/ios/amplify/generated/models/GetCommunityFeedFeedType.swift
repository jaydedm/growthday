// swiftlint:disable all
import Amplify
import Foundation

public enum GetCommunityFeedFeedType: String, EnumPersistable {
  case latest = "LATEST"
  case fyp = "FYP"
}