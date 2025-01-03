import SwiftUI
import Amplify
import PopupView

struct ChangePasswordScreen: View {
    @State var form = ForgotPasswordForm()
    @State var shouldShowPassword = false
    @State var isPasswordChanged = false
    
    @FocusState var isCurrentPasswordFocused
    @FocusState var isNewPasswordFocused
    @FocusState var isConfirmedNewPasswordFocused
    
    @Environment(\.dismiss) private var dismiss
    @Environment(AlertPopupModel.self) private var alertPopup
    
    var body: some View {
        VStack {
            Form {
                if (form.hasError) {
                    Text(form.errorMessage)
                        .typography(.bodySmall)
                        .foregroundStyle(.red)
                }
                
                ZStack(alignment: .trailingLastTextBaseline) {
                    Group {
                        if (shouldShowPassword) {
                            TextField("Current Password", text: $form.oldPassword)
                                .fieldStyle(.primary)
                        } else {
                            SecureField("Current Password", text: $form.oldPassword)
                                .fieldStyle(.primary)
                        }
                    }

                    Button(action: { shouldShowPassword.toggle() }) {
                        SwiftUI.Image(systemName: shouldShowPassword ? "eye" : "eye.slash")
                            .frame(height: 16)
                            .accentColor(.gray)
                    }.padding(.trailing, 16)
                }
                
                HStack {
                    Spacer()
                    
                    NavigationLink("Forgot Password?") {
                        ForgotPasswordScreen(form: form)
                    }
                    .buttonStyle(.inline)
                }
                .padding(.bottom, 24)
                
                SecureField("New Password", text: $form.newPassword)
                    .fieldStyle(.primary)
                    .focused($isNewPasswordFocused)
                    .padding(.bottom, 12)
                
                SecureField("Confirm New Password", text: $form.confirmNewPassword)
                    .fieldStyle(.primary)
                    .focused($isNewPasswordFocused)
            }.formStyle(.columns)
            
            Spacer()
        }
        .padding(.horizontal, 16)
        .padding(.top, 24)
        .toolbar {
            Toolbars.settingsToolbar("Change Password", dismiss: dismiss, onPress: handleSave)
        }
        .track("Change Password")
    }
    
    @MainActor
    private func handleSave() {
        form.resetValidations()
        form.validateUpdatePassword()
        
        guard !form.hasError else { return }
        
        Task {
            do {
                try await Amplify.Auth.update(oldPassword: form.oldPassword, to: form.newPassword)
                alertPopup.message = "Successfully changed password"
                form.oldPassword = ""
                form.newPassword = ""
                form.confirmNewPassword = ""
                dismiss()
            } catch let error as AuthError {
                form.errorMessage = error.errorDescription
                withAnimation { form.hasError = true }
                return
            }
        }
    }
}

#Preview {
    NavigationStack {
        ChangePasswordScreen()        
    }
}
