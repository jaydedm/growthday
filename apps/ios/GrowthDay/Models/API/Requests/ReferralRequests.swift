import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    
    // Request for Fetching Referral Profile
    static func getReferralProfile() -> GraphQLRequest<ReferralProfile> {
        let operationName = "getReferralProfile"
        let document = """
        query {
            \(operationName) {
                paypalEmail
                referralCode
            }
        }
        """
        return GraphQLRequest<ReferralProfile>(
            document: document,
            responseType: ReferralProfile.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    // Request for Joining the Referral Program
    static func joinReferralProgram(paypalEmail: String) -> GraphQLRequest<ReferralProfile> {
        let operationName = "joinReferralProgram"
        let document = """
        mutation JoinReferralProgram($paypalEmail: String!) {
            \(operationName)(paypalEmail: $paypalEmail) {
                referralCode
                paypalEmail
            }
        }
        """
        return GraphQLRequest<ReferralProfile>(
            document: document,
            variables: ["paypalEmail": paypalEmail],
            responseType: ReferralProfile.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    // Request for Updating the Referral Profile
    static func updateReferralProfile(paypalEmail: String?, referralCode: String?) -> GraphQLRequest<ReferralProfile> {
        let operationName = "updateReferralProfile"
        let document = """
        mutation UpdateReferralProfile($paypalEmail: String, $referralCode: String) {
            \(operationName)(paypalEmail: $paypalEmail, referralCode: $referralCode) {
                referralCode
                paypalEmail
            }
        }
        """
        return GraphQLRequest<ReferralProfile>(
            document: document,
            variables: ["paypalEmail": paypalEmail as Any, "referralCode": referralCode as Any],
            responseType: ReferralProfile.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    // Request for Fetching Referral Earnings Summary
    static func getReferralEarningsSummary() -> GraphQLRequest<ReferralEarningsSummary> {
        let operationName = "getReferralEarningsSummary"
        let document = """
        query {
            \(operationName) {
                currentMonthEarnings
                totalCustomerCount
                transactions {
                    customerCount
                    earnings
                    leadsCount
                    transactionMonth
                    visitorCount
                }
                totalLeadsCount
                nextPayDay
                totalEarningsPaid
                totalVisitorCount
            }
        }
        """
        return GraphQLRequest<ReferralEarningsSummary>(
            document: document,
            responseType: ReferralEarningsSummary.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
