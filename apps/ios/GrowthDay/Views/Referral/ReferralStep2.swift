import SwiftUI

struct ReferralStep2: View {
    @Binding var referralCode: String
    @Binding var isUpdating: Bool
    @State private var isEditSheetPresented = false
    @State private var isCopyAlertPresented = false

    var body: some View {
        VStack(spacing: 20) {
            Text("Step 2")
                .typography(.captionSemibold)
                .foregroundColor(.accent)
                .frame(maxWidth: .infinity, alignment: .leading)
            
            Text("Copy your custom referral link")
                .typography(.subHeading1)
                .frame(maxWidth: .infinity, alignment: .leading)
            
            HStack {
                Text(referralLink)
                    .font(.body)
                    .foregroundColor(.blue)
                    .truncationMode(.middle)
                    .lineLimit(1)
                
                Spacer()
                
                Button(action: {
                    isEditSheetPresented = true
                }) {
                    Image(systemName: "pencil")
                        .foregroundColor(.black)
                }
            }
            .padding()
            .background(RoundedRectangle(cornerRadius: 8).strokeBorder(Color.gray.opacity(0.5), lineWidth: 1))
            
            Text("This link allows us to track and credit you with people you have referred")
                .typography(.body)
            
            Button(action: copyReferralLink) {
                Text("Copy Link")
            }
            .buttonStyle(.primary, isDisabled: isUpdating)
            .alert(isPresented: $isCopyAlertPresented) {
                Alert(title: Text("Copied!"), message: Text("Referral link copied to clipboard"), dismissButton: .default(Text("OK")))
            }
            
            Spacer()
        }
        .multilineTextAlignment(.leading)
        .padding()
        .background(Color(UIColor.systemBackground))
        .cornerRadius(8)
        .sheet(isPresented: $isEditSheetPresented) {
            EditReferralCodeSheet(referralCode: $referralCode, onSave: updateReferralCode, isUpdating: isUpdating)
                .presentationDragIndicator(.visible)
        }
    }
    
    private var referralLink: String {
        "https://www.growthday.com/?via=\(referralCode)"
    }
    
    private func copyReferralLink() {
        UIPasteboard.general.string = referralLink
        isCopyAlertPresented = true
    }
    
    private func updateReferralCode(newReferralCode: String) async {
        isUpdating = true
        defer { isUpdating = false }
        
        let result = await GrowthDayAPI.mutate(request: .updateReferralProfile(paypalEmail: nil, referralCode: newReferralCode))
        referralCode = result?.referralCode ?? newReferralCode
    }
}

struct EditReferralCodeSheet: View {
    @Binding var referralCode: String
    @State private var newReferralCode = ""
    @Environment(\.dismiss) var dismiss
    var onSave: (String) async -> Void
    var isUpdating: Bool
    
    var body: some View {
        NavigationView {
            VStack(spacing: 16) {
                Text("Customize your referral link")
                    .typography(.heading5)
                    .padding(.top, 16)
                
                TextField("Referral Code", text: $newReferralCode)
                    .fieldStyle(.primary)
               
                Button(action: saveReferralCode) {
                    if isUpdating {
                        ProgressView()
                            .progressViewStyle(CircularProgressViewStyle())
                            .frame(maxWidth: .infinity)
                    } else {
                        Text("Save")
                            .frame(maxWidth: .infinity)
                    }
                }
                .buttonStyle(.primary, isDisabled: isUpdating)
                Spacer()
            }
            .padding()
            .onAppear {
                newReferralCode = referralCode
            }
            .presentationDragIndicator(.visible)
        }
    }
    
    private func saveReferralCode() {
        Task {
            await onSave(newReferralCode)
            dismiss()
        }
    }
}

struct ReferralStep2_Previews: PreviewProvider {
    @State static var referralCode = "REF12345"
    @State static var isUpdating = false

    static var previews: some View {
        ReferralStep2(
            referralCode: $referralCode,
            isUpdating: $isUpdating
        )
        .padding()
        .previewLayout(.sizeThatFits)
    }
}
