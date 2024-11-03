import Amplify
import SwiftUI

struct ForgotPasswordScreen: View {
    @State var form: ForgotPasswordForm = ForgotPasswordForm()
    @State var isPasswordReset = false
    @State private var hasError = false
    @State private var errorMessage = ""

    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.dismiss) private var dismiss

    func handleResetPassword() {
        form.resetValidations()
        form.validateEmail()

        Task {
            do {
                try await authSession.resetPassword(email: form.email)

                Analytics.track(
                    event: Click(
                        id: Identifiers.Screens.ForgotPassword.sendCodeButton,
                        type: .button,
                        name: "Next"
                    ))

                isPasswordReset = true
            } catch let error as AuthError {
                withAnimation { form.hasError = true }

                if error.errorDescription.starts(
                    with: "Exception migrating user")
                {
                    form.errorMessage =
                        "A user with this email address was not found"
                    return
                }

                form.errorMessage = error.errorDescription
            }
        }
    }

    var body: some View {
        VStack {
            Spacer()

            VStack(spacing: 16) {
                LogoView()

                TitleView(
                    title: "Forgot your Password?",
                    subtitle:
                        "Don’t worry, it happens. Just tell us your email address and we’ll send a verification code to it."
                )

                if form.hasError {
                    ErrorTextView(errorMessage: form.errorMessage)
                }

                EmailInputField(
                    email: $form.email, placeholder: "Email Address"
                )
                .padding(.bottom, 40)
                Button(action: handleResetPassword) {
                    Text("Next")
                        .foregroundColor(.white)
                        .fontWeight(.semibold)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(Color.orange)
                        .cornerRadius(30)
                }
                .navigationDestination(isPresented: $isPasswordReset) {
                    ConfirmPasswordScreen(form: $form)
                }
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 32)

            Spacer()
        }
        .background(
            Image("background-step1")
                .resizable()
                .scaledToFill()
                .ignoresSafeArea()
        )
    }
}

// Preview
#Preview {
    ForgotPasswordScreen().environment(AuthSessionModel())
}
