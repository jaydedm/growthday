// swiftlint:disable all
import Amplify
import Foundation

public enum GrowthCoinTransactionSourceEvent: String, EnumPersistable {
  case dailyLifescoreAssessmentCompleted = "DAILY_LIFESCORE_ASSESSMENT_COMPLETED"
  case wholeLifeLifescoreAssessmentCompleted = "WHOLE_LIFE_LIFESCORE_ASSESSMENT_COMPLETED"
  case journalCreated = "JOURNAL_CREATED"
  case issueReported = "ISSUE_REPORTED"
  case feedbackReported = "FEEDBACK_REPORTED"
  case challengeTaskCompleted = "CHALLENGE_TASK_COMPLETED"
  case growthLoopCompleted = "GROWTH_LOOP_COMPLETED"
}