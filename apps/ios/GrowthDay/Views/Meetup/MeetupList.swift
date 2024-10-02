import SwiftUI
import Amplify

struct MeetupList: View {
    @State private var viewModel = MeetupListViewModel()
    @State var meetupTabs: [any Filterable] = MeetupListTabs.allCases
    let width = UIScreen.main.bounds.width - 32
    
    
    var body: some View {
        List {
            FilterBar(selectedItem: $viewModel.selectedTab, filterItems: $meetupTabs)
                .padding(.bottom, 8)
            
            if viewModel.isLoading {
                loadingState
            } else if viewModel.meetupItems.isEmpty {
                emptyState
            } else {
                ForEach(viewModel.meetupItems) { meetup in
                    MeetupCard(item: meetup)
                        .onAppear {
                            if meetup == viewModel.meetupItems.last && viewModel.hasNextPage {
                                Task {
                                    await viewModel.fetchNextPage()
                                }
                            }
                        }
                        .padding(.bottom, 8)
                }
            }
        }
        .refreshable {
            await viewModel.loadMeetups()
        }
        .listStyle(.plain)
        .background(.neutral100)
        .onFirstAppear {
            Task {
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

