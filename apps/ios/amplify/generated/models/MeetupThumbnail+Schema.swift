// swiftlint:disable all
import Amplify
import Foundation

extension MeetupThumbnail {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case height
    case width
    case url
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let meetupThumbnail = MeetupThumbnail.keys
    
    model.listPluralName = "MeetupThumbnails"
    model.syncPluralName = "MeetupThumbnails"
    
    model.fields(
      .field(meetupThumbnail.height, is: .optional, ofType: .int),
      .field(meetupThumbnail.width, is: .optional, ofType: .int),
      .field(meetupThumbnail.url, is: .required, ofType: .string)
    )
    }
}