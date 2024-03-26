import SwiftUI
import Amplify

struct SignInScreen: View {
    @Environment(Navigation.self) private var navigation
    
    var body: some View {
        Spacer()
        
        VStack(alignment: .leading) {
            LoginForm()
            TextDivider(text: "Or")
            SocialButtons()
        }
        .padding([.leading, .trailing], 24)
        .navigationBarBackButtonHidden(true)
        .toolbar {
            ToolbarItem(placement: .navigation) {
                Button(action: {navigation.goBack()}) {
                    Image(systemName: "chevron.left")
                        .foregroundStyle(.accent)
                }
            }
            ToolbarItem(placement: .principal) {
                GrowthDayLogo()
                    .frame(width: 191, height: 36)
                    .foregroundColor(.accent)
            }
        }
        
        Spacer()
        
        VStack {
            Button(action: { /* Entry into Sign Up Flow */ }) {
                Text("New to GrowthDay?").typography(.bodySmall).foregroundStyle(.textSecondary)
                Text("Start your free trial").typography(.bodySmall).foregroundStyle(.blue)
            }
        }.padding([.leading, .trailing], 24)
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
            } catch let error as AuthError {
                withAnimation { hasError = true }
                errorMessage = error.errorDescription
            }
        }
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
                Image(systemName: shouldShowPassword ? "eye" : "eye.slash")
                    .frame(height: 16)
                    .accentColor(.gray)
            }.padding(.trailing, 16)
        }
        
        Button(action: { navigation.navigate(screen: .forgotPassword) }) {
            Spacer()
            Text("Forgot Password?").typography(.bodySmall).foregroundStyle(.blue)
        }.padding(.bottom, 24)
        
        Button("Sign In", action: handleSignIn)
        .buttonStyle(.primary)
        .accessibilityIdentifier(Identifiers.Screens.SignIn.submitButton)
    }
}

struct TextDivider: View {
    var text: String
    
    var body: some View {
        HStack {
            Spacer()
            VStack {
                Divider()
            }
            Spacer()
                .frame(width: 10)
            Text(text)
                .foregroundColor(.gray)
                .font(.body)
            Spacer()
                .frame(width: 10)
            VStack {
                Divider()
            }
            Spacer()
        }
        .frame(maxWidth: .infinity)
        .padding()
    }
}

struct SocialButtons: View {
    var body: some View {
        Button(action: { /* Social Login with Google */ }) {
            HStack {
                Image("GoogleLogo")
                    .frame(width: 20, height: 20)
                    .padding(.trailing, 12)
                Text("Continue With Google")
            }
        }
        .buttonStyle(.secondary)
        
        Button(action: { /* Social Login with Facebook */ }) {
            HStack {
                Image("FacebookLogo")
                    .frame(width: 20, height: 20)
                    .padding(.trailing, 12)
                Text("Continue With Facebook")
            }
        }
        .buttonStyle(.secondary)
    }
}


#Preview {
    SignInScreen()
}
