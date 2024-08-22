import SwiftUI

struct ReferralStep1: View {
    @Binding var paypalEmail: String
    @Binding var initialPaypalEmail: String
    @Binding var isUpdating: Bool

    var body: some View {
        VStack(spacing: 20) {
            Text("Step 1")
                .typography(.captionSemibold)
                .foregroundColor(.accent)
                .frame(maxWidth: .infinity, alignment: .leading)
            
            Text("Enter your PayPal email address so we can pay you.")
                .typography(.subHeading1)
                .frame(maxWidth: .infinity, alignment: .leading)
            
            VStack(alignment: .leading, spacing: 8) {
                Text("Email Address")
                    .font(.caption)
                    .foregroundColor(.textSecondary)
                
                TextField("Enter your PayPal email", text: $paypalEmail)
                    .fieldStyle(.primary, bottomPadding: 0)
                    .keyboardType(.emailAddress)
                    .autocapitalization(.none)
            }
            
            Button(action: submitEmail) {
                if isUpdating {
                    ProgressView()
                        .progressViewStyle(CircularProgressViewStyle())
                        .frame(maxWidth: .infinity)
                } else {
                    Text("Update")
                        .frame(maxWidth: .infinity)
                }
            }
            .buttonStyle(.primary, isDisabled: isUpdating || paypalEmail == initialPaypalEmail)
            
            Spacer()
        }
        .multilineTextAlignment(.leading)
        .padding()
        .background(Color(UIColor.systemBackground))
        .cornerRadius(8)
    }
    
    private func submitEmail() {
        Task {
            isUpdating = true
            defer { isUpdating = false }

            let response = await GrowthDayAPI.query(request: .getReferralProfile())
            
            if let existingProfile = response {
                await GrowthDayAPI.mutate(request: .updateReferralProfile(paypalEmail: paypalEmail, referralCode: existingProfile.referralCode))
            } else {
                await GrowthDayAPI.mutate(request: .joinReferralProgram(paypalEmail: paypalEmail))
            }
            dismissKeyboard()
        }
    }
    
    private func dismissKeyboard() {
        UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
    }
}

struct ReferralStep1_Previews: PreviewProvider {
    @State static var paypalEmail = "example@example.com"
    @State static var initialPaypalEmail = "example@example.com"
    @State static var isUpdating = false

    static var previews: some View {
        ReferralStep1(
            paypalEmail: $paypalEmail,
            initialPaypalEmail: $initialPaypalEmail,
            isUpdating: $isUpdating
        )
        .padding()
        .previewLayout(.sizeThatFits)
    }
}
