import SwiftUI
import Amplify

struct ChangeZipcodeScreen: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(AlertPopupModel.self) private var alertPopup
    
    @State private var zipcode = ""
    @State private var originalZipcode = ""
    @State private var errorMessage: String? = nil
    
    @FocusState private var isZipcodeFocused: Bool
    
    var body: some View {
        VStack {
            Form {
                if let errorMessage = errorMessage {
                    Text(errorMessage)
                        .typography(.bodySmall)
                        .foregroundStyle(.red)
                }
                
                TextField("Zipcode", text: $zipcode)
                    .fieldStyle(.primary)
                    .textInputAutocapitalization(.never)
                    .focused($isZipcodeFocused)
                    .padding(.bottom, 24)
            }
            .formStyle(.columns)
            
            Spacer()
        }
        .padding(.horizontal, 16)
        .padding(.top, 24)
        .toolbar {
            Toolbars.settingsToolbar(
                "Change Zipcode",
                dismiss: dismiss,
                buttonTitle: "Save",
                onPress: handleSave,
                isDisabled: zipcode == originalZipcode || zipcode.isEmpty
            )
        }
        .onAppear(perform: loadOriginalZipcode)
        .onTapGesture { dismissKeyboard() }
        .track("Change Zipcode")
    }
    
    private func loadOriginalZipcode() {
        originalZipcode = authSession.user?.zipcode ?? ""
        zipcode = originalZipcode
    }
    
    @MainActor
    private func handleSave() {
        errorMessage = nil
        guard Validators.validateZipcode(zipcode) else {
            withAnimation { errorMessage = "Please enter a valid zipcode." }
            return
        }
        
        Task {
            await authSession.updateAttribute(attributeName: .address, value: "{\"zipcode\":\"\(zipcode)\"}")
            authSession.user?.zipcode = zipcode
            dismiss()
        }
    }
}
