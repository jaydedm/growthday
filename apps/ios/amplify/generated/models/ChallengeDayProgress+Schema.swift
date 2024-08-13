// swiftlint:disable all
import Amplify
import Foundation

extension ChallengeDayProgress {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case startTime
    case completeTime
    case entityId
    case coinsEarned
    case children
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let challengeDayProgress = ChallengeDayProgress.keys
    
    model.listPluralName = "ChallengeDayProgresses"
    model.syncPluralName = "ChallengeDayProgresses"
    
    model.fields(
      .field(challengeDayProgress.id, is: .required, ofType: .string),
      .field(challengeDayProgress.startTime, is: .required, ofType: .dateTime),
      .field(challengeDayProgress.completeTime, is: .optional, ofType: .dateTime),
      .field(challengeDayProgress.entityId, is: .required, ofType: .string),
      .field(challengeDayProgress.coinsEarned, is: .optional, ofType: .int),
      .field(challengeDayProgress.children, is: .optional, ofType: .embeddedCollection(of: ChallengeTaskProgress.self))
    )
    }
}