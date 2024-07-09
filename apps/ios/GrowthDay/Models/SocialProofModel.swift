import Amplify
import SwiftUI

@Observable
class SocialProofModel {
    var socialProof: SocialProof?

    func getOrCreate(_ parentId: String) async {
        let request = GraphQLRequest<SocialProof>.get(SocialProof.self, byIdentifier: .identifier(parentId: parentId))
        let existingSocialProof: SocialProof? = await GrowthDayAPI.query(request: request) ?? nil
        
        if existingSocialProof == nil {
            await create(parentId)
        } else {
            DispatchQueue.main.async {
                self.socialProof = existingSocialProof
            }
        }
    }
    
    func create(_ parentId: String) async {
        let _socialProof = SocialProof(parentId: parentId, version: 1, likesCount: 0, commentsCount: 0, sharesCount: 0)
        let request = GraphQLRequest<SocialProof>.create(_socialProof, authMode: .amazonCognitoUserPools)
        
        if let response = await GrowthDayAPI.mutate(request: request) {
            DispatchQueue.main.async {
                self.socialProof = response
            }
        }
    }
    
    func incrementShareCount() {
        Task {
            guard let socialProof else { return print("ERROR: Can't update Social Proof that hasn't been created.")}
            var updatePending = true
            var retries = 0
            
            /// Optimistic UI Update
            DispatchQueue.main.async {
                self.socialProof?.sharesCount! += 1
            }

            while updatePending && retries < 3 {
                retries += 1
                
                /// Fetch latest social proof to get latest version
                let queryRequest = GraphQLRequest<SocialProof>.get(SocialProof.self, byIdentifier: .identifier(parentId: socialProof.parentId))
                if var queryData = await GrowthDayAPI.query(request: queryRequest), queryData != nil {
                    
                    queryData?.version! += 1
                    queryData?.sharesCount! += 1
                    
                    /// Update social proof with latest version and counts
                    let mutateRequest = GraphQLRequest<SocialProof>.update(queryData!, authMode: .amazonCognitoUserPools)
                    if let mutateResponse = await GrowthDayAPI.mutate(request: mutateRequest) {
                        updatePending = false
                        DispatchQueue.main.async {
                            self.socialProof = mutateResponse
                        }
                    }
                }
            }
        }
    }
}
