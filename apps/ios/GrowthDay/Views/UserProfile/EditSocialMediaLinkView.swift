import SwiftUI

struct EditSocialMediaLinkView: View {
    @Binding var socialMediaLink: String
    @Environment(\.dismiss) private var dismiss
    var type: SocialMediaType
    var onSave: () -> Void

    var body: some View {
        NavigationView {
            VStack(alignment: .leading) {

                Text(type.label)
                    .typography(.body)

                TextField(type.editPlaceholder, text: $socialMediaLink)
                    .fieldStyle(.primary, bottomPadding: 0)
                    .textInputAutocapitalization(.never)
                Spacer()
            }
            .padding()
            .toolbar {
                Toolbars.editProfileToolbar(type.title, onSave: onSave, dismiss: dismiss)
            }
        }
        .presentationDetents([.fraction(0.5)])
        .presentationDragIndicator(.visible)
    }

}
