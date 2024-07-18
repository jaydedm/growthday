// swiftlint:disable all
import Amplify
import Foundation

extension SocialMediaLinks {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case x
    case linkedin
    case facebook
    case instagram
    case website
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let socialMediaLinks = SocialMediaLinks.keys
    
    model.listPluralName = "SocialMediaLinks"
    model.syncPluralName = "SocialMediaLinks"
    
    model.fields(
      .field(socialMediaLinks.x, is: .optional, ofType: .string),
      .field(socialMediaLinks.linkedin, is: .optional, ofType: .string),
      .field(socialMediaLinks.facebook, is: .optional, ofType: .string),
      .field(socialMediaLinks.instagram, is: .optional, ofType: .string),
      .field(socialMediaLinks.website, is: .optional, ofType: .string)
    )
    }
}