import SwiftUI
import Amplify

struct UserPublicProfileView: View {
    @Binding var userId: String
    @State private var viewModel = UserProfileViewModel()

    var body: some View {
        ScrollView {
                if viewModel.userProfile != nil {
                    UserProfileHeaderView()
                    UserProfileBioSection()
                    SocialMediaLinksView()
                } else {
                    ProgressView()
                }
        }
        .environment(viewModel)
        .onAppear {
            Task {
                await viewModel.get(userId: userId)
            }
        }
    }
}
