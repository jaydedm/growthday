import SwiftUI
import Amplify

struct ConfirmPasswordScreen: View {
    @Environment(Navigation.self) private var navigation
    @Environment(ForgotPasswordForm.self) private var forgotPasswordForm
    @Environment(AuthSessionModel.self) private var authSession
    @State private var shouldShowPassword = false
    
    func resetPassword() {
        forgotPasswordForm.resetValidations()
        forgotPasswordForm.validateNewPassword()
        
        if (forgotPasswordForm.hasError) { return }
        
        Task {
            do {
                try await authSession.confirmResetPassword(
                    username: forgotPasswordForm.email,
                    newPassword: forgotPasswordForm.newPassword,
                    confirmationCode: forgotPasswordForm.code
                )
                
                Analytics.track(event: Click(
                    id: Identifiers.Screens.ForgotPassword.submitCodeButton,
                    type: .button,
                    name: "Next"
                ))
                
                navigation.navigate(screen: .changePasswordComplete)
            } catch let error as AuthError {
                withAnimation { forgotPasswordForm.hasError = true }
                forgotPasswordForm.errorMessage = error.errorDescription
            }
        }
    }
    
    func resendCode() {
        forgotPasswordForm.resetValidations()
        
        Task {
            do {
                try await authSession.resetPassword(email: forgotPasswordForm.email)
                Analytics.track(event: Click(
                    id: Identifiers.Screens.ForgotPassword.resendCodeButton,
                    type: .button,
                    name: "Resend Code"
                ))
            } catch let error as AuthError {
                withAnimation { forgotPasswordForm.hasError = true }
                forgotPasswordForm.errorMessage = error.errorDescription
            }
        }
    }
    
    var body: some View {
        @Bindable var forgotPasswordForm = forgotPasswordForm
        
        VStack(alignment: .leading) {
            Spacer()
            
            Text("Enter the 6-digit code").typography(.heading2)
                .padding(.bottom, 8)
            
            Text("Check \(forgotPasswordForm.email) for a verification code.")
                .typography(.bodySmall)
                .foregroundStyle(.textSecondary)
                .padding(.bottom, 20)
            
            if (forgotPasswordForm.hasError) {
                Text(forgotPasswordForm.errorMessage)
                    .typography(.bodySmall)
                    .foregroundStyle(.red)
            }
            
            TextField("6 Digit-Code", text: $forgotPasswordForm.code).fieldStyle(.primary)
            
            Button(action: resendCode) {
                Spacer()
                Text("Resend Code")
                    .typography(.bodySmall)
                    .foregroundStyle(.blue)
            }.padding(.bottom, 24)
            
            ZStack(alignment: .trailingLastTextBaseline) {
                Group {
                    if (shouldShowPassword) {
                        TextField("Password", text: $forgotPasswordForm.newPassword)
                            .fieldStyle(.primary)
                    } else {
                        SecureField("Password", text: $forgotPasswordForm.newPassword)
                            .fieldStyle(.primary)
                    }
                }

                Button(action: { shouldShowPassword.toggle() }) {
                    SwiftUI.Image(systemName: shouldShowPassword ? "eye" : "eye.slash")
                        .frame(height: 16)
                        .accentColor(.gray)
                }.padding(.trailing, 16)
            }
            
            SecureField("Confirm Password", text: $forgotPasswordForm.confirmNewPassword)
                .fieldStyle(.primary)
            
            Button("Next", action: resetPassword)
                .buttonStyle(.primary)
            
            Spacer()
            
            Text("It's also possible that the email may arrive in your spam folder. If you still are having problems accessing your account please reach out to support@growthday.com.")
                .typography(.bodySmall)
                .foregroundStyle(.textSecondary)
                .multilineTextAlignment(.center)
        }
        .padding([.leading, .trailing], 24)
        .navigationBarBackButtonHidden(true)
        .toolbar {
            ToolbarItem(placement: .navigation) {
                Button(action: navigation.goBack) {
                    SwiftUI.Image(systemName: "chevron.left")
                        .foregroundStyle(.accent)
                }
            }
            ToolbarItem(placement: .principal) {
                GrowthDayLogo()
                    .frame(width: 191, height: 36)
                    .foregroundColor(.accent)
            }
        }
    }
}

#Preview {
    ConfirmPasswordScreen()
        .environment(AuthSessionModel())
        .environment(Navigation())
        .environment(ForgotPasswordForm())
}
