import SwiftUI
import Amplify

@Observable
class UserProfileViewModel {
    var userProfile: UserProfile?
    var isEditModalPresented: Bool = false
    var hasOnboarded: Bool = false
    
    // Fetch the current user's profile from the server
    @MainActor
    func get(userId: String? = nil) async {
        let resolvedUserId: String?
        
        if let userId = userId {
            resolvedUserId = userId
        } else {
            resolvedUserId = await AuthSessionModel.getCurrentUser()?.userId
        }
        guard let userId = resolvedUserId else { return }
        
        if let result = await GrowthDayAPI.query(request: .getUserProfile(owner: userId)) {
            self.userProfile = result
            self.hasOnboarded = !(result.attributes?.intents?.isEmpty ?? true)
        }
    }

    @MainActor
    func getByProfilePublicId(publicProfileId: String) async {        
        if let result = await GrowthDayAPI.query(request: .getUserProfileByPublicProfileId(publicProfileId: publicProfileId)) {
            self.userProfile = result.items.first
        }
    }
    
    // Update the user's profile on the server
    func update(profile: UserProfile) async {
        let request = await GraphQLRequest<UserProfile>.updateUserProfile(profile: profile)

        if let request,
           let updatedProfile = await GrowthDayAPI.mutate(request: request) {
            DispatchQueue.main.async {
                self.userProfile = updatedProfile
            }
        }
    }
    
    func updateAll(profile: UserProfile) async {
        if let updatedProfile = await GrowthDayAPI.mutate(request: .update(profile, authMode: .amazonCognitoUserPools)){
            DispatchQueue.main.async {
                self.userProfile = updatedProfile
            }
        }
    }
    
    // Save the updated profile
    func save(_ profile: UserProfile) async {
        await updateAll(profile: profile)
        isEditModalPresented = false
    }
    
    // Refetch the user profile from the server
    func refetch() async {
        await get()
    }
    
    @MainActor
    func create(profile: UserProfile) async {
        if let createdProfile = await GrowthDayAPI.mutate(request: .create(profile, authMode: .amazonCognitoUserPools)) {
            self.userProfile = createdProfile
            self.hasOnboarded = !(createdProfile.attributes?.intents?.isEmpty ?? true)
        }
    }
    
    @MainActor
    func createOrUpdate(profile: UserProfile) async {
        await get()
        
        if self.userProfile != nil {
            await update(profile: profile)
        } else {
            await create(profile: profile)
        }
    }
}

