// swiftlint:disable all
import Amplify
import Foundation

public enum JournalType: String, EnumPersistable {
  case morningMindset = "MORNING_MINDSET"
  case eveningReview = "EVENING_REVIEW"
  case growthPrompt = "GROWTH_PROMPT"
  case weeklyReview = "WEEKLY_REVIEW"
  case monthlyReview = "MONTHLY_REVIEW"
  case custom = "CUSTOM"
}