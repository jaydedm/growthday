// swiftlint:disable all
import Amplify
import Foundation

public enum EntityVisibility: String, EnumPersistable {
  case `public` = "PUBLIC"
  case `private` = "PRIVATE"
  case unlisted = "UNLISTED"
}