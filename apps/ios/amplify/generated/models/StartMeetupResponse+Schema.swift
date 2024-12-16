// swiftlint:disable all
import Amplify
import Foundation

extension StartMeetupResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case token
    case url
    case chatRoomId
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let startMeetupResponse = StartMeetupResponse.keys
    
    model.listPluralName = "StartMeetupResponses"
    model.syncPluralName = "StartMeetupResponses"
    
    model.fields(
      .field(startMeetupResponse.token, is: .optional, ofType: .string),
      .field(startMeetupResponse.url, is: .optional, ofType: .string),
      .field(startMeetupResponse.chatRoomId, is: .optional, ofType: .string)
    )
    }
}