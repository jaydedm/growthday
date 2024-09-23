// swiftlint:disable all
import Amplify
import Foundation

public enum EntityType: String, EnumPersistable {
  case dailyfire = "DAILYFIRE"
  case replay = "REPLAY"
  case featuredVideo = "FEATURED_VIDEO"
  case courseLesson = "COURSE_LESSON"
  case courseChapter = "COURSE_CHAPTER"
  case course = "COURSE"
  case event = "EVENT"
  case challenge = "CHALLENGE"
  case challengeDay = "CHALLENGE_DAY"
  case challengeTaskItem = "CHALLENGE_TASK_ITEM"
  case challengeTaskJournal = "CHALLENGE_TASK_JOURNAL"
  case challengeTaskShare = "CHALLENGE_TASK_SHARE"
  case growthRec = "GROWTH_REC"
  case meetup = "MEETUP"
}