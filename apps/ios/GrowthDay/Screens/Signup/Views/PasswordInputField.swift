import SwiftUI

struct PasswordInputField: View {
    @Binding var password: String
    @Binding var shouldShowPassword: Bool
    var placeholder: String

    var body: some View {
        ZStack(alignment: .trailing) {
            Group {
                if shouldShowPassword {
                    TextField(placeholder, text: $password)
                } else {
                    SecureField(placeholder, text: $password)
                }
            }
            .placeholder(when: password.isEmpty) {
                Text(placeholder)
                    .foregroundColor(.white.opacity(0.7))
            }
            .padding()
            .background(Color.black.opacity(0.9))
            .cornerRadius(8)
            .foregroundColor(.white)
            .overlay(
                RoundedRectangle(cornerRadius: 8)
                    .stroke(Color.white, lineWidth: 2)
            )
            Button(action: { shouldShowPassword.toggle() }) {
                Image(systemName: shouldShowPassword ? "eye" : "eye.slash")
                    .foregroundColor(.gray)
            }
            .padding(.trailing, 12)
        }
    }
}
