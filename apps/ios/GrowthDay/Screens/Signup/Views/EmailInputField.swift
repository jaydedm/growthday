import SwiftUI

struct EmailInputField: View {
    @Binding var email: String
    var placeholder: String

    var body: some View {
        ZStack(alignment: .trailing) {
            TextField(placeholder, text: $email)
                .placeholder(when: email.isEmpty) {
                    Text(placeholder)
                        .foregroundColor(.white.opacity(0.7))
                }
                .keyboardType(.emailAddress)
                .textInputAutocapitalization(.never)
                .padding()
                .background(.black.opacity(0.9))
                .cornerRadius(8)
                .foregroundColor(.white)
                .overlay(
                    RoundedRectangle(cornerRadius: 8)
                        .stroke(.white, lineWidth: 2)
                )
        }
    }
}
