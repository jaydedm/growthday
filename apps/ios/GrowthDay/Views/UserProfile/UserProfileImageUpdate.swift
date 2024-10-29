import SwiftUI

struct UserProfileImageUpdate: View {
    @State private var isShowingUploadProfile: Bool = false
    @Environment(UserProfileViewModel.self) var viewModel

    var body: some View {
        if viewModel.userProfile?.profileImage == nil {
            UserProfileImagePickerButton(
                imageType: .profile,
                label: "Upload profile image",
                onChange: { input in
                    if var profile = viewModel.userProfile {
                        profile.profileImage = CdnImage(
                            url: input.URL,
                            cdnId: input.id,
                            width: input.width,
                            height: input.height
                        )
                        Task {
                            await viewModel.save(profile)
                        }
                    }
                }
            )
        } else {
            Button(action: {
                isShowingUploadProfile = true
            }) {
                HStack {
                    Image(systemName: "person.crop.circle.fill")
                    Text("Edit profile image")
                }
            }
            .sheet(isPresented: $isShowingUploadProfile) {
                UserProfileProfileImageUpload()
            }
        }
    }
}

struct UserProfileProfileImageUpload: View {
    @Environment(UserProfileViewModel.self) var viewModel

    var body: some View {
        VStack {
            UserProfileImagePickerButton(
                imageType: .profile,
                label: "Upload profile image",
                onChange: { input in
                    if var profile = viewModel.userProfile {
                        profile.profileImage = CdnImage(
                            url: input.URL,
                            cdnId: input.id,
                            width: input.width,
                            height: input.height
                        )
                        Task {
                            await viewModel.save(profile)
                        }
                    }
                }
            )
            .padding()

            if viewModel.userProfile?.profileImage != nil {
                Divider()
                Button(action: {
                    if var profile = viewModel.userProfile {
                        Task {
                            if let cdnId = profile.profileImage?.cdnId{
                                await GrowthDayAPI.mutate(request: .deleteCdnImage(id: cdnId))
                            }
                            profile.profileImage = nil
                            await viewModel.save(profile)
                            
                        }
                    }
                }) {
                    HStack {
                        Image(systemName: "trash")
                        Text("Remove")
                    }
                    .foregroundColor(.red)
                    .padding()
                }
            }
        }
        .presentationDetents([.fraction(0.3)])
        .presentationDragIndicator(.visible)
    }
}
