import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func userProfileToolbar(isEditModalPresented: Binding<Bool>, dismiss: DismissAction) -> some ToolbarContent {
        ToolbarItem(placement: .topBarLeading) {
            Button {
                dismiss()
            } label: {
                Image(systemName: "chevron.left")
                    .imageScale(.large)
                    .padding(8)
                    .foregroundColor(.white)
                    .background(.black.opacity(0.3))
                    .clipShape(Circle())
            }
            .navigationBarBackButtonHidden()
        }
        ToolbarItem(placement: .topBarTrailing) {
            UserProfileToolbarActions(isEditModalPresented: isEditModalPresented)

        }
    }
}
struct UserProfileToolbarActions: View {
    @Binding var isEditModalPresented: Bool

    var body: some View {
        Button {
            isEditModalPresented.toggle()
        } label: {
            Image(systemName: "pencil")
                .font(.system(size: 14))
                .padding(8)
                .foregroundColor(.white)
                .background(.black.opacity(0.3))
                .clipShape(Circle())
        }
    }
}
