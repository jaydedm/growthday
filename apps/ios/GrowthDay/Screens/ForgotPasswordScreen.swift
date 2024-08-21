import SwiftUI
import Amplify

struct ForgotPasswordScreen: View {
    @State var form: ForgotPasswordForm = ForgotPasswordForm()
    @State var isPasswordReset = false
    
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.dismiss) private var dismiss
    
    func handleResetPassword() {
        form.resetValidations()
        form.validateEmail()
        
        Task {
            do {
                try await authSession.resetPassword(email: form.email)

                Analytics.track(event: Click(
                    id: Identifiers.Screens.ForgotPassword.sendCodeButton,
                    type: .button,
                    name: "Next"
                ))
                
                isPasswordReset = true
            } catch let error as AuthError {
                withAnimation { form.hasError = true }
                
                if (error.errorDescription.starts(with: "Exception migrating user")) {
                    form.errorMessage = "A user with this email address was not found"
                    return
                }
                
                form.errorMessage = error.errorDescription
            }
        }
    }
    
    var body: some View {
        VStack(alignment: .leading) {
            Spacer()
            
            Text("Forgot your Password?").typography(.heading2)
                .padding(.bottom, 8)
            
            Text("Don’t worry, it happens. Just tell us your email address and we’ll send a verification code to it.")
                .typography(.bodySmall)
                .foregroundStyle(.textSecondary)
                .padding(.bottom, 20)
            
            if (form.hasError) {
                Text(form.errorMessage)
                    .typography(.bodySmall)
                    .foregroundStyle(.red)
            }
            
            TextField("Email Address", text: $form.email)
                .fieldStyle(.primary)
                .textInputAutocapitalization(.never)
            
            Button("Next", action: handleResetPassword)
                .buttonStyle(.primary)
                .navigationDestination(isPresented: $isPasswordReset, destination: { ConfirmPasswordScreen(form: $form)
                })
            
            Spacer()
        }
        .padding([.leading, .trailing], 24)
        .navigationBarBackButtonHidden(true)
        .toolbar {
            Toolbars.welcomeToolbar(dismiss: dismiss)
        }
    }
}

struct ForgotPasswordScreenPreview: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            ForgotPasswordScreen()
                .environment(AuthSessionModel())
        }
    }
}
