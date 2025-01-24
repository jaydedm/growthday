import Amplify
import SwiftUI

struct ForgotPasswordScreen: View {
    @State var form: ForgotPasswordForm = ForgotPasswordForm()
    @State var isPasswordReset = false
    @State private var hasError = false
    @State private var errorMessage = ""

    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        VStack {
            Spacer()
            
            LogoView()

            TitleView(
                title: "Forgot your Password?",
                subtitle:
                    "Don’t worry, it happens. Just tell us your email address and we’ll send a verification code to it."
            )
            .padding(.bottom, 16)

            if form.hasError {
                ErrorTextView(errorMessage: form.errorMessage)
            }

            EmailInputField(
                email: $form.email, placeholder: "Email Address"
            )
            
            Spacer()
            
            ActionButton(
                text: "Next",
                color: Color(
                    UIColor(hexString: "#FF770E")!),
                asyncAction: handleResetPassword
            )
            .navigationDestination(isPresented: $isPasswordReset) {
                ConfirmPasswordScreen(form: $form)
            }
        }
        .padding(.horizontal, 16)
        .background {
            Image("background-step1")
                .resizable()
                .scaledToFill()
                .ignoresSafeArea()
        }
        .track("Forgot Password")
    }
    
    func handleResetPassword() async {
        form.resetValidations()
        guard form.validateEmail() else { return }
        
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
                if error.errorDescription.contains(
                     "validation error detected")
                {
                    form.errorMessage = "Please enter a valid email address"
                    return
                }

                form.errorMessage = error.errorDescription
            }
        }
    }
}

// Preview
#Preview {
    ForgotPasswordScreen().environment(AuthSessionModel())
}
