import SwiftUI

struct EventBottomBar: View {
    @State private var isNotesModalPresented: Bool = false
    @Environment(EventViewModel.self) var viewModel

    var body: some View {
        VStack {
            eventStartCountdownView
            actionButtonsView
        }
    }

    @ViewBuilder
    private var eventStartCountdownView: some View {
        if let event = viewModel.event,let startTime = event.startTime , event.liveState == .upcoming  {
            let timeToUnlock = startTime.foundationDate.timeIntervalSince(Date())
            if timeToUnlock > 0 && timeToUnlock < 3600  {
                HStack {
                    Spacer()
                    HStack {
                        Text("Event starts in")
                        TimerView(secondsToStart: Int(timeToUnlock))
                    }
                    .typography(.body)
                    .italic()
                    .foregroundStyle(.white)
                    .padding(4)
                    Spacer()
                }
                .background(Color.black)
                .frame(maxWidth: .infinity)
            }
        }
    }

    @ViewBuilder
    private var actionButtonsView: some View {
        HStack {
            HStack {
                Spacer()
                shareButton
                notesButton
                Spacer()
            }
            Spacer()
            EventCTA()
        }
        .padding(.top, 12)
        .background(Color(UIColor.systemBackground))
        .padding(12)
    }

    @ViewBuilder
    private var shareButton: some View {
        VStack {
            ShareButton(url: viewModel.event?.shareUrl ?? ShareUrls.event, title: "Event")
            Text("Share")
                .typography(.bodySmall)
        }
        .foregroundColor(.textPrimary)
        .padding(.trailing, 36)
    }

    @ViewBuilder
    private var notesButton: some View {
        Button(action: {
            isNotesModalPresented = true
        }) {
            VStack {
                Image(systemName: "square.and.pencil")
                    .padding(.bottom, 2)
                Text("Notes")
                    .typography(.bodySmall)
            }
        }
        .foregroundColor(.textPrimary)
        .sheet(isPresented: $isNotesModalPresented) {
            if let entityId = viewModel.event?.id {
                MediaNoteView(parentId: entityId, parentType: .entity , entityType: .event) { _ in }
                    .presentationDragIndicator(.visible)
                    .padding(.top, 32)
            } else {
                ProgressView()
            }
        }
    }
}
