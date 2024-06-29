import Amplify
import Combine
import SwiftUI

class SocialProofModel: ObservableObject {
    @Published var socialProof: SocialProof?

    // Function to fetch SocialProof object by entityId
    func fetchSocialProof(parentId: String) async {
        let request = GraphQLRequest<SocialProof>.get(SocialProof.self, byIdentifier: .identifier(parentId: parentId))

        if let socialProof = await GrowthDayAPI.query(request: request) {
            DispatchQueue.main.async {
                self.socialProof = socialProof
            }
        }
    }

    // Function to increment the share count, with retry mechanism
    func incrementShareCount(parentId: String) async {
        await fetchAndMutateSocialProof(parentId: parentId, retryCount: 3)
    }

    // Function to fetch and mutate (create/update) the SocialProof object
    private func fetchAndMutateSocialProof(parentId: String, retryCount: Int) async {
        let request = GraphQLRequest<SocialProof>.get(SocialProof.self, byIdentifier: .identifier(parentId: parentId))

        if let socialProof = await GrowthDayAPI.query(request: request) {
            if let socialProof = socialProof {
                // Update existing SocialProof object
                await mutateSocialProof(socialProof, isUpdate: true, retryCount: retryCount)
            } else {
                // Create a new SocialProof object
                await mutateSocialProof(SocialProof(parentId: parentId, version: 1, sharesCount: 1), isUpdate: false, retryCount: retryCount)
            }
        } else {
            print("Failed to fetch social proof")
        }
    }

    // Function to mutate (create or update) the SocialProof object
    private func mutateSocialProof(_ socialProof: SocialProof, isUpdate: Bool, retryCount: Int) async {
        var updatedSocialProof = socialProof

        if isUpdate {
            // Increment version and sharesCount for update
            updatedSocialProof.version = (updatedSocialProof.version ?? 0) + 1
            updatedSocialProof.sharesCount = (updatedSocialProof.sharesCount ?? 0) + 1
        }

        let request: GraphQLRequest<SocialProof>
        if isUpdate {
            // Update request with predicate to ensure unique version
            let predicate = SocialProof.keys.version == socialProof.version
            request = GraphQLRequest<SocialProof>.update(updatedSocialProof, where: predicate, authMode: .amazonCognitoUserPools)
        } else {
            // Create request
            request = GraphQLRequest<SocialProof>.create(updatedSocialProof, authMode: .amazonCognitoUserPools)
        }

        if let result = await GrowthDayAPI.mutate(request: request) {
            DispatchQueue.main.async {
                self.socialProof = result
            }
        } else if retryCount > 0 {
            // Retry mutation on failure (3 times)
            await fetchAndMutateSocialProof(parentId: updatedSocialProof.parentId, retryCount: retryCount - 1)
        } else {
            print("Failed to \(isUpdate ? "update" : "create") social proof after 3 attempts")
        }
    }
}
