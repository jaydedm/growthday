import SwiftUI
import Amplify

struct ConfirmPasswordScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.dismiss) private var dismiss
    
    @State private var shouldShowPassword = false
    @State private var isPasswordChangeComplete = false
    @Binding var form: ForgotPasswordForm

    
    func resetPassword() {
        form.resetValidations()
        form.validateNewPassword()
        
        if (form.hasError) { return }
        
        Task {
            do {
                try await authSession.confirmResetPassword(
                    username: form.email,
                    newPassword: form.newPassword,
                    confirmationCode: form.code
                )
                
                Analytics.track(event: Click(
                    id: Identifiers.Screens.ForgotPassword.submitCodeButton,
                    type: .button,
                    name: "Next"
                ))
            } catch let error as AuthError {
                withAnimation { form.hasError = true }
                form.errorMessage = error.errorDescription
            }
        }
    }
    
    func resendCode() {
        form.resetValidations()
        
        Task {
            do {
                try await authSession.resetPassword(email: form.email)
                Analytics.track(event: Click(
                    id: Identifiers.Screens.ForgotPassword.resendCodeButton,
                    type: .button,
                    name: "Resend Code"
                ))
            } catch let error as AuthError {
                withAnimation { form.hasError = true }
                form.errorMessage = error.errorDescription
            }
        }
    }
    
    var body: some View {
        VStack(alignment: .leading) {
            Spacer()
            
            Text("Enter the 6-digit code").typography(.heading2)
                .padding(.bottom, 8)
            
            Text("Check \(form.email) for a verification code.")
                .typography(.bodySmall)
                .foregroundStyle(.textSecondary)
                .padding(.bottom, 20)
            
            if (form.hasError) {
                Text(form.errorMessage)
                    .typography(.bodySmall)
                    .foregroundStyle(.red)
            }
            
            TextField("6 Digit-Code", text: $form.code).fieldStyle(.primary)
            
            Button(action: resendCode) {
                Spacer()
                Text("Resend Code")
                    .typography(.bodySmall)
                    .foregroundStyle(.blue)
            }.padding(.bottom, 24)
            
            ZStack(alignment: .trailingLastTextBaseline) {
                Group {
                    if (shouldShowPassword) {
                        TextField("Password", text: $form.newPassword)
                            .fieldStyle(.primary)
                    } else {
                        SecureField("Password", text: $form.newPassword)
                            .fieldStyle(.primary)
                    }
                }

                Button(action: { shouldShowPassword.toggle() }) {
                    SwiftUI.Image(systemName: shouldShowPassword ? "eye" : "eye.slash")
                        .frame(height: 16)
                        .accentColor(.gray)
                }.padding(.trailing, 16)
            }
            
            SecureField("Confirm Password", text: $form.confirmNewPassword)
                .fieldStyle(.primary)
            
            Button("Next", action: resetPassword)
                .buttonStyle(.primary)
                .navigationDestination(isPresented: $isPasswordChangeComplete, destination: { ChangePasswordCompleteScreen(form: $form)
                })
            
            Spacer()
            
            Text("It's also possible that the email may arrive in your spam folder. If you still are having problems accessing your account please reach out to support@growthday.com.")
                .typography(.bodySmall)
                .foregroundStyle(.textSecondary)
                .multilineTextAlignment(.center)
        }
        .padding([.leading, .trailing], 24)
        .navigationBarBackButtonHidden(true)
        .toolbar {
            Toolbars.welcomeToolbar(dismiss: dismiss)
        }
    }
}

struct ConfirmPasswordScreenWrapper: View {
    @State var form = ForgotPasswordForm()
    
    var body: some View {
        ConfirmPasswordScreen(form: $form)
            .environment(AuthSessionModel())
    }
}

struct ConfirmPasswordScreenPreview: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            ConfirmPasswordScreenWrapper()
        }
    }
}
