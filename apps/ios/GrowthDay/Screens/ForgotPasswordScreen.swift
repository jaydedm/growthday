import SwiftUI
import Amplify

struct ForgotPasswordScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(Navigation.self) private var navigation
    @Environment(ForgotPasswordForm.self) private var forgotPasswordForm
    
    func handleResetPassword() {
        forgotPasswordForm.resetValidations()
        forgotPasswordForm.validateEmail()
        
        Task {
            do {
                try await authSession.resetPassword(email: forgotPasswordForm.email)
                
                Analytics.track(event: Click(
                    id: Identifiers.Screens.ForgotPassword.sendCodeButton,
                    type: .button,
                    name: "Next"
                ))
                
                navigation.navigate(screen: .confirmPassword)
            } catch let error as AuthError {
                withAnimation { forgotPasswordForm.hasError = true }
                
                if (error.errorDescription.starts(with: "Exception migrating user")) {
                    forgotPasswordForm.errorMessage = "A user with this email address was not found"
                    return
                }
                
                forgotPasswordForm.errorMessage = error.errorDescription
            }
        }
    }
    
    var body: some View {
        @Bindable var forgotPasswordForm = forgotPasswordForm
        
        VStack(alignment: .leading) {
            Spacer()
            
            Text("Forgot your Password?").typography(.heading2)
                .padding(.bottom, 8)
            
            Text("Don’t worry, it happens. Just tell us your email address and we’ll send a verification code to it.")
                .typography(.bodySmall)
                .foregroundStyle(.textSecondary)
                .padding(.bottom, 20)
            
            if (forgotPasswordForm.hasError) {
                Text(forgotPasswordForm.errorMessage)
                    .typography(.bodySmall)
                    .foregroundStyle(.red)
            }
            
            TextField("Email Address", text: $forgotPasswordForm.email)
                .fieldStyle(.primary)
                .textInputAutocapitalization(.never)
            
            Button("Next", action: handleResetPassword)
                .buttonStyle(.primary)
            
            Spacer()
            
            Button(action: navigation.goBack) {
                Spacer()
                
                Text("Back To Login")
                    .typography(.bodySmall)
                    .foregroundStyle(.blue)
                
                Spacer()
            }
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
    ForgotPasswordScreen()
        .environment(AuthSessionModel())
        .environment(Navigation())
        .environment(ForgotPasswordForm())
}
