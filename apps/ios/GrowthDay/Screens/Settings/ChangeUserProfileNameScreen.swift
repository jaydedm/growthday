import SwiftUI

struct ChangeUserProfileNameScreen: View {
    @Environment(UserProfileViewModel.self) var viewModel
    @Environment(\.dismiss) private var dismiss
    @State var displayName: String = ""

    private var isSaveButtonEnabled: Bool {
        displayName != viewModel.userProfile?.displayName
    }
    
 
    var body: some View {
        VStack(alignment: .leading) {
            Text("Display Name")
                .typography(.subHeading1)
                .padding(.bottom, 4)
            
            TextField("Enter your name", text: $displayName)
                .fieldStyle(.primary, bottomPadding: 0)

            Text("This appears on your profile and invoices")
                .typography(.body)
                .foregroundColor(.textSecondary)
            
            Spacer()
        }
        .padding()
        .onAppear {
            displayName = viewModel.userProfile?.displayName ?? ""
        }
        .toolbar {
            Toolbars.editProfileToolbar("Edit Name", onSave: saveDisplayName, isDisabled: !isSaveButtonEnabled, dismiss: dismiss)
        }
    }
    
    private func saveDisplayName() {
        Task{
            if let profile = viewModel.userProfile{
                var updatedProfile = profile
                updatedProfile.displayName = displayName
                await viewModel.save(updatedProfile)
            }
        }
    }
}
