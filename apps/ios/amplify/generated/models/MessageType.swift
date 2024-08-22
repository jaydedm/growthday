// swiftlint:disable all
import Amplify
import Foundation

public enum MessageType: String, EnumPersistable {
  case text = "TEXT"
  case reaction = "REACTION"
  case system = "SYSTEM"
}