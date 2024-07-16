import SwiftUI

enum AssessmentPrompts: CaseIterable {
    case clarity
    case energy
    case necessity
    case productivity
    case influence
    case courage
    case movement
    case mood
    case sleep
    case nutrition
    case health
    
    var content: AssessmentPrompt {
        switch self {
        case .clarity:
            return AssessmentPrompt(title: "Clarity", icon: AnyView(ChatIcon()), description: "I knew my “why” and lived intentionally today.")
        case .energy:
            return AssessmentPrompt(title: "Energy", icon: AnyView(ChatIcon()), description: "I managed my mental and physical energy well.")
        case .necessity:
            return AssessmentPrompt(title: "Necessity", icon: AnyView(ChatIcon()), description: "I felt it was necessary to be my best and made success a “must”.")
        case .productivity:
            return AssessmentPrompt(title: "Productivity", icon: AnyView(ChatIcon()), description: "I worked on things that mattered most today.")
        case .influence:
            return AssessmentPrompt(title: "Influence", icon: AnyView(ChatIcon()), description: "I guided or treated others well today.")
        case .courage:
            return AssessmentPrompt(title: "Courage", icon: AnyView(ChatIcon()), description: "I shared my real self, thoughts, and feelings today.")
        case .movement:
            return AssessmentPrompt(title: "Movement", icon: AnyView(ChatIcon()), description: "I avoided being sedentary too long and got enough exercise today.")
        case .mood:
            return AssessmentPrompt(title: "Mood", icon: AnyView(ChatIcon()), description: "I felt positive and in a good mood most of today.")
        case .sleep:
            return AssessmentPrompt(title: "Sleep", icon: AnyView(ChatIcon()), description: "I slept well last night and for a solid 7 to 8 hours.")
        case .nutrition:
            return AssessmentPrompt(title: "Nutrition", icon: AnyView(ChatIcon()), description: "I maintained a healthy diet today.")
        case .health:
            return AssessmentPrompt(title: "Health", icon: AnyView(ChatIcon()), description: "I regularly take care of myself so that I can feel my best. I want my overall physical and emotional health (my well-being) to be primed and optimized to make me feel energetic and strong each day. I strive to eat well, sleep well, and work out so that I have the physical vibrancy and stamina to enjoy life and deal with its challenges and opportunities.", responseRange: 10)
        }
    }
}

struct AssessmentPrompt {
    var title: String
    var icon: AnyView
    var description: String
    var responseRange: Int = 5
}
