import SwiftUI

struct ChangeUserProfileNameScreen: View {
    @Environment(UserProfileViewModel.self) var viewModel
    @Environment(\.dismiss) private var dismiss
    @State var displayName: String = ""
    @State private var showValidationError: Bool = false
    @State private var validationErrorMessage: String = ""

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
                .onChange(of: displayName) { _ in
                    showValidationError = false
                }
            
            if showValidationError {
                Text(validationErrorMessage)
                    .typography(.body)
                    .foregroundColor(.red)
                    .padding(.top, 4)
            }else{
                Text("This appears on your profile and invoices")
                    .typography(.body)
                    .foregroundColor(.textSecondary)
            }
            
            Spacer()
        }
        .padding()
        .onAppear {
            displayName = viewModel.userProfile?.displayName ?? ""
        }
        .toolbar {
            Toolbars.editProfileToolbar("Edit Name", onSave: saveDisplayName, isDisabled: !isSaveButtonEnabled, dismiss: dismiss)
        }
        .track("Change User Profile Name")
    }
    
    private func saveDisplayName() {
        guard Validators.validateDisplayName(displayName) else {
            showValidationError = true
            validationErrorMessage = "Display name should not be empty or contain special characters"
            return
        }
        
        Task {
            if let profile = viewModel.userProfile {
                var updatedProfile = profile
                updatedProfile.displayName = displayName
                await viewModel.save(updatedProfile)
            }
        }
    }
}
