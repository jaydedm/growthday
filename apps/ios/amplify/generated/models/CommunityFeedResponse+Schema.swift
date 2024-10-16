// swiftlint:disable all
import Amplify
import Foundation

extension CommunityFeedResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case interactionId
    case nextToken
    case items
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let communityFeedResponse = CommunityFeedResponse.keys
    
    model.listPluralName = "CommunityFeedResponses"
    model.syncPluralName = "CommunityFeedResponses"
    
    model.fields(
      .field(communityFeedResponse.interactionId, is: .optional, ofType: .string),
      .field(communityFeedResponse.nextToken, is: .optional, ofType: .string),
      .field(communityFeedResponse.items, is: .optional, ofType: .embeddedCollection(of: CommunityItem.self))
    )
    }
}