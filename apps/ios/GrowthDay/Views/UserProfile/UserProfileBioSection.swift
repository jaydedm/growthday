import SwiftUI

struct UserProfileBioSection: View {
    @Environment(UserProfileViewModel.self) var viewModel
    @State private var bio: String = ""
    var disabled: Bool = true

    private var isSaveButtonEnabled: Bool {
        bio != (viewModel.userProfile?.bio ?? "")
    }

    var body: some View {
        VStack(alignment: .leading) {
            if !disabled {
                HStack {
                    Text("Bio")
                        .typography(.subHeading2)
                        .padding(.bottom, 4)
                    Spacer()
                    if isSaveButtonEnabled {
                        Button(action: {
                            Task {
                                await saveBio()
                            }
                            dismissKeyboard()
                        }) {
                            Text("Save")
                                .typography(.buttonSmall)
                        }
                    }
                }
            }
            TextEditor(text: $bio)
                .frame(height: 100)
                .typography(.body)
                .disabled(disabled)
                .overlay(
                    RoundedRectangle(cornerRadius: 6)
                        .stroke(Color.gray.opacity(0.3), lineWidth: 1)
                )
        }
        .padding()
        .onAppear {
            bio = viewModel.userProfile?.bio ?? ""
        }
    }

    private func saveBio() async {
        if let profile = viewModel.userProfile {
            var updatedProfile = profile
            updatedProfile.bio = bio
            await viewModel.save(updatedProfile)
        }
    }
}
