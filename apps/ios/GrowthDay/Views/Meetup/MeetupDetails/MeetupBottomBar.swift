import SwiftUI

struct MeetupBottomBar: View {
    @State private var isNotesModalPresented: Bool = false
    @Environment(MeetupViewModel.self) var viewModel

    var body: some View {
        VStack {
            meetupStartCountdownView
            actionButtonsView
        }
    }

    @ViewBuilder
    private var meetupStartCountdownView: some View {
        if let meetup = viewModel.meetup, meetup.liveState != .ended && meetup.liveState != .canceled {
            let timeToUnlock = meetup.startTime.foundationDate.timeIntervalSince(Date())
            if meetup.liveState == .upcoming && timeToUnlock > 0 && timeToUnlock < 3600  {
                HStack {
                    Spacer()
                    HStack {
                        Text("Meetup starts in")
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
            MeetupCTA()
        }
        .padding(12)
    }

    @ViewBuilder
    private var shareButton: some View {
        VStack {
            ShareButton(url: viewModel.meetup?.shareUrl ?? ShareUrls.meetup, title: "Meetup")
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
            if let entityId = viewModel.meetup?.id {
                MediaNoteView(parentId: entityId, parentType: .meetup) { _ in }
                    .presentationDragIndicator(.visible)
                    .padding(.top, 32)
            } else {
                ProgressView()
            }
        }
    }
}
