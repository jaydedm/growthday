// swiftlint:disable all
import Amplify
import Foundation

public enum EventRsvpParentType: String, EnumPersistable {
  case event = "EVENT"
  case meetup = "MEETUP"
}