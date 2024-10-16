// swiftlint:disable all
import Amplify
import Foundation

public enum MeetupLiveState: String, EnumPersistable {
  case upcoming = "UPCOMING"
  case live = "LIVE"
  case canceled = "CANCELED"
  case ended = "ENDED"
}