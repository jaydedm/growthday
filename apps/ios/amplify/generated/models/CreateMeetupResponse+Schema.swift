// swiftlint:disable all
import Amplify
import Foundation

extension CreateMeetupResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case slugId
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let createMeetupResponse = CreateMeetupResponse.keys
    
    model.listPluralName = "CreateMeetupResponses"
    model.syncPluralName = "CreateMeetupResponses"
    
    model.fields(
      .field(createMeetupResponse.slugId, is: .optional, ofType: .string)
    )
    }
}