import SwiftUI
import Amplify

struct MeetupList: View {
    @State private var viewModel = MeetupListViewModel()
    @State var meetupTabs: [any Filterable] = MeetupListTabs.allCases
    let width = UIScreen.main.bounds.width - 32
    @Environment(UserProfileViewModel.self) var userProfileViewModel

    var body: some View {
        ScrollView {
            FilterBar(selectedItem: $viewModel.selectedTab, filterItems: $meetupTabs)
                .padding(.bottom, 8)
            
            switch viewModel.loadingState {
            case .initializing:
                loadingState
            case .loading:
                loadingState
            case .loaded:
                LazyVStack {
                    ForEach(viewModel.meetupItems) { meetup in
                        MeetupCard(item: meetup, going: viewModel.goingMeetupIds.contains(meetup.id))
                            .padding(.bottom, 8)
                            .onFirstAppear {
                                if let lastMeetupId = viewModel.meetupItems.last?.id {
                                    if lastMeetupId == meetup.id {
                                        Task {
                                            await viewModel.loadMeetups()
                                        }
                                    }
                                    
                                }
                            }
                            .swipeActions {
                                if  meetup.liveState == .upcoming  && !viewModel.goingMeetupIds.contains(meetup.id) {
                                    Button("RSVP") {
                                        Task {
                                            if let owner = userProfileViewModel.userProfile?.owner, let publicProfileId = userProfileViewModel.userProfile?.publicProfileId {
                                                await viewModel.createMeetupRSVP(meetup: meetup, owner: owner, publicProfileId: publicProfileId)
                                            }
                                            
                                        }
                                    }
                                    .tint(.blue)
                                }
                            }
                            .padding(.horizontal, 20)
                    }
                }
            case .empty:
                emptyState
            case .error:
                emptyState
            }
        }
        .sheet(isPresented: Binding(get: { viewModel.rsvpMeetup != nil }, set: {_ in
            viewModel.rsvpMeetup = nil
        })) {
            if let meetup = viewModel.rsvpMeetup {
                AttendingMeetupView(meetup: meetup, onClose: {
                    viewModel.rsvpMeetup = nil
                })
                .presentationDragIndicator(.visible)
                .presentationDetents([.fraction(0.6)])
                .padding()
            }
        }
        .refreshable {
            await viewModel.search()
        }
        .onAppear {
            Task {
                await viewModel.search()
            }
        }
        .listStyle(.plain)
        .onFirstAppear {
            Task {
                if let owner = userProfileViewModel.userProfile?.owner {
                    viewModel.owner = owner
                }
                await viewModel.loadMeetups()
            }
        }
    }
    @ViewBuilder
    private var loadingState: some View {
        VStack(alignment: .center, spacing: 10) {
            ForEach(0..<3) { _ in
                SkeletonView(color: .neutral200)
                    .frame(width: width, height: width * 0.35)
                    .padding(.bottom, 12)
            }
        }
    }

    @ViewBuilder
    private var emptyState: some View {
        VStack(alignment: .center, spacing: 8) {
            Text("No meetups found")
                .typography(.subHeading1)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical)
    }

}
