import SwiftUI

struct EditSocialMediaLinkView: View {
    @Binding var socialMediaLink: String
    @Environment(\.dismiss) private var dismiss
    var type: SocialMediaType
    var onSave: () -> Void
    @State private var isValid: Bool = false

    var body: some View {
        NavigationView {
            VStack(alignment: .leading) {
                Text(type.label)
                    .typography(.body)

                TextField(type.editPlaceholder, text: $socialMediaLink)
                    .fieldStyle(.primary, bottomPadding: 0)
                    .textInputAutocapitalization(.never)
                    .onChange(of: socialMediaLink) { validateInput($0) }

                Spacer()
            }
            .padding()
            .toolbar {
                Toolbars.editProfileToolbar(type.title, onSave: onSaveAction, isDisabled: !isValid, dismiss: dismiss)
            }
        }
        .presentationDetents([.fraction(0.5)])
        .presentationDragIndicator(.visible)
    }

    private func onSaveAction() {
        if type == .website {
            socialMediaLink = ensureURLHasScheme(socialMediaLink) 
        }
        onSave()
    }

    private func validateInput(_ input: String) {
        if input.isEmpty {
            isValid = true
        } else if type == .website {
            let processedLink = ensureURLHasScheme(input)
            isValid = isValidURL(processedLink)
        } else {
            isValid = true
        }
    }

    private func ensureURLHasScheme(_ urlString: String) -> String {
        if urlString.lowercased().hasPrefix("http://") || urlString.lowercased().hasPrefix("https://") {
            return urlString
        }
        return "https://\(urlString)"
    }

    private func isValidURL(_ urlString: String) -> Bool {
        guard let url = URL(string: urlString) else { return false }
        return UIApplication.shared.canOpenURL(url)
    }
}
