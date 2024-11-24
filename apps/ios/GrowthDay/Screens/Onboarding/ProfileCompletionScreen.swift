import SwiftUI
import iPhoneNumberField

struct ProfileCompletionScreen: View {
    var onComplete: () -> Void
    @Environment(AuthSessionModel.self) private var authSession
    @State var firstName: String
    @State var lastName: String
    @State var phoneNumber: String
    @State private var formattedPhoneNumber = ""
    @State private var hasError = false
    @State private var errorMessage = ""
    @State var userProfileViewModel: UserProfileViewModel
    
    var body: some View {
        
        ZStack {
            Color(UIColor(hexString: "#FBEADE")!).ignoresSafeArea()
            
            VStack(spacing: 0) {
                Image("notification_background")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .ignoresSafeArea()
                
                Spacer()
            }
            
            VStack(spacing: 24) {
                Image("app_icon")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .frame(width: 72, height: 72)
                    .padding(.top, 24)
                
                TitleView(
                    title:
                        "Let’s complete your profile to access your membership",
                    color: Color.black
                )
                
                VStack(
                    spacing: UIDevice.current.userInterfaceIdiom == .pad
                    ? 75 : 30
                ) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("First Name")
                            .font(.headline)
                            .foregroundColor(.black)
                        TextField("First Name", text: $firstName)
                            .foregroundColor(.black)
                            .padding()
                            .background(Color.white)
                            .cornerRadius(8)
                            .overlay(
                                RoundedRectangle(cornerRadius: 8)
                                    .stroke(
                                        Color(UIColor.systemGray),
                                        lineWidth: 1
                                    )
                            )
                            .submitLabel(.done)
                    }
                    
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Last Name")
                            .font(.headline)
                            .foregroundColor(.black)
                        TextField("Last Name", text: $lastName)
                            .foregroundColor(.black)
                            .padding()
                            .background(Color.white)
                            .cornerRadius(8)
                            .overlay(
                                RoundedRectangle(cornerRadius: 8)
                                    .stroke(
                                        Color(UIColor.systemGray),
                                        lineWidth: 1
                                    )
                            )
                            .submitLabel(.done)
                    }
                    
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Phone Number")
                            .font(.headline)
                            .foregroundColor(.black)
                        
                        iPhoneNumberField("Phone Number", text: $phoneNumber)
                            .flagHidden(false)
                            .prefixHidden(false)
                            .maximumDigits(15)
                            .clearButtonMode(.never)
                            .onNumberChange { phoneNumber in
                                if let phoneNumber = phoneNumber {
                                    let country = String(phoneNumber.countryCode)
                                    let nationalNumber = String(phoneNumber.nationalNumber)
                                    formattedPhoneNumber = "+" + country + nationalNumber
                                }
                            }
                            .foregroundColor(UIColor.black)
                            .padding()
                            .background(Color.white)
                            .cornerRadius(8)
                            .overlay(
                                RoundedRectangle(cornerRadius: 8)
                                    .stroke(
                                        Color(UIColor(hexString: "#8E8E93")!),
                                        lineWidth: 1
                                    )
                            )
                            .submitLabel(.done)
                    }
                    
                    if hasError {
                        ErrorTextView(errorMessage: errorMessage)
                    }
                    
                }
                Spacer()
                
                VStack {
                    ActionButton(
                        text: "Submit",
                        color: Color(
                            UIColor(hexString: "#0077F7")!),
                        asyncAction: handleSubmit)
                }
            }
            .padding(.horizontal, 24)
        }
        .onTapGesture {
            hideKeyboard()
        }
    }
    
    private func handleSubmit() async {
        if firstName.trimmingCharacters(in: .whitespaces).isEmpty {
            withAnimation {
                hasError = true
                errorMessage = "First name is required."
            }
            return
        }
        
        if lastName.trimmingCharacters(in: .whitespaces).isEmpty {
            withAnimation {
                hasError = true
                errorMessage = "Last name is required."
            }
            return
        }
        
        if !validatePhoneNumber(phone: formattedPhoneNumber) {
            withAnimation {
                hasError = true
                errorMessage = "Please enter a valid phone number."
            }
            return
        }
        
        hasError = false
        errorMessage = ""
        
        // Save the profile information in the user profile
        await authSession.completeProfile(firstName: firstName, lastName: lastName, phoneNumber: formattedPhoneNumber)
        
        onComplete()
    }
    
    func validatePhoneNumber(phone: String) -> Bool {
        let phoneRegex = "^[0-9+]{0,1}+[0-9]{5,16}$"
        let phoneTest = NSPredicate(format: "SELF MATCHES %@", phoneRegex)
        return phoneTest.evaluate(with: phone)
    }
    
    private func hideKeyboard() {
        UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
    }
}

#Preview {
    ProfileCompletionScreen(
        onComplete: {}, firstName: "", lastName: "", phoneNumber: "", userProfileViewModel: UserProfileViewModel())
    .environment(AuthSessionModel())
}
