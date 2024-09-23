// swiftlint:disable all
import Amplify
import Foundation

extension JoinMeetupResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case token
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let joinMeetupResponse = JoinMeetupResponse.keys
    
    model.listPluralName = "JoinMeetupResponses"
    model.syncPluralName = "JoinMeetupResponses"
    
    model.fields(
      .field(joinMeetupResponse.token, is: .optional, ofType: .string)
    )
    }
}