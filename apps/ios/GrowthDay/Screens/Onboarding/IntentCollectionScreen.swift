import SwiftUI

struct IntentModel: Identifiable {
    let id = UUID()
    let key: String
    let localizedString: String
}

struct IntentCollectionScreen: View {
    var onComplete: () -> Void
    
    @State private var hasError = false
    @State private var errorMessage = ""
    @State private var selectedIntents: Set<String> = []
    @State var userProfileViewModel: UserProfileViewModel
    
    let intents = [
        IntentModel(key: "PRODUCTIVITY", localizedString: "Productivity"),
        IntentModel(key: "MOTIVATION", localizedString: "Motivation"),
        IntentModel(key: "MINDSET", localizedString: "Mindset"),
        IntentModel(key: "GOALS", localizedString: "Goals"),
        IntentModel(key: "FINANCES", localizedString: "Finances"),
        IntentModel(key: "DISCIPLINE", localizedString: "Discipline"),
        IntentModel(key: "HABITS", localizedString: "Habits"),
        IntentModel(key: "FAMILY", localizedString: "Family"),
        IntentModel(key: "EMOTIONS", localizedString: "Emotions"),
        IntentModel(key: "LEADERSHIP", localizedString: "Leadership"),
        IntentModel(key: "STRESS", localizedString: "Stress"),
        IntentModel(key: "HEALTH", localizedString: "Health"),
        IntentModel(
            key: "ENTREPRENEURSHIP", localizedString: "Entrepreneurship"),
        IntentModel(key: "CONFIDENCE", localizedString: "Confidence"),
        IntentModel(key: "COMMUNICATION", localizedString: "Communication"),
    ]

    var body: some View {
        ZStack {
            Color.black
                .ignoresSafeArea()
            
            VStack {
                LogoView()
                Spacer()
                TitleView(
                    title:
                        "Let's go to work. Select the areas you want to work on the MOST!"
                ).padding(.bottom, 24)
                VStack(alignment: .center, spacing: 16) {
                    HStack(alignment: .center, spacing: 16) {
                        tagView(for: intents[0])
                        tagView(for: intents[1])
                    }
                    HStack(alignment: .center, spacing: 16) {
                        tagView(for: intents[2])
                        tagView(for: intents[3])
                        tagView(for: intents[4])
                    }
                    HStack(alignment: .center, spacing: 16) {
                        tagView(for: intents[5])
                        tagView(for: intents[6])
                        tagView(for: intents[7])
                    }
                    HStack(alignment: .center, spacing: 16) {
                        tagView(for: intents[8])
                        tagView(for: intents[9])
                        tagView(for: intents[10])
                    }
                    HStack(alignment: .center, spacing: 16) {
                        tagView(for: intents[11])
                        tagView(for: intents[12])
                    }
                    HStack(alignment: .center, spacing: 16) {
                        tagView(for: intents[13])
                        tagView(for: intents[14])
                    }
                }
                
                if hasError {
                    ErrorTextView(errorMessage: errorMessage)
                }
                
                Spacer()
                ActionButton(
                    text: "Next",
                    color: Color(
                        UIColor(hexString: "#FF770E")!),
                    asyncAction: handleNext
                )
                
            }
            .padding(.horizontal, 16)
            .background(
                Image("background-step1")
                    .resizable()
                    .scaledToFill()
                    .ignoresSafeArea()
            )
        }
    }

    @ViewBuilder
    private func tagView(for intent: IntentModel) -> some View {
        TagView(
            tag: intent.localizedString,
            isSelected: selectedIntents.contains(intent.key)
        )
        .onTapGesture {
            if selectedIntents.contains(intent.key) {
                selectedIntents.remove(intent.key)
            } else {
                selectedIntents.insert(intent.key)
            }
        }
    }

    private func handleNext() async {
        guard !selectedIntents.isEmpty else {
            withAnimation { hasError = true }
            errorMessage = "Please select at least one intent."
            return
        }
        
        var userProfile = userProfileViewModel.userProfile
        if userProfile?.attributes == nil {
            userProfile?.attributes = UserAttributes()
        }
        let intentArray: [String?] = selectedIntents.map { $0 as String? }
        userProfile?.attributes?.intents = intentArray
        await userProfileViewModel.update(profile: userProfile!)
        
        let intentDictionary: [String: String] = Dictionary(uniqueKeysWithValues: selectedIntents.map { ("intent_\($0.lowercased())", "true") })
        RevenueCatService.setAttributes(intentDictionary)
        
        onComplete()
    }
}

struct TagView: View {
    let tag: String
    let isSelected: Bool

    var body: some View {
        HStack {
            if isSelected {
                Image(systemName: "checkmark")
                    .font(.subheadline)
                    .foregroundColor(Color(UIColor(hexString: "#BF590B")!))
            }

            Text(tag)
                .font(.subheadline)
                .fontWeight(.medium)
        }
        .padding(.vertical, 8)
        .padding(.horizontal, 16)
        .background(
            isSelected
                ? Color(UIColor(hexString: "#FFDDC0")!)
                : Color(UIColor.white)
        )
        .foregroundColor(
            isSelected
                ? Color(UIColor(hexString: "#BF590B")!)
                : Color(UIColor(hexString: "#202224")!)
        )
        .cornerRadius(20)
    }
}

#Preview {
    IntentCollectionScreen(onComplete: {}, userProfileViewModel: UserProfileViewModel())
        .environment(AuthSessionModel())
}
