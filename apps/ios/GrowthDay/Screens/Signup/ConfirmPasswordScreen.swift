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

            VStack(spacing: 16) {
                LogoView()

                TitleView(
                    title: "Enter the 6-digit code",
                    subtitle: "Check \(form.email) for a verification code"
                )

                if form.hasError {
                    ErrorTextView(errorMessage: form.errorMessage)
                }

                CodeInputField(code: $form.code)

                PasswordInputField(
                    password: $form.newPassword,
                    shouldShowPassword: $shouldShowPassword,
                    placeholder: "New Password"
                )

                ConfirmPasswordInputField(password: $form.confirmNewPassword)

                NextButton(action: resetPassword)
                    .navigationDestination(
                        isPresented: $isPasswordChangeComplete
                    ) {
                        ChangePasswordCompleteScreen(form: $form)
                    }

                ResendCodeButton(action: resendCode)

            }
            .padding(.horizontal, 24)
            .padding(.bottom, 30)

            Spacer()

            ChangePasswordDisclaimerTextView()
        }.background(
            Image("background-step1")
                .resizable()
                .scaledToFill()
                .ignoresSafeArea()
        )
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
            .padding(.bottom, 16)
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
            .padding(.bottom, 24)
    }
}

struct NextButton: View {
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            Text("Next")
                .foregroundColor(.white)
                .fontWeight(.semibold)
                .frame(maxWidth: .infinity)
                .padding()
                .background(Color.orange)
                .cornerRadius(30)
        }
        .padding(.bottom, 24)
    }
}

struct ResendCodeButton: View {
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            Text("Resend Code")
                .foregroundColor(.blue)
                .font(.footnote)
                .padding(.bottom, 24)
        }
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
        .padding(.horizontal, 24)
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
