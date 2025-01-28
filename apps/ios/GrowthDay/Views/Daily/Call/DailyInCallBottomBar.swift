import SwiftUI

struct DailyInCallBottomBar: View {
    @Environment(DailyCallViewModel.self) private var model

    @State var isOptionModalPresented = false
    @State private var isCommentsModalPresented: Bool = false
    @State private var isNotesModalPresented: Bool = false

    var duration: Int?
    var body: some View {

        HStack(alignment: .center, spacing: 12) {
            Spacer()
            CameraControlsView()
            MicControlsView()
            Button {
                isCommentsModalPresented = true

            } label: {
                Image(systemName: "bubble")
                    .font(.system(size: 24))
                    .foregroundStyle(Color.neutral900)

            }
            .frame(width: 48, height: 48)
            .background(Color.neutral50)
            .cornerRadius(8)
            .sheet(isPresented: $isCommentsModalPresented) {
                if let entityId = model.entity?.id ?? model.meetup?.id {
                    ChatListView(entityId: entityId)
                        .presentationDragIndicator(.visible)
                        .padding(.top, 16)
                } else {
                    ProgressView().padding(.top, 40)
                }
            }

            Button {
                isNotesModalPresented = true
            } label: {
                Image(systemName: "square.and.pencil")
                    .font(.system(size: 24))
                    .foregroundStyle(Color.neutral900)

            }
            .frame(width: 48, height: 48)
            .background(Color.neutral50)
            .cornerRadius(8)
            .sheet(isPresented: $isNotesModalPresented) {
                if let entity = model.entity {
                    MediaNoteView(parentId: entity.id, parentType: .entity, entityType: entity.entityType) { _ in }
                        .presentationDragIndicator(.visible)
                        .padding(.top, 32)
                } else if let meetup = model.meetup {
                    MediaNoteView(parentId: meetup.id, parentType: .meetup) { _ in }
                        .presentationDragIndicator(.visible)
                        .padding(.top, 32)
                } else {
                    ProgressView()
                }
            }

            Button {
                isOptionModalPresented = true
            } label: {
                Image(systemName: "ellipsis")
                    .font(.system(size: 24))
                    .foregroundStyle(Color.neutral900)
                    .rotationEffect(.degrees(-90))
            }
            .frame(width: 48, height: 48)
            .background(Color.neutral50)
            .cornerRadius(8)
            .sheet(isPresented: $isOptionModalPresented) {
                VStack {
                    DailyCallOptions()
                }
                .presentationDetents([.fraction(0.4)])
                .presentationDragIndicator(.visible)
            }
            Spacer()

        }
        .padding(.horizontal, 32)
        .padding(.bottom, 16)

    }
}
