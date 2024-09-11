import SwiftUI

struct UserProfileNameUpdate: View {
    @State private var isShowingEditName: Bool = false
    @Environment(UserProfileViewModel.self) var viewModel

    var body: some View {
        Button(action: {
            isShowingEditName = true
        }) {
            HStack {
                Image(systemName: "pencil")
                Text("Edit Name")
            }
        }
        .sheet(isPresented: $isShowingEditName) {
            UserProfileNameInput(displayName: viewModel.userProfile?.displayName ?? "")
        }
        .environment(viewModel)
    }
}


struct UserProfileNameInput: View {
    @State var displayName: String
    @Environment(UserProfileViewModel.self) var viewModel
    @Environment(\.dismiss) private var dismiss

    private var isSaveButtonEnabled: Bool {
        displayName != viewModel.userProfile?.displayName
    }
    
 
    var body: some View {
        NavigationView {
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
            .toolbar {
                Toolbars.editProfileToolbar("Edit Name", onSave: saveDisplayName, isDisabled: !isSaveButtonEnabled, dismiss: dismiss)
            }
        }
        .presentationDetents([.fraction(0.5)])
        .presentationDragIndicator(.visible)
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

