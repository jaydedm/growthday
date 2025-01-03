import SwiftUI
import Amplify

struct ChangeEmailScreen: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(AlertPopupModel.self) private var alertPopup
    
    @State var email = ""
    @State var confirmationCode = ""
    @State var isEmailConfirmationSent = false
    @State var buttonTitle = "Save"
    @State var errorMessage: String? = nil
    
    @FocusState var isEmailFocused
    @FocusState var isConfirmationFocused
    
    var body: some View {
        VStack {
            Form {
                if let errorMessage {
                    Text(errorMessage)
                        .typography(.bodySmall)
                        .foregroundStyle(.red)
                }
                
                if !isEmailConfirmationSent {
                    TextField("New Email", text: $email)
                        .fieldStyle(.primary)
                        .textInputAutocapitalization(.never)
                        .focused($isEmailFocused)
                        .padding(.bottom, 24)
                } else {
                    TextField("Confirmation Code", text: $confirmationCode)
                        .fieldStyle(.primary)
                        .focused($isConfirmationFocused)
                        .padding(.bottom, 8)
                    Text("Check your email for a verification code from us. We'll use this code to transfer the account to your new email.")
                        .typography(.bodySmall)
                }
            }
            .formStyle(.columns)
            
            Spacer()
        }
        .padding(.horizontal, 16)
        .padding(.top, 24)
        .toolbar {
            Toolbars.settingsToolbar("Change Email", dismiss: dismiss, buttonTitle: buttonTitle, onPress: handleSave)
        }
        .track("Change Email")
    }
    
    @MainActor
    private func handleSave() {
        errorMessage = nil
        let isEmailValid = Validators.validateEmail(email)
        
        guard isEmailValid else {
            withAnimation {
                errorMessage = "Please enter a valid email address"
            }
            return
        }
        
        Task {
            if !isEmailConfirmationSent {
                await sendConfirmationCode()
            } else {
                await confirmEmail()
            }
        }
    }
    
    private func sendConfirmationCode() async {
        await authSession.updateAttribute(attributeName: .email, value: email)
        withAnimation {
            isEmailConfirmationSent = true
            buttonTitle = "Confirm"
        }
    }
    
    private func confirmEmail() async {
        do {
            try await Amplify.Auth.confirm(userAttribute: .email, confirmationCode: confirmationCode)
            authSession.user?.email = email
            alertPopup.message = "Successfully changed email"
            dismiss()
        } catch let error as AuthError {
            errorMessage = error.errorDescription
        } catch {
            errorMessage = "Something unexpected went wrong. Please try again in a few minutes."
        }
    }
}
