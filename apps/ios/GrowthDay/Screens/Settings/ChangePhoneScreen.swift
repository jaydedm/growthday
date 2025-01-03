import SwiftUI
import PhoneNumberKit
import Amplify

struct ChangePhoneScreen: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(AlertPopupModel.self) private var alertPopup
    
    @State private var phoneNumberText = ""
    @State private var originalPhoneNumber = ""
    @State private var errorMessage: String? = nil
    @State private var phoneNumber: PhoneNumber? = nil

    @FocusState private var isPhoneNumberFocused: Bool
    
    var body: some View {
        VStack {
            Form {
                if let errorMessage = errorMessage {
                    errorText(errorMessage)
                }
                
                iPhoneNumberField(
                    "Phone Number",
                    text: $phoneNumberText,
                    phoneNumber: $phoneNumber
                )
                    .autofillPrefix(true)
                    .flagHidden(false)
                    .flagSelectable(true)
                    .prefixHidden(false)
                    .maximumDigits(15)
                    .clearButtonMode(.never)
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
                isDisabled: phoneNumberText == originalPhoneNumber
            )
        }
        .onAppear(perform: loadOriginalPhoneNumber)
        .onTapGesture { dismissKeyboard() }
        .track("Change Phone")
    }
    
    private func errorText(_ message: String) -> some View {
        Text(message)
            .typography(.bodySmall)
            .foregroundStyle(.red)
    }
    
    
    private func loadOriginalPhoneNumber() {
        originalPhoneNumber = authSession.user?.phoneNumber ?? ""
        phoneNumberText = originalPhoneNumber
    }
    
    @MainActor
    private func handleSave() {
        errorMessage = nil
        
        guard let phoneNumber else {
            withAnimation { errorMessage = "Please enter a valid phone number." }
            return
        }
        
        let country = String(phoneNumber.countryCode)
        let nationalNumber = String(phoneNumber.nationalNumber)
        let fullNumber = "+" + country + nationalNumber
        
        guard validatePhoneNumber(fullNumber) else {
            withAnimation { errorMessage = "Please enter a valid phone number." }
            return
        }
        
        print("Saving phone number:", phoneNumberText)
        
        Task {
            await authSession.updateAttribute(attributeName: .phoneNumber, value: fullNumber)
            authSession.user?.phoneNumber = fullNumber
            dismiss()
        }
    }
    
    private func validatePhoneNumber(_ val: String) -> Bool {
        return !val.isEmpty && Validators.validatePhoneNumber(val)
    }
}
