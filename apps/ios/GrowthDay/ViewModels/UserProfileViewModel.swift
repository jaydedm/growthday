import SwiftUI

@Observable 
class UserProfileViewModel {
    var userProfile: UserProfile?
    
    init() {
        Task {
            await get()
        }
    }
    
    // Fetch the current user's profile from the server
    func get() async {
        let user = await AuthSessionModel.getCurrentUser()
        if let userId = user?.userId {
            let result: UserProfile? = await GrowthDayAPI.query(request: .getUserProfile(owner: userId)) ?? nil
            DispatchQueue.main.async {
                self.userProfile = result
            }
        }
    }
    
    // Update the user's profile on the server
    func update(profile: UserProfile) async {
        let updatedProfile = await GrowthDayAPI.mutate(request: .update(profile, authMode: .amazonCognitoUserPools))
        DispatchQueue.main.async {
            self.userProfile = updatedProfile
        }
    }
    
    // Refetch the user profile from the server
    func refetch() async {
        await get()
    }
}

