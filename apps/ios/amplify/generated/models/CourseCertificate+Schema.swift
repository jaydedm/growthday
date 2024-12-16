// swiftlint:disable all
import Amplify
import Foundation

extension CourseCertificate {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case entityId
    case owner
    case image
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let courseCertificate = CourseCertificate.keys
    
    model.authRules = [
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read])
    ]
    
    model.listPluralName = "CourseCertificates"
    model.syncPluralName = "CourseCertificates"
    
    model.attributes(
      .index(fields: ["owner", "entityId"], name: nil),
      .index(fields: ["owner"], name: "courseCertificatesByOwner"),
      .primaryKey(fields: [courseCertificate.owner, courseCertificate.entityId])
    )
    
    model.fields(
      .field(courseCertificate.entityId, is: .required, ofType: .string),
      .field(courseCertificate.owner, is: .required, ofType: .string),
      .field(courseCertificate.image, is: .required, ofType: .embedded(type: CdnImage.self)),
      .field(courseCertificate.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(courseCertificate.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<CourseCertificate> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension CourseCertificate: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension CourseCertificate.IdentifierProtocol {
  public static func identifier(owner: String,
      entityId: String) -> Self {
    .make(fields:[(name: "owner", value: owner), (name: "entityId", value: entityId)])
  }
}
extension ModelPath where ModelType == CourseCertificate {
  public var entityId: FieldPath<String>   {
      string("entityId") 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}