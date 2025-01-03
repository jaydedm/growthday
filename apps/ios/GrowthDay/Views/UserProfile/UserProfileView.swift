import SwiftUI
import Amplify

struct UserProfileView: View {
    @Environment(UserProfileViewModel.self) var viewModel
    @Environment(\.dismiss) private var dismiss: DismissAction

    var body: some View {
        ScrollView {
            if viewModel.userProfile != nil {
                UserProfileHeaderView(disabled: false)
                UserProfileBioSection(disabled: false)
                SocialMediaLinksView(disabled: false)
                CertificateList()
            } else {
                ProgressView()
            }
        }
        .sheet(isPresented: Binding(
            get: { viewModel.isEditModalPresented },
            set: { viewModel.isEditModalPresented = $0 })
        ) {
            if viewModel.userProfile != nil {
                UserProfileOptionsSheet()
            }
        }
        .toolbar {
            Toolbars.userProfileToolbar(isEditModalPresented: Binding(
                get: { viewModel.isEditModalPresented },
                set: { viewModel.isEditModalPresented = $0 }), dismiss: dismiss)
        }
        .edgesIgnoringSafeArea(.top)
        .onTapGesture {
            dismissKeyboard()
        }
        .track("User Profile")
    }
}

