enum GrowthLoopStep: CaseIterable {
    case dailyFire
    case morningMindset
    case checklist
    case featuredVideo
    case evening
    
    init(from order: Int) {
        switch order {
        case 1: self = .dailyFire
        case 2: self = .morningMindset
        case 3: self = .checklist
        case 4: self = .featuredVideo
        case 5: self = .evening
        default: fatalError("Invalid order: \(order)")
        }
    }
    
    var order: Int {
        switch self {
        case .dailyFire: return 1
        case .morningMindset: return 2
        case .checklist: return 3
        case .featuredVideo: return 4
        case .evening: return 5
        }
    }
}
