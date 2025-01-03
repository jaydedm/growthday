import SwiftUI

enum AssessmentPrompt: String, CaseIterable, Filterable {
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
    case mentalAndEmotional
    case partnerAndLove
    case family
    case friends
    case mission
    case experience
    case spirit
    case finance
    case learning
    case all
    case reflection
    
    static var dailyFilters: [AssessmentPrompt] {
        [.all] + dailyPrompts
    }
    
    static var wholeLifeFilters: [AssessmentPrompt] {
        [.all] + wholeLifePrompts
    }
    
    static var dailyPrompts: [AssessmentPrompt] {
        [.clarity, .energy, .necessity, .productivity, .influence, .courage, .movement, .mood, .sleep, .nutrition]
    }
    
    static var wholeLifePrompts: [AssessmentPrompt] {
        [.health, .mentalAndEmotional, .partnerAndLove, .family, .friends, .mission, .experience, .spirit, .finance, .learning]
    }
    
    var text: String {
        switch self {
        case .all:
            "All"
        case .clarity:
            "Clarity"
        case .energy:
            "Energy"
        case .necessity:
            "Necessity"
        case .productivity:
            "Productivity"
        case .influence:
            "Influence"
        case .courage:
            "Courage"
        case .movement:
            "Movement"
        case .mood:
            "Mood"
        case .sleep:
            "Sleep"
        case .nutrition:
            "Nutrition"
        case .health:
            "Health"
        case .mentalAndEmotional:
            "Mental and Emotional"
        case .partnerAndLove:
            "Partner and Love"
        case .family:
            "Family"
        case .friends:
            "Friends"
        case .mission:
            "Mission"
        case .experience:
            "Experience"
        case .spirit:
            "Spirit"
        case .finance:
            "Finance"
        case .learning:
            "Learning"
        case .reflection:
            ""
        }
    }
    
    var iconName: String? {
        switch self {
        case .clarity:
            "clarity"
        case .energy:
            "energy"
        case .necessity:
            "necessity"
        case .productivity:
            "productivity"
        case .influence:
            "influence"
        case .courage:
            "courage"
        case .movement:
            "movement"
        case .mood:
            "mood"
        case .sleep:
            "sleep"
        case .nutrition:
            "nutrition"
        case .health:
            "health"
        case .mentalAndEmotional:
            "mentalAndEmotional"
        case .partnerAndLove:
            "partnerAndLove"
        case .family:
            "family"
        case .friends:
            "friends"
        case .mission:
            "mission"
        case .experience:
            "experience"
        case .spirit:
            "spirit"
        case .finance:
            "finance"
        case .learning:
            "learning"
        case .all:
            ""
        case .reflection:
            ""
        }
    }
    
    var description: String {
        switch self {
        case .all:
            "NA"
        case .clarity:
            "I knew my “why” and lived intentionally today."
        case .energy:
            "I managed my mental and physical energy well."
        case .necessity:
            "I felt it was necessary to be my best and made success a “must”."
        case .productivity:
            "I worked on things that mattered most today."
        case .influence:
            "I guided or treated others well today."
        case .courage:
            "I shared my real self, thoughts, and feelings today."
        case .movement:
            "I avoided being sedentary too long and got enough exercise today."
        case .mood:
            "I felt positive and in a good mood most of today."
        case .sleep:
            "I slept well last night and for a solid 7 to 8 hours."
        case .nutrition:
            "I maintained a healthy diet today."
        case .health:
            "I regularly take care of myself so that I can feel my best. I want my overall physical and emotional health (my well-being) to be primed and optimized to make me feel energetic and strong each day. I strive to eat well, sleep well, and work out so that I have the physical vibrancy and stamina to enjoy life and deal with its challenges and opportunities."
        case .mentalAndEmotional:
            "I keep a positive outlook and attitude. I’m cultivating a sense of joy and peace in my life so that I can experience positive emotions and relationships. I take care of myself by being mindful to the energy, focus, and emotions I really want to experience and generate in life."
        case .partnerAndLove:
            "I feel a consistently deep, trusting, appreciative, soulful, loving connection with my significant other. I am patient, respectful, and attentive to my partner’s needs. (If single) I live each day through my heart and demonstrate compassion and love for others."
        case .family:
            "I'm present with my family. I create a deep connection and fun and positive energy with the family members that I keep in contact with. It’s evident that I love my family and I’m doing my best for them. I try to forgive their mistakes and be compassionate with them."
        case .friends:
            "My immediate social circle of friends brings connection, fun, and positive energy into my life. I seek out positive people and I do my best to bring positive energy and real authenticity into all my relationships. I spend enough time with friends."
        case .mission:
            "I feel clear, energized, and fulfilled by my work and contributions to the world. I believe my work or day’s effort adds real value and is a true reflection of my best efforts and contributions. I am truly engaged and excited by what I’m doing – it feels like a mission, calling, or purpose."
        case .experience:
            "I plan special experiences – trips, adventures, nights out, time to connect or disconnect – so that I enjoy life. I give enough time to the things I love in life, including hobbies, interests, and non-work goals and adventures."
        case .spirit:
            "I feel connected to the present moment and vitally alive in my spirit. I am congruent with my beliefs and behaviors and I keep my faith and values at the forefront of my decisions and daily actions."
        case .finance:
            "I am being responsible in how I spend my money. I’m saving money for my future. I’m learning the skills necessary to develop my ability to earn even more. I am happy with my lifestyle and allow myself to enjoy what I’ve built and earned."
        case .learning:
            "I'm curious and pay attention to the world around me so that I can learn new things. I ask questions. I seek to discover new things about myself and others. I've created a personalized curriculum for myself so that I can develop the skills needed to succeed."
        case .reflection:
            ""
        }
    }
    
    var maxValue: Int {
        if AssessmentPrompt.dailyPrompts.contains(self) {
            return 5
        }
        
        return 10
    }
}
