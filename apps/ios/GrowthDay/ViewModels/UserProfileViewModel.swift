import SwiftUI
import Amplify

@Observable
class UserProfileViewModel {
    var userProfile: UserProfile?
    var isEditModalPresented: Bool = false
    
    init() {
        Task {
            await get()
        }
    }
    
    // Fetch the current user's profile from the server
    func get(userId: String? = nil) async {
        let resolvedUserId: String?
        
        if let userId = userId {
            resolvedUserId = userId
        } else {
            resolvedUserId = await AuthSessionModel.getCurrentUser()?.userId
        }
        guard let userId = resolvedUserId else { return }
        
        let result: UserProfile? = await GrowthDayAPI.query(request: .getUserProfile(owner: userId)) ?? nil
        DispatchQueue.main.async {
            self.userProfile = result
        }
    }
    
    // Update the user's profile on the server
    func update(profile: UserProfile) async {
        if let updatedProfile = await GrowthDayAPI.mutate(request: .update(profile, authMode: .amazonCognitoUserPools)){
            DispatchQueue.main.async {
                self.userProfile = updatedProfile
            }
        }
    }
    
    // Save the updated profile
    func save(_ profile: UserProfile) async {
        await update(profile: profile)
        isEditModalPresented = false
    }
    
    // Refetch the user profile from the server
    func refetch() async {
        await get()
    }
}

