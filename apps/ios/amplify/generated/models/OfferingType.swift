// swiftlint:disable all
import Amplify
import Foundation

public enum OfferingType: String, EnumPersistable {
  case dailyfire = "DAILYFIRE"
  case course = "COURSE"
  case event = "EVENT"
  case featuredVideo = "FEATURED_VIDEO"
  case challenge = "CHALLENGE"
  case team = "TEAM"
  case gift = "GIFT"
}