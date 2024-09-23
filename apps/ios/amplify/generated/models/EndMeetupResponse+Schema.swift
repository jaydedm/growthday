// swiftlint:disable all
import Amplify
import Foundation

extension EndMeetupResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case liveState
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let endMeetupResponse = EndMeetupResponse.keys
    
    model.listPluralName = "EndMeetupResponses"
    model.syncPluralName = "EndMeetupResponses"
    
    model.fields(
      .field(endMeetupResponse.liveState, is: .optional, ofType: .enum(type: EntityLiveState.self))
    )
    }
}