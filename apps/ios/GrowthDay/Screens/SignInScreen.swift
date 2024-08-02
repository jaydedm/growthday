import SwiftUI
import Amplify

struct SignInScreen: View {
    @Environment(Navigation.self) private var navigation
    
    func handleSignUp() {
        Analytics.track(event: Click(
            id: Identifiers.Screens.SignIn.freeTrialButton,
            type: .button,
            name: "Start your free trial"
        ))
        
        navigation.navigate(screen: .signUp)
    }
    
    var body: some View {
        VStack {
            
            ScrollView {
                Spacer(minLength: 48)
                VStack(alignment: .leading) {
                    LoginForm()
                    SocialSignInButtons()
                }
            }.ignoresSafeArea(.keyboard)
            
            Spacer()
            
            VStack {
                Button(action: handleSignUp) {
                    Text("New to GrowthDay?").typography(.bodySmall).foregroundStyle(.textSecondary)
                    Text("Start your free trial").typography(.bodySmall).foregroundStyle(.blue)
                }
            }.ignoresSafeArea(.keyboard)
        }
        .ignoresSafeArea(.keyboard)
        .padding(.horizontal, 24)
        .toolbar {
            ToolbarItem(placement: .topBarLeading) {
                Button(action: {navigation.goBack()}) {
                    SwiftUI.Image(systemName: "chevron.left")
                        .foregroundStyle(.accent)
                }.navigationBarBackButtonHidden(true)
            }
            ToolbarItem(placement: .principal) {
                GrowthDayLogo()
                    .frame(width: 191, height: 36)
                    .foregroundColor(.accent)
            }
        }
    }
}

struct LoginForm: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(Navigation.self) private var navigation
    @State private var email: String = ""
    @State private var password: String = ""
    @State private var shouldShowPassword: Bool = false
    @State private var hasError = false
    @State private var errorMessage = ""
    
    func handleSignIn() {
        withAnimation { hasError = false }
        errorMessage = ""
        
        if (email == "") {
            withAnimation { hasError = true }
            errorMessage = "Please enter an email"
            return
        }
        
        if (password == "") {
            withAnimation { hasError = true }
            errorMessage = "Please enter a password"
            return
        }
        
        if (hasError) { return }
        
        Task {
            do {
                try await authSession.signIn(email: email, password: password)
                Analytics.track(event: Click(
                    id: Identifiers.Screens.SignIn.submitButton,
                    type: .button,
                    name: "Log in"
                ))
            } catch let error as AuthError {
                withAnimation { hasError = true }
                errorMessage = error.errorDescription
            }
        }
    }
    
    func handleForgotPassword() {
        Analytics.track(event: Click(
            id: Identifiers.Screens.SignIn.forgotPasswordButton,
            type: .button,
            name: "Forgot Password?"
        ))
        navigation.navigate(screen: .forgotPassword)
    }
    
    var body: some View {
        Text("Log In")
            .typography(.heading2)
            .padding(.bottom, 24)
        
        if (hasError) {
            Text(errorMessage)
                .typography(.bodySmall)
                .foregroundStyle(.red)
        }
        
        TextField("Email", text: $email)
            .fieldStyle(.primary)
            .textInputAutocapitalization(.never)
            .accessibilityIdentifier(Identifiers.Screens.SignIn.emailField)
        
        ZStack(alignment: .trailingLastTextBaseline) {
            Group {
                if (shouldShowPassword) {
                    TextField("Password", text: $password)
                        .fieldStyle(.primary)
                } else {
                    SecureField("Password", text: $password)
                        .fieldStyle(.primary)
                        .accessibilityIdentifier(Identifiers.Screens.SignIn.passwordField)
                }
            }

            Button(action: {
                shouldShowPassword.toggle()
            }) {
                SwiftUI.Image(systemName: shouldShowPassword ? "eye" : "eye.slash")
                    .frame(height: 16)
                    .accentColor(.gray)
            }.padding(.trailing, 16)
        }
        
        Button(action: handleForgotPassword) {
            Spacer()
            Text("Forgot Password?").typography(.bodySmall).foregroundStyle(.blue)
        }.padding(.bottom, 24)
        
        Button("Sign In", action: handleSignIn)
        .buttonStyle(.primary)
        .accessibilityIdentifier(Identifiers.Screens.SignIn.submitButton)
    }
}



#Preview {
    SignInScreen()
        .environment(Navigation())
        .environment(AuthSessionModel())
}
