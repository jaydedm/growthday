import SwiftUI
import Amplify
import iPhoneNumberField

struct ChangePhoneScreen: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(AlertPopupModel.self) private var alertPopup
    
    @State private var phoneNumber = ""
    @State private var originalPhoneNumber = ""
    @State private var errorMessage: String? = nil
    @State private var formattedPhoneNumber = ""
    
    @FocusState private var isPhoneNumberFocused: Bool
    
    var body: some View {
        VStack {
            Form {
                if let errorMessage = errorMessage {
                    errorText(errorMessage)
                }
                
                iPhoneNumberField("Phone Number", text: $phoneNumber)
                    .flagHidden(false)
                    .prefixHidden(false)
                    .maximumDigits(15)
                    .clearButtonMode(.never)
                    .onNumberChange {  phoneNumber in
                        if let phoneNumber = phoneNumber {
                            let country = String(phoneNumber.countryCode)
                            let nationalNumber = String(phoneNumber.nationalNumber)
                            formattedPhoneNumber = "+" + country + nationalNumber}
                    }
                    .focused($isPhoneNumberFocused)
                    .frame(minHeight: 26)
                    .foregroundStyle(.textSecondary)
                    .padding(16)
                    .background(.neutral50)
                    .overlay(
                        RoundedRectangle(cornerRadius: 6)
                            .stroke(.neutral300, lineWidth: 1)
                    )
            }
            .formStyle(.columns)
            
            Text("Your number can be used to deliver important notifications, help you sign in, and more")
                .typography(.caption)
                .foregroundColor(.textSecondary)
                .multilineTextAlignment(.leading)
            
            Spacer()
        }
        .padding(.horizontal, 16)
        .padding(.top, 24)
        .toolbar {
            Toolbars.settingsToolbar(
                "Change Phone Number",
                dismiss: dismiss,
                buttonTitle: "Save",
                onPress: handleSave,
                isDisabled: phoneNumber == originalPhoneNumber
            )
        }
        .onAppear(perform: loadOriginalPhoneNumber)
        .onTapGesture { dismissKeyboard() }
    }
    
    private func errorText(_ message: String) -> some View {
        Text(message)
            .typography(.bodySmall)
            .foregroundStyle(.red)
    }
    
    
    private func loadOriginalPhoneNumber() {
        originalPhoneNumber = authSession.user?.phoneNumber ?? ""
        phoneNumber = originalPhoneNumber
        formattedPhoneNumber = originalPhoneNumber
    }
    
    @MainActor
    private func handleSave() {
        errorMessage = nil
        
        guard validatePhoneNumber() else {
            withAnimation { errorMessage = "Please enter a valid phone number." }
            return
        }
        
        Task {
            await authSession.updateAttribute(attributeName: .phoneNumber, value: formattedPhoneNumber)
            authSession.user?.phoneNumber = formattedPhoneNumber
            dismiss()
        }
    }
    
    private func validatePhoneNumber() -> Bool {
        return !formattedPhoneNumber.isEmpty && Validators.validatePhoneNumber(formattedPhoneNumber)
    }
}
