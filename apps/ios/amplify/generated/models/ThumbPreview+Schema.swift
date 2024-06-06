// swiftlint:disable all
import Amplify
import Foundation

extension ThumbPreview {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case width
    case height
    case duration
    case url
    case frameWidth
    case frameHeight
    case frameCount
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let thumbPreview = ThumbPreview.keys
    
    model.listPluralName = "ThumbPreviews"
    model.syncPluralName = "ThumbPreviews"
    
    model.fields(
      .field(thumbPreview.width, is: .required, ofType: .double),
      .field(thumbPreview.height, is: .required, ofType: .double),
      .field(thumbPreview.duration, is: .required, ofType: .double),
      .field(thumbPreview.url, is: .required, ofType: .string),
      .field(thumbPreview.frameWidth, is: .required, ofType: .int),
      .field(thumbPreview.frameHeight, is: .required, ofType: .int),
      .field(thumbPreview.frameCount, is: .required, ofType: .int)
    )
    }
}