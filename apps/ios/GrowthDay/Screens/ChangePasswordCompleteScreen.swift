import SwiftUI

struct ChangePasswordCompleteScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.dismiss) private var dismiss
    
    @Binding var form: ForgotPasswordForm
    
    func handleContinue() {
        Task {
            try await authSession.signIn(email: form.email, password: form.newPassword)
            Analytics.track(event: Click(
                id: Identifiers.Screens.ForgotPassword.continueToAppButton,
                type: .button,
                name: "Continue to App"
            ))
        }
    }
    
    var body: some View {
        VStack {
            Text("Your Password Has Been Changed")
                .typography(.heading2)
                .padding(.bottom, 24)
                .multilineTextAlignment(.center)
            
            Button("Continue to App", action: handleContinue)
                .buttonStyle(.primary)
        }
        .padding([.leading, .trailing], 24)
        .navigationBarBackButtonHidden(true)
        .toolbar {
            Toolbars.welcomeToolbar(dismiss: dismiss)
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

struct ChangePasswordCompleteScreenPreview: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            ChangePasswordCompleteScreenWrapper()
        }
    }
}
