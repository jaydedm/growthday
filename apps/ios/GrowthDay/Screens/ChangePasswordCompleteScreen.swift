import SwiftUI

struct ChangePasswordCompleteScreen: View {
    @Environment(Navigation.self) private var navigation
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(ForgotPasswordForm.self) private var forgotPasswordForm
    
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
    ChangePasswordCompleteScreen()
        .environment(AuthSessionModel())
        .environment(Navigation())
        .environment(ForgotPasswordForm())
}
