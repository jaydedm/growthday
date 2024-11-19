import SwiftUI
import Amplify

struct UserPublicProfileView: View {
    var publicProfileId: String
    @State private var viewModel = UserProfileViewModel()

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
