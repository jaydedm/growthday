// swiftlint:disable all
import Amplify
import Foundation

public enum HasNewFeedItemsFeedType: String, EnumPersistable {
  case latest = "LATEST"
  case fyp = "FYP"
}