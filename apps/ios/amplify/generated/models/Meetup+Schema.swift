// swiftlint:disable all
import Amplify
import Foundation

extension Meetup {
    // MARK: - CodingKeys
    public enum CodingKeys: String, ModelKey {
        case slugId
        case title
        case visibility
        case agenda
        case liveState
        case thumbnail
        case roomUrl
        case startTime
        case endTime
        case duration
        case chatRoomId
        case author
        case rsvpCount
        case rsvps
        case hostReferralId
        case version
        case createdAt
        case updatedAt
    }
    
    public static let keys = CodingKeys.self
    //  MARK: - ModelSchema
    
    public static let schema = defineSchema { model in
        let meetup = Meetup.keys
        
        model.authRules = [
            rule(allow: .public, provider: .iam, operations: [.read]),
            rule(allow: .public, provider: .apiKey, operations: [.read]),
            rule(allow: .private, operations: [.read]),
            rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read]),
            rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
        ]
        
        model.listPluralName = "Meetups"
        model.syncPluralName = "Meetups"
        
        model.attributes(
            .index(fields: ["slugId"], name: nil),
            .index(fields: ["owner", "startTime"], name: "meetupsByOwnerAndStartTime"),
            .index(fields: ["liveState", "startTime"], name: "meetupsByLiveStateAndStartTime"),
            .primaryKey(fields: [meetup.slugId])
        )
        
        model.fields(
            .field(meetup.slugId, is: .required, ofType: .string),
            .field(meetup.title, is: .required, ofType: .string),
            .field(meetup.visibility, is: .required, ofType: .enum(type: EntityVisibility.self)),
            .field(meetup.agenda, is: .required, ofType: .string),
            .field(meetup.liveState, is: .required, ofType: .enum(type: MeetupLiveState.self)),
            .field(meetup.thumbnail, is: .optional, ofType: .embedded(type: MeetupThumbnail.self)),
            .field(meetup.roomUrl, is: .optional, ofType: .string),
            .field(meetup.startTime, is: .required, ofType: .dateTime),
            .field(meetup.endTime, is: .required, ofType: .dateTime),
            .field(meetup.duration, is: .required, ofType: .double),
            .field(meetup.chatRoomId, is: .optional, ofType: .string),
            .belongsTo(meetup.author, is: .optional, ofType: UserProfile.self, targetNames: ["owner"]),
            .field(meetup.rsvpCount, is: .optional, ofType: .int),
            .hasMany(meetup.rsvps, is: .optional, ofType: EventRsvp.self, associatedFields: [EventRsvp.keys.meetup]),
            .field(meetup.hostReferralId, is: .optional, ofType: .string),
            .field(meetup.version, is: .optional, ofType: .int),
            .field(meetup.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
            .field(meetup.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
        )
    }
    public class Path: ModelPath<Meetup> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Meetup: ModelIdentifiable {
    public typealias IdentifierFormat = ModelIdentifierFormat.Custom
    public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension Meetup.IdentifierProtocol {
    public static func identifier(slugId: String) -> Self {
        .make(fields:[(name: "slugId", value: slugId)])
    }
}
extension ModelPath where ModelType == Meetup {
    public var slugId: FieldPath<String>   {
        string("slugId")
    }
    public var title: FieldPath<String>   {
        string("title")
    }
    public var agenda: FieldPath<String>   {
        string("agenda")
    }
    public var roomUrl: FieldPath<String>   {
        string("roomUrl")
    }
    public var startTime: FieldPath<Temporal.DateTime>   {
        datetime("startTime")
    }
    public var endTime: FieldPath<Temporal.DateTime>   {
        datetime("endTime")
    }
    public var duration: FieldPath<Double>   {
        double("duration")
    }
    public var chatRoomId: FieldPath<String>   {
        string("chatRoomId")
    }
    public var author: ModelPath<UserProfile>   {
        UserProfile.Path(name: "author", parent: self)
    }
    public var rsvpCount: FieldPath<Int>   {
        int("rsvpCount")
    }
    public var rsvps: ModelPath<EventRsvp>   {
        EventRsvp.Path(name: "rsvps", isCollection: true, parent: self)
    }
    public var hostReferralId: FieldPath<String>   {
        string("hostReferralId")
    }
    public var version: FieldPath<Int>   {
        int("version")
    }
    public var createdAt: FieldPath<Temporal.DateTime>   {
        datetime("createdAt")
    }
    public var updatedAt: FieldPath<Temporal.DateTime>   {
        datetime("updatedAt")
    }
}
