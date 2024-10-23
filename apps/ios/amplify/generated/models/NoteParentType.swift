// swiftlint:disable all
import Amplify
import Foundation

public enum NoteParentType: String, EnumPersistable {
  case entity = "ENTITY"
  case meetup = "MEETUP"
  case challengeProgress = "CHALLENGE_PROGRESS"
}