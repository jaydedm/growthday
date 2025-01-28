import SwiftUI

struct UserProfileCoverImageUpdate: View {
    @State private var isShowingUploadCover: Bool = false
    @Environment(UserProfileViewModel.self) var viewModel

    var body: some View {
        if viewModel.userProfile?.cover == nil {
            UserProfileImagePickerButton(
                imageType: .cover,
                label: "Upload cover image",
                onChange: { input in
                    if var profile = viewModel.userProfile {
                        profile.cover = CdnImage(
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
                isShowingUploadCover = true
            }) {
                HStack {
                    Image(systemName: "photo.badge.plus")
                    Text("Edit cover image")
                }
            }
            .sheet(isPresented: $isShowingUploadCover) {
                UserProfileCoverImageUpload()
            }
        }
    }
}

struct UserProfileCoverImageUpload: View {
    @Environment(UserProfileViewModel.self) var viewModel

    var body: some View {
        VStack {
            UserProfileImagePickerButton(
                imageType: .cover,
                label: "Upload cover image",
                onChange: { input in
                    if var profile = viewModel.userProfile {
                        profile.cover = CdnImage(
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

            if viewModel.userProfile?.cover != nil {
                Divider()
                Button(action: {
                    if var profile = viewModel.userProfile {
                        Task {
                            if let cdnId = profile.cover?.cdnId {
                                await GrowthDayAPI.mutate(request: .deleteCdnImage(id: cdnId))
                            }
                            profile.cover = nil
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
