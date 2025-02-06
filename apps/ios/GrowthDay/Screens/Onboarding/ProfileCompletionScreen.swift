import SwiftUI
import PhoneNumberKit

struct ProfileCompletionScreen: View {
    var onComplete: () -> Void
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @State var firstName: String = ""
    @State var lastName: String = ""
    @State var phoneNumberText: String = ""
    @State var phoneNumber: PhoneNumber?

    @State private var hasError = false
    @State private var errorMessage = ""
    @FocusState private var focusedField: ProfileField?

    var body: some View {
        VStack {
            Spacer(minLength: 36)

            Image("app_icon")
                .resizable()
                .aspectRatio(contentMode: .fit)
                .frame(width: 128, height: 128)

            TitleView(
                title:
                    "Let’s complete your profile to access your membership",
                color: Color.black
            )

            ScrollView {
                VStack(spacing: 24) {
                    TextField("", text: $firstName)
                        .foregroundColor(.black)
                        .padding()
                        .background(Color.white)
                        .cornerRadius(8)
                        .overlay {
                            RoundedRectangle(cornerRadius: 8)
                                .stroke(
                                    Color(UIColor.systemGray),
                                    lineWidth: 1
                                )

                            if firstName.isEmpty {
                                HStack {
                                    Text(ProfileField.firstName.rawValue)
                                        .foregroundStyle(Color.black.opacity(0.6))
                                        .typography(.bodySmall)
                                        .padding(.leading, 16)
                                        .allowsHitTesting(false)

                                    Spacer()
                                }
                            }
                        }
                        .focused($focusedField, equals: ProfileField.firstName)
                        .onChange(of: focusedField) { _ in
                            if focusedField == .firstName {
                                Analytics.track(
                                    event: Click(
                                        id: Identifiers.Screens.Onboarding.firstNameField,
                                        type: .text,
                                        parentId: Identifiers.Screens.Onboarding.profileCompletePage,
                                        name: "First Name"
                                    ))
                            }
                        }
                        .onSubmit {
                            withAnimation {
                                focusedField = .lastName
                            }
                        }
                        .submitLabel(.next)

                    TextField("", text: $lastName)
                        .foregroundColor(.black)
                        .padding()
                        .background(Color.white)
                        .cornerRadius(8)
                        .overlay {
                            RoundedRectangle(cornerRadius: 8)
                                .stroke(
                                    Color(UIColor.systemGray),
                                    lineWidth: 1
                                )

                            if lastName.isEmpty {
                                HStack {
                                    Text(ProfileField.lastName.rawValue)
                                        .foregroundStyle(Color.black.opacity(0.6))
                                        .typography(.bodySmall)
                                        .padding(.leading, 16)
                                        .allowsHitTesting(false)

                                    Spacer()
                                }
                            }
                        }
                        .focused($focusedField, equals: ProfileField.lastName)
                        .onChange(of: focusedField) { _ in
                            if focusedField == .lastName {
                                Analytics.track(
                                    event: Click(
                                        id: Identifiers.Screens.Onboarding.LastNameField,
                                        type: .text,
                                        parentId: Identifiers.Screens.Onboarding.profileCompletePage,
                                        name: "Last Name"
                                    ))
                            }
                        }
                        .onSubmit {
                            withAnimation {
                                focusedField = .phoneNumber
                            }
                        }
                        .submitLabel(.next)

                    iPhoneNumberField("", text: $phoneNumberText, phoneNumber: $phoneNumber)
                        .autofillPrefix(true)
                        .flagHidden(false)
                        .flagSelectable(true)
                        .prefixHidden(false)
                        .maximumDigits(15)
                        .clearButtonMode(.never)
                        .onReturn { _ in
                            dismissKeyboard()
                        }
                        .foregroundColor(UIColor.black)
                        .padding()
                        .background(Color.white)
                        .cornerRadius(8)
                        .overlay {
                            RoundedRectangle(cornerRadius: 8)
                                .stroke(
                                    Color(UIColor(hexString: "#8E8E93")!),
                                    lineWidth: 1
                                )

                            if phoneNumberText.isEmpty {
                                HStack {
                                    Text(ProfileField.phoneNumber.rawValue)
                                        .foregroundStyle(Color.black.opacity(0.6))
                                        .typography(.bodySmall)
                                        .padding(.leading, 48)
                                        .allowsHitTesting(false)

                                    Spacer()
                                }
                            }
                        }
                        .focused($focusedField, equals: ProfileField.phoneNumber)
                        .onChange(of: focusedField) { _ in
                            if focusedField == .phoneNumber {
                                Analytics.track(
                                    event: Click(
                                        id: Identifiers.Screens.Onboarding.PhoneNumberField,
                                        type: .text,
                                        parentId: Identifiers.Screens.Onboarding.profileCompletePage,
                                        name: "Phone Number"
                                    ))
                            }
                        }

                    if hasError {
                        ErrorTextView(errorMessage: errorMessage)
                    }
                }
            }
            .scrollIndicators(.never)

            Spacer()

            if focusedField != nil, focusedField.unsafelyUnwrapped == .phoneNumber {
                VStack {
                    ActionButton(
                        text: "Submit",
                        color: Color(
                            UIColor(hexString: "#0077F7")!),
                        asyncAction: handleSubmit)
                }
            }
        }
        .onFirstAppear {
            focusedField = .firstName
        }
        .padding(.horizontal, 16)
        .onTapGesture {
            hideKeyboard()
        }
        .background {
            Color(UIColor(hexString: "#FBEADE")!).ignoresSafeArea()

            VStack(spacing: 0) {
                Image("notification_background")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .ignoresSafeArea()

                Spacer()
            }
        }
        .onAppear {
            Analytics.screen(Identifiers.Screens.Onboarding.profileCompletePage)
            setDefaultFormValues()
        }
        .track("Profile Completion")
    }

    private func setDefaultFormValues() {
        if let firstName = authSession.user?.firstName {
            self.firstName = firstName
        }

        if let lastName = authSession.user?.lastName {
            self.lastName = lastName
        }

        if let phoneNumber = authSession.user?.phoneNumber {
            self.phoneNumberText = phoneNumber
        }
    }

    private func handleSubmit() async {
        Analytics.track(
            event: Click(
                id: Identifiers.Screens.Onboarding.profileCompleteSubmitButton,
                type: .button,
                parentId: Identifiers.Screens.Onboarding.profileCompletePage,
                name: "Submit"
            )
        )
        if firstName.trimmingCharacters(in: .whitespaces).isEmpty {
            withAnimation {
                hasError = true
                errorMessage = "First name is required."
            }
            return
        }
        guard Validators.validateDisplayName(firstName) else {
            withAnimation {
                hasError = true
                errorMessage = "First name should not be empty or contain special characters."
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
        guard Validators.validateDisplayName(lastName) else {
            withAnimation {
                hasError = true
                errorMessage = "Last name should not be empty or contain special characters."
            }
            return
        }

        guard let phoneNumber else {
            withAnimation {
                hasError = true
                errorMessage = "Please enter a valid phone number."
            }
            return
        }

        let country = String(phoneNumber.countryCode)
        let nationalNumber = String(phoneNumber.nationalNumber)
        let fullNumber = "+" + country + nationalNumber

        if !validatePhoneNumber(phone: fullNumber) {
            withAnimation {
                hasError = true
                errorMessage = "Please enter a valid phone number."
            }
            return
        }

        hasError = false
        errorMessage = ""

        // Save the profile information in the user profile
        await authSession.completeProfile(firstName: firstName, lastName: lastName, phoneNumber: fullNumber)

        var _userProfile = userProfileViewModel.userProfile
        _userProfile?.displayName = "\(firstName) \(lastName)"

        if let _userProfile {
            await userProfileViewModel.update(profile: _userProfile)
        }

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

    private enum ProfileField: String {
        case firstName = "First Name"
        case lastName = "Last Name"
        case phoneNumber = "Phone Number"
    }
}

#Preview {
    ProfileCompletionScreen(
        onComplete: {})
    .environment(AuthSessionModel())
    .environment(UserProfileViewModel())
}
