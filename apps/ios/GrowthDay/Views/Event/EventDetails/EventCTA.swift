import SwiftUI

struct EventCTA: View {
    @State private var isNotesModalPresented: Bool = false
    @Environment(EventViewModel.self) var viewModel
    @Environment(UserProfileViewModel.self) var userProfileViewModel

    @State var isGuidelinesModelPresented = false
    @State var isAttendingViewModelPresented = false
    @Environment(MediaPlayerModel.self) private var player

    var body: some View {
        if let event = viewModel.event {
            HStack {
                switch event.liveState {
                case .upcoming:
                    if viewModel.eventRSPV == nil {
                        actionButton(title: "RSVP") {
                            Task {
                                await viewModel.createEventRsvp()
                                isAttendingViewModelPresented = true
                            }
                        }
                        .locked([.mastery], for: .eventRSVP)
                    } else {
                        actionButton(title: "Join Live", disabled: true) {}
                    }
                case .live:
                    actionButton(title: "Join Live") {
                        Task {
                            viewModel.isLoading = true
                            await event.action(context: SearchContext(player: player))
                            viewModel.isLoading = false

                        }
                    }
                case .onDemand:
                    actionButton(title: "Watch") {
                        Task {
                            viewModel.isLoading = true
                            await event.action(context: SearchContext(player: player))
                            viewModel.isLoading = false

                        }
                    }
                case .ended:
                    EmptyView()
                default:
                    EmptyView()
                }

            }
            .sheet(isPresented: $isAttendingViewModelPresented) {
                AttendingEventView(event: event, onClose: {
                    isAttendingViewModelPresented = false
                })
                .presentationDragIndicator(.visible)
                .presentationDetents([.fraction(0.6)])
                .padding()
            }
        }
    }

    private func actionButton(title: String, disabled: Bool = false, action: @escaping () -> Void) -> some View {
        Button(title, action: {
            Task { action() }
        })
        .buttonStyle(.primary, isDisabled: disabled || viewModel.rsvpLoading)
        .disabled( disabled || viewModel.rsvpLoading)
    }

}
