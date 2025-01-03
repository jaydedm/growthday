import Amplify
import SwiftUI

struct ConfirmPasswordScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.dismiss) private var dismiss

    @State private var shouldShowPassword = false
    @State private var isPasswordChangeComplete = false
    @Binding var form: ForgotPasswordForm

    var body: some View {
        VStack {
            Spacer()
            LogoView()
            
            TitleView(
                title: "Enter the 6-digit code",
                subtitle: "Check \(form.email) for a verification code"
            )
            .padding(.bottom, 12)
            
            if form.hasError {
                ErrorTextView(errorMessage: form.errorMessage)
            }
            
            
            VStack(spacing: 16) {
                CodeInputField(code: $form.code)
                    .padding(.bottom, 24)
                
                PasswordInputField(
                    password: $form.newPassword,
                    shouldShowPassword: $shouldShowPassword,
                    placeholder: "New Password"
                )
                
                ConfirmPasswordInputField(
                    password: $form.confirmNewPassword)
            }
            
            Spacer()
            
            ActionButton(
                text: "Next",
                color: Color(
                    UIColor(hexString: "#FF770E")!),
                syncAction: resetPassword
            )
            .navigationDestination(
                isPresented: $isPasswordChangeComplete
            ) {
                ChangePasswordCompleteScreen(form: $form)
            }
            
            ResendCodeButton(action: resendCode)
                .padding(.bottom, 20)

            ChangePasswordDisclaimerTextView()
        }
        .padding(.horizontal, 16)
        .background {
            Image("background-step1")
                .resizable()
                .scaledToFill()
                .ignoresSafeArea()
        }
        .track("Confirm Password")
    }

    private func resetPassword() {
        form.resetValidations()
        form.validateNewPassword()

        if form.hasError { return }

        Task {
            do {
                try await authSession.confirmResetPassword(
                    username: form.email,
                    newPassword: form.newPassword,
                    confirmationCode: form.code
                )

                Analytics.track(
                    event: Click(
                        id: Identifiers.Screens.ForgotPassword.submitCodeButton,
                        type: .button,
                        name: "Next"
                    ))

                isPasswordChangeComplete = true
            } catch let error as AuthError {
                withAnimation { form.hasError = true }
                form.errorMessage = error.errorDescription
            }
        }
    }

    private func resendCode() {
        form.resetValidations()

        Task {
            do {
                try await authSession.resetPassword(email: form.email)

                Analytics.track(
                    event: Click(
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
}

// MARK: - Subviews

struct CodeInputField: View {
    @Binding var code: String

    var body: some View {
        TextField("", text: $code)
            .placeholder(when: code.isEmpty) {
                Text("6-Digit Code")
                    .foregroundColor(.white.opacity(0.7))
            }
            .keyboardType(.numberPad)
            .padding()
            .background(Color.black.opacity(0.9))
            .cornerRadius(8)
            .foregroundColor(.white)
            .overlay(
                RoundedRectangle(cornerRadius: 8)
                    .stroke(Color.white, lineWidth: 2)
            )
    }
}

struct ConfirmPasswordInputField: View {
    @Binding var password: String

    var body: some View {
        SecureField("Confirm New Password", text: $password)
            .placeholder(when: password.isEmpty) {
                Text("Confirm New Password")
                    .foregroundColor(.white.opacity(0.7))
            }
            .padding()
            .background(Color.black.opacity(0.9))
            .cornerRadius(8)
            .foregroundColor(.white)
            .overlay(
                RoundedRectangle(cornerRadius: 8)
                    .stroke(Color.white, lineWidth: 2)
            )
    }
}

struct ResendCodeButton: View {
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            Text("Resend Code")
        }
        .buttonStyle(.inline)
    }
}

struct ChangePasswordDisclaimerTextView: View {
    var body: some View {
        Text(
            "The email may arrive in your spam folder. If you still have trouble accessing your account, please reach out to support@growthday.com."
        )
        .font(.footnote)
        .foregroundColor(Color.white.opacity(0.7))
        .multilineTextAlignment(.center)
    }
}

struct ConfirmPasswordScreenWrapper: View {
    @State var form = ForgotPasswordForm()

    var body: some View {
        ConfirmPasswordScreen(form: $form)
            .environment(AuthSessionModel())
    }
}

#Preview {
    NavigationStack {
        ConfirmPasswordScreenWrapper()
    }
}
