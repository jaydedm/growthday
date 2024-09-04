import SwiftUI

struct UserProfileOptionsSheet: View {

    var body: some View {
        VStack {
            // Cover Image Section
            UserProfileCoverImageUpdate()
            Divider()
                .padding(.vertical, 4)

            // Profile Image Section
            UserProfileImageUpdate()
            Divider()
                .padding(.vertical, 4)

            // Name Section
            UserProfileNameUpdate()
        }
        .presentationDetents([.fraction(0.3)])
        .presentationDragIndicator(.visible)
    }
}

