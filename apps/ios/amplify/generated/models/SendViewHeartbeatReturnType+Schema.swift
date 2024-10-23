// swiftlint:disable all
import Amplify
import Foundation

extension SendViewHeartbeatReturnType {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case sessionId
    case heartbeatCount
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let sendViewHeartbeatReturnType = SendViewHeartbeatReturnType.keys
    
    model.listPluralName = "SendViewHeartbeatReturnTypes"
    model.syncPluralName = "SendViewHeartbeatReturnTypes"
    
    model.fields(
      .field(sendViewHeartbeatReturnType.sessionId, is: .optional, ofType: .string),
      .field(sendViewHeartbeatReturnType.heartbeatCount, is: .optional, ofType: .int),
      .field(sendViewHeartbeatReturnType.updatedAt, is: .optional, ofType: .dateTime)
    )
    }
}