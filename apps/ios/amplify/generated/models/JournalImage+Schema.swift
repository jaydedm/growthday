// swiftlint:disable all
import Amplify
import Foundation

extension JournalImage {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case height
    case width
    case s3Key
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let journalImage = JournalImage.keys
    
    model.listPluralName = "JournalImages"
    model.syncPluralName = "JournalImages"
    
    model.fields(
      .field(journalImage.height, is: .optional, ofType: .int),
      .field(journalImage.width, is: .optional, ofType: .int),
      .field(journalImage.s3Key, is: .required, ofType: .string)
    )
    }
}