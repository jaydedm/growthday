enum SocialMediaType: String, CaseIterable {
    case instagram
    case linkedin
    case x // swiftlint:disable:this identifier_name
    case facebook
    case website

    var title: String {
        switch self {
        case .instagram:
            return "Instagram"
        case .linkedin:
            return "LinkedIn"
        case .x:
            return "X"
        case .facebook:
            return "Facebook"
        case .website:
            return "Website"
        }
    }

    var label: String {
        switch self {
        case .instagram:
            return "https://www.instagram.com/"
        case .linkedin:
            return "https://www.linkedin.com/"
        case .x:
            return "https://www.x.com/"
        case .facebook:
            return "https://www.facebook.com/"
        case .website:
            return "Website"
        }
    }

    var icon: String {
        switch self {
        case .instagram:
            return "instagram"
        case .linkedin:
            return "linkedin"
        case .x:
            return "x-twitter"
        case .facebook:
            return "facebook"
        case .website:
            return "globe"
        }
    }

    var editPlaceholder: String {
        switch self {
            case .website:
                return "Website"
            default:
                return "Username"
        }
    }
}
