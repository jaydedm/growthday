import SwiftUI

struct ChangePasswordCompleteScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.dismiss) private var dismiss

    @Binding var form: ForgotPasswordForm

    func handleContinue() {
        Task {
            try await authSession.signIn(
                email: form.email, password: form.newPassword)
            Analytics.track(
                event: Click(
                    id: Identifiers.Screens.ForgotPassword.continueToAppButton,
                    type: .button,
                    name: "Continue to App"
                ))
        }
    }

    var body: some View {
        ZStack {
            Image("background-step1")
                .resizable()
                .scaledToFill()
                .ignoresSafeArea()

            VStack {
                Spacer()

                VStack(spacing: 16) {
                    LogoView()

                    TitleView(
                        title: "Your Password Has Been Changed",
                        subtitle: "tagline"
                    )

                    // Normally this would redirect back to login
                    ActionButton(
                        text: "Next",
                        color: Color(
                            UIColor(hexString: "#FF770E")!),
                        syncAction: handleContinue)
                    //                    .navigationDestination(isPresented: $isPasswordChangeComplete) {
                    //                        ChangePasswordCompleteScreen(form: $form)
                    //                    }

                }
                .padding(.horizontal, 24)
                .padding(.bottom, 30)

                Spacer()

            }
        }
    }
}

struct ChangePasswordCompleteScreenWrapper: View {
    @State var form = ForgotPasswordForm()

    var body: some View {
        ChangePasswordCompleteScreen(form: $form)
            .environment(AuthSessionModel())
    }
}

#Preview {
    NavigationStack {
        ChangePasswordCompleteScreenWrapper()
    }
}
