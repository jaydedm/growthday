import Foundation
import Amplify

@Observable class EntityLikesViewModel {
    var onUpdateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<SocialProof>>? = nil
    private var onUpdateSubscriptionState: SubscriptionConnectionState = .disconnected
    var userLikesEntity = false
    var likesCount = 0
    
    deinit {
        onUpdateSubscription?.cancel()
    }
    
    @MainActor
    func getLikesCount(_ socialProof: SocialProof) {
        if let count = socialProof.likesCount {
            likesCount = count
        }
    }
    
    @MainActor
    func getUserLikes(_ parentId: String) {
        Task {
            if let response = await GrowthDayAPI.query(request: .listEntityLikeByEntityIdAndUserProfileId(parentId)) {
                userLikesEntity = response.items.count > 0
            }            
        }
    }
    
    func createEntityLike(_ socialProof: SocialProof) async {
        if let userId = await AuthSessionModel.getCurrentUser()?.userId {
            let userProfile = UserProfile(owner: userId, displayName: "", publicProfileId: userId)
            let like = EntityLike(socialProof: socialProof, userProfile: userProfile)
            let _ = await GrowthDayAPI.mutate(request: GraphQLRequest<EntityLike>.create(like, authMode: .amazonCognitoUserPools))
        }
    }
    
    /// Deletes all likes of this Entity by the users... currently iterates all likes because endpoint for like creation isn't idempotent.
    func deleteEntityLike(_ socialProof: SocialProof) async {
        guard let likes = await GrowthDayAPI.query(request: .listEntityLikeByEntityIdAndUserProfileId(socialProof.parentId)) else { return }
        
        likes.items.forEach { like in
            Task {
                let _ = await GrowthDayAPI.mutate(request: .deleteEntityLike(id: like.id))
            }
        }
    }
    
    func subscribe(_ parentId: String) {
        if onUpdateSubscriptionState != .disconnected { return }
        
        Task {
            onUpdateSubscription = await GrowthDayAPI.subscribe(
                request: .onSocialProofUpdate(parentId)
            )
            
            
            if let onUpdateSubscription {
                for try await subscriptionEvent in onUpdateSubscription {
                    handleUpdateEvent(subscriptionEvent)
                }
            }
        }
    }
    
    private func handleUpdateEvent(_ event: GraphQLSubscriptionEvent<SocialProof>) {
        
        switch event {
        case .connection(let connectionState):
            self.onUpdateSubscriptionState = connectionState
        case .data(let result):
            switch result {
            case .success(let socialProof):
                if let count = socialProof.likesCount {
                    DispatchQueue.main.async {
                        self.likesCount = count
                    }
                }
            case .failure(let error):
                print("error with onUpdateSocialProof Subscription event: \(error)")
            }
        }
    }
}


