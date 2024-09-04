import SwiftUI
struct UserProfileImagePickerButton: View {
    var imageType: UserProfileImageType
    var label: String
    var onChange: (ImageInput) -> Void

    var body: some View {
        ImagePicker(
            onChange: { inputs in
                if let input = inputs.first {
                    onChange(input)
                }
            },
            featureName: imageType == .cover ? "profile" : "user-profile",
            access: .protected,
            maxSelectionCount: 1,
            label: AnyView(HStack {
                Image(systemName: imageType == .cover ? "photo.badge.plus" : "person.crop.circle.fill")
                Text(label)
            })
        )
    }
}


enum UserProfileImageType {
    case cover, profile
}
