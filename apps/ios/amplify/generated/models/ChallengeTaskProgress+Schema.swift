// swiftlint:disable all
import Amplify
import Foundation

extension ChallengeTaskProgress {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case completeTime
    case entityId
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let challengeTaskProgress = ChallengeTaskProgress.keys
    
    model.listPluralName = "ChallengeTaskProgresses"
    model.syncPluralName = "ChallengeTaskProgresses"
    
    model.fields(
      .field(challengeTaskProgress.id, is: .required, ofType: .string),
      .field(challengeTaskProgress.completeTime, is: .optional, ofType: .dateTime),
      .field(challengeTaskProgress.entityId, is: .required, ofType: .string)
    )
    }
}