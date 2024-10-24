import SwiftUI
import Amplify

struct UserProfileHeaderView: View {
    var disabled = true
    @Environment(UserProfileViewModel.self) var viewModel

    var body: some View {
        VStack(alignment: .center) {
            if let profile = viewModel.userProfile {
                // Cover Image
                if let coverImage = profile.cover {
                    ImageViewer(
                        imageInput: ImageInput(height: coverImage.height, width: coverImage.width, URL: coverImage.url),
                        height: 220,
                        width: UIScreen.main.bounds.width,
                        enableFullScreen: false,
                        cornerRadius: 0
                    )
                } else {
                    Image("UserProfileCover")
                        .resizable()
                        .scaledToFill()
                        .frame(width: UIScreen.main.bounds.width, height: 220)
                        .clipped()
                }
                
                // Profile Image and Display Name
                HStack {
                    profileImageView()
                        .frame(width: 100, height: 100)
                        .padding(.top, -50)
                    
                    VStack(alignment: .leading) {
                        Text(profile.displayName ?? "Name")
                            .typography(.subHeading1)
                            .fontWeight(.bold)
                        if let since = profile.createdAt?.formattedAsYYYY {
                            Text("Striving since \(since)")
                                .typography(.body)
                                .foregroundColor(.textSecondary)
                        }
                    }
                    Spacer()
                }
                .padding(.horizontal)
            }
        }
    }

    @ViewBuilder
    private func profileImageView() -> some View {
        if let profileImage = viewModel.userProfile?.profileImage {
            AvatarView(
                name: viewModel.userProfile?.displayName ?? "",
                imageInput: ImageInput(height: profileImage.height, width: profileImage.width, URL: profileImage.url),
                size: 100,
                borderColor: Color(UIColor.systemBackground),
                borderWidth: 6.0
            )
        } else {
            AvatarView(name: viewModel.userProfile?.displayName ?? "", imageInput: nil, size: 100, borderColor: Color(UIColor.systemBackground), borderWidth: 6.0)
                .overlay(disabled ? nil : profileImageOverlay())
        }
    }

    private func profileImageOverlay() -> some View {
        ImagePicker(
            onChange: { inputs in
                if let profile = viewModel.userProfile, let input = inputs.first {
                    Task {
                        var updatedProfile = profile
                        updatedProfile.profileImage = CdnImage(
                            url: input.URL,
                            cdnId: input.id,
                            width: input.width,
                            height: input.height
                        )
                        await viewModel.save(updatedProfile)
                    }
                }
            },
            featureName: "user-profile",
            access: .protected,
            maxSelectionCount: 1,
            label: AnyView(Image(systemName: "camera").padding(.leading, 2))
        )
        .foregroundColor(.white)
        .padding(8)
        .background(Circle().fill(Color.blue))
        .offset(x: 30, y: 32)
    }
}
