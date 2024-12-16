// swiftlint:disable all
import Amplify
import Foundation

public enum TeamInvitationState: String, EnumPersistable {
  case pending = "PENDING"
  case processed = "PROCESSED"
}