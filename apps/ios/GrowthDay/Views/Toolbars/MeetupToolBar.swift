import SwiftUI

extension Toolbars {
    @ToolbarContentBuilder
    static func MeetupToolBar(isOptionsModalPresented: Binding<Bool>, dismiss: DismissAction) -> some ToolbarContent {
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
            MeetupToolbarActions(isOptionsModalPresented: isOptionsModalPresented)

        }
    }
}
struct MeetupToolbarActions: View {
    @Binding var isOptionsModalPresented: Bool

    var body: some View {
        Button {
            isOptionsModalPresented.toggle()
        } label: {
            Image(systemName: "ellipsis")
                .font(.system(size: 14))
                .padding(12)
                .foregroundColor(.white)
                .background(.black.opacity(0.3))
                .clipShape(Circle())
        }
    }
}
