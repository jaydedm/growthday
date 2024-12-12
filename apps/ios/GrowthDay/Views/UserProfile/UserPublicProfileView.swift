import SwiftUI
import Amplify

struct UserPublicProfileView: View {
    var publicProfileId: String
    @Environment(UserProfileViewModel.self) private var viewModel

    var body: some View {
        ScrollView {
                if viewModel.userProfile != nil {
                    UserProfileHeaderView()
                    UserProfileBioSection()
                    SocialMediaLinksView()
                } else {
                    ProgressView()
                        .padding(.top, 40)
                }
        }
        .environment(viewModel)
        .onAppear {
            Task {
                await viewModel.getByProfilePublicId(publicProfileId: publicProfileId)
            }
        }
    }
}
