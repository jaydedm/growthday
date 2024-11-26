import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func completeProfile(familyName: String?, givenName: String?, phoneNumber: String?) -> GraphQLRequest<CognitoUser> {
        let document = """
            mutation MyMutation($family_name: String, $given_name: String, $phone_number: String) {
              completeProfile(phone_number: $phone_number, family_name: $family_name, given_name: $given_name) {
                family_name
                given_name
                phone_number
              }
            }
        """
        
        return GraphQLRequest<CognitoUser>(
            document: document,
            variables: [
                "family_name": familyName as Any,
                "given_name": givenName as Any,
                "phone_number": phoneNumber as Any
            ],
            responseType: CognitoUser.self,
            decodePath: "completeProfile",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}

struct CognitoUser: Codable {
    var family_name: String?
    var given_name: String?
    var phone_number: String?
}
