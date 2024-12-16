// swiftlint:disable all
import Amplify
import Foundation

extension InviteTeamMembersReturnType {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case executionArn
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let inviteTeamMembersReturnType = InviteTeamMembersReturnType.keys
    
    model.listPluralName = "InviteTeamMembersReturnTypes"
    model.syncPluralName = "InviteTeamMembersReturnTypes"
    
    model.fields(
      .field(inviteTeamMembersReturnType.executionArn, is: .optional, ofType: .string)
    )
    }
}