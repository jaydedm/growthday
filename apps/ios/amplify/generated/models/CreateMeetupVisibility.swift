// swiftlint:disable all
import Amplify
import Foundation

public enum CreateMeetupVisibility: String, EnumPersistable {
  case `public` = "PUBLIC"
  case `private` = "PRIVATE"
}