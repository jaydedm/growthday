import SwiftUI

struct UserProfileInfoView: View {
    @Environment(UserProfileViewModel.self) var userProfileViewModel

    var body: some View {
        Section {
            NavigationLink(
                destination: UserProfileView()) {
                    HStack {
                        if let userProfile = userProfileViewModel.userProfile {
                            AvatarView(
                                name: userProfile.displayName ?? "",
                                imageInput: userProfile.profileImage.map {
                                    ImageInput(height: $0.height, width: $0.width, URL: $0.url ?? "")
                                },
                                size: 36
                            )
                            Text(userProfile.displayName ?? "")
                                .typography(.body)
                        }

                    }
                }
        }
    }
}
