import SwiftUI

struct SocialMediaLinksView: View {
    
    @State private var selectedSocialMediaType: SocialMediaType? = nil
    @State private var socialMediaLink: String = ""
    
    @Environment(UserProfileViewModel.self) var viewModel
    var disabled = true
    
    var body: some View {
        VStack(alignment: .leading) {
            ForEach(SocialMediaType.allCases, id: \.self) { socialMedia in
                SocialMediaLinkItem(socialMediaType: socialMedia, link: getLink(for: socialMedia, hidePlaceholder: disabled)) {
                    if !disabled {
                        showSocialMediaSheet(for: socialMedia)
                    }
                }
            }
        }
        .sheet(isPresented: Binding(get: {selectedSocialMediaType != nil}, set: {_ in selectedSocialMediaType = nil})) {
            if let selectedSocialMediaType{
                EditSocialMediaLinkView(
                    socialMediaLink: $socialMediaLink,
                    type: selectedSocialMediaType
                ) {
                    saveSocialMediaLink()
                }
            }
        }
    }
    
    private func getLink(for socialMedia: SocialMediaType, hidePlaceholder: Bool) -> String {
        guard let profile = viewModel.userProfile else { return "" }
        
        switch socialMedia {
        case .instagram:
            return profile.socialMediaLinks?.instagram.flatMap { $0.isEmpty ? nil : $0 } ?? (hidePlaceholder ? "" : "Add Instagram")
        case .linkedin:
            return profile.socialMediaLinks?.linkedin.flatMap { $0.isEmpty ? nil : $0 } ?? (hidePlaceholder ? "" : "Add LinkedIn")
        case .x:
            return profile.socialMediaLinks?.x.flatMap { $0.isEmpty ? nil : $0 } ?? (hidePlaceholder ? "" : "Add X")
        case .facebook:
            return profile.socialMediaLinks?.facebook.flatMap { $0.isEmpty ? nil : $0 } ?? (hidePlaceholder ? "" : "Add Facebook")
        case .website:
            return profile.socialMediaLinks?.website.flatMap { $0.isEmpty ? nil : $0 } ?? (hidePlaceholder ? "" : "Add Website")
        }
    }
    
    private func showSocialMediaSheet(for socialMedia: SocialMediaType) {
        
        if let socialMediaLinks = viewModel.userProfile?.socialMediaLinks {
            switch socialMedia {
            case .instagram:
                socialMediaLink = socialMediaLinks.instagram ?? ""
            case .linkedin:
                socialMediaLink = socialMediaLinks.linkedin ?? ""
            case .x:
                socialMediaLink = socialMediaLinks.x ?? ""
            case .facebook:
                socialMediaLink = socialMediaLinks.facebook ?? ""
            case .website:
                socialMediaLink = socialMediaLinks.website ?? ""
            }
        } else {
            socialMediaLink = ""
        }
        selectedSocialMediaType = socialMedia
    }
    
    private func saveSocialMediaLink() {
        Task {
            guard var updatedProfile = viewModel.userProfile else { return }
            
            if updatedProfile.socialMediaLinks == nil {
                updatedProfile.socialMediaLinks = SocialMediaLinks()
            }
                        
            switch selectedSocialMediaType {
                case .instagram:
                    updatedProfile.socialMediaLinks?.instagram = socialMediaLink
                case .linkedin:
                    updatedProfile.socialMediaLinks?.linkedin = socialMediaLink
                case .x:
                    updatedProfile.socialMediaLinks?.x = socialMediaLink
                case .facebook:
                    updatedProfile.socialMediaLinks?.facebook = socialMediaLink
                case .website:
                    updatedProfile.socialMediaLinks?.website = socialMediaLink
               case .none:
                    return
            }
            selectedSocialMediaType = nil

            await viewModel.save(updatedProfile)
            
        }
    }
}

struct SocialMediaLinkItem: View {
    var socialMediaType: SocialMediaType
    var link: String
    var action: () -> Void
    
    var body: some View {
        if link.isEmpty {
            EmptyView()
        } else {
            HStack {
                socialMediaType == .website ? Image(systemName: socialMediaType.icon) : Image(socialMediaType.icon)
                Text(link)
                    .typography(.body)
                    .padding(.leading, 8)
                Spacer()
            }
            .padding(.horizontal)
            .frame(width: UIScreen.main.bounds.width)
            .padding(.vertical, 8)
            .contentShape(Rectangle())
            .onTapGesture {
                action()
            }
            Divider()
        }
    }
}

