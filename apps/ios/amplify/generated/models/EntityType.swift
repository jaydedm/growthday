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
}