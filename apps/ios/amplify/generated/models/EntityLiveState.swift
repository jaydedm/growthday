// swiftlint:disable all
import Amplify
import Foundation

public enum EntityLiveState: String, EnumPersistable {
  case upcoming = "UPCOMING"
  case live = "LIVE"
  case ended = "ENDED"
  case onDemand = "ON_DEMAND"
  case redirect = "REDIRECT"
}