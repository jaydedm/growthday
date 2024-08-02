import SwiftUI

struct ChangePasswordCompleteScreen: View {
    @Environment(Navigation.self) private var navigation
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(ForgotPasswordForm.self) private var forgotPasswordForm
    @Environment(\.dismiss) private var dismiss
    
    func handleContinue() {
        Task {
            try await authSession.signIn(email: forgotPasswordForm.email, password: forgotPasswordForm.newPassword)
            Analytics.track(event: Click(
                id: Identifiers.Screens.ForgotPassword.continueToAppButton,
                type: .button,
                name: "Continue to App"
            ))
        }
    }
    
    var body: some View {
        @Bindable var form = forgotPasswordForm
        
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

#Preview {
    ChangePasswordCompleteScreen()
        .environment(AuthSessionModel())
        .environment(Navigation())
        .environment(ForgotPasswordForm())
}
