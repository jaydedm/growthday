import SwiftUI

struct PostPurchaseSurveyScreen: View {
    var onComplete: () async -> Void
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @State private var currentStep: Int = 1 // Step 1 or Step 2
    @State private var selectedRole: UserAttributesSurveyCustCategory? = nil
    @State private var selectedInterests: [String] = []
    
    private let roleDisplayNames: [UserAttributesSurveyCustCategory: String] = [
        .entrepreneur: "Entrepreneur or small business",
        .employee: "Employee or individual",
        .student: "Student",
        .executive: "Executive",
        .other: "Other"
    ]
    
    private let allCategories: [UserAttributesSurveyCustCategory] = [
        .entrepreneur, .employee, .student, .executive, .other
    ]
    
    var body: some View {
            VStack {
                Spacer()
                
                Image("app_icon")
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .frame(width: 160, height: 160)
                
                // Title and Content based on the current step
                if currentStep == 1 {
                    TitleView(
                        title: "Are you:",
                        color: Color.black
                    )
                    .padding(.bottom, 12)
                    
                    VStack(alignment: .leading, spacing: 16) {
                        ForEach(allCategories, id: \.self) { role in
                            HStack {
                                RadioButton(isSelected: selectedRole == role)
                                Text(roleDisplayNames[role] ?? "")
                                    .foregroundColor(Color.black)
                                    .onTapGesture {
                                        selectedRole = role
                                    }
                            }
                        }
                    }
                } else if currentStep == 2 {
                    TitleView(
                        title: "Which of the following are you interested in:",
                        color: Color.black
                    )
                    .padding(.bottom, 12)
                    
                    // Step 2: User Interests
                    VStack(alignment: .leading, spacing: 16) {
                        ForEach([
                            "Receiving Personalized 1:1 Coaching",
                            "Hosting Community Meetups",
                            "Attending Live Events & Workshops",
                            "Becoming a Certified Coach",
                            "Joining Brendon's Private Mastermind",
                            "None of the above"
                        ], id: \.self) { interest in
                            HStack {
                                CheckBox(isChecked: selectedInterests.contains(interest))
                                Text(interest)
                                    .foregroundColor(Color.black)
                                    .onTapGesture {
                                        if selectedInterests.contains(interest) {
                                            selectedInterests.removeAll(where: { $0 == interest })
                                        } else {
                                            selectedInterests.append(interest)
                                        }
                                    }
                            }
                        }
                    }
                }
                
                Spacer()
                
                // Button for navigation (Next/Submit)
                VStack {
                    ActionButton(
                        text: currentStep == 1 ? "Next" : "Enter GrowthDay!",
                        color: Color(UIColor(hexString: "#0077F7")!),
                        asyncAction: handleNext,
                        isEnabled: isNextButtonEnabled())
                }
            }
            .padding(.horizontal, 16)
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
            .track("Post Purchase Survey")
        
    }
    
    private func handleNext() async {
        if currentStep == 1 {
            currentStep = 2
        } else {
            // Save the survey results to the userProfile.
            var userProfile = userProfileViewModel.userProfile
            if let selectedRole = selectedRole {
                userProfile?.attributes?.surveyCustCategory = UserAttributesSurveyCustCategory(rawValue: selectedRole.rawValue)
            }
            userProfile?.attributes?.surveyInterests = selectedInterests
            await userProfileViewModel.update(profile: userProfile!)
            await onComplete()
        }
    }
    
    private func isNextButtonEnabled() -> Bool {
        if currentStep == 1 {
            return selectedRole != nil
        }
        
        return true
    }
}

// Custom RadioButton view
struct RadioButton: View {
    var isSelected: Bool
    
    var body: some View {
        Circle()
            .stroke(isSelected ? Color.blue : Color.gray, lineWidth: 2)
            .frame(width: 24, height: 24)
            .overlay(
                Circle()
                    .fill(isSelected ? Color.blue : Color.clear)
                    .frame(width: 12, height: 12)
            )
    }
}

// Custom CheckBox view
struct CheckBox: View {
    var isChecked: Bool
    
    var body: some View {
        RoundedRectangle(cornerRadius: 4)
            .stroke(isChecked ? Color.blue : Color.gray, lineWidth: 2)
            .frame(width: 24, height: 24)
            .overlay(
                Image(systemName: "checkmark")
                    .foregroundColor(.blue)
                    .opacity(isChecked ? 1 : 0)
            )
    }
}

#Preview {
    PostPurchaseSurveyScreen(onComplete: {})
        .environment(UserProfileViewModel())
}
