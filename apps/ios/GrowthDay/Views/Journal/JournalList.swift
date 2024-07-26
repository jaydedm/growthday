import SwiftUI

struct JournalList: View {
    @Environment(SearchJournalModel.self) var viewModel

    var body: some View {
        @Bindable var viewModel = viewModel
        List {
            journalCreationSection
            activitySection
            if viewModel.isLoading {
                loadingSection
            } else if viewModel.journals.isEmpty {
                JournalEmptyState()
                    .padding(.top, 50)
                    .applyListRowStyling()
            } else {
                ForEach($viewModel.journals) { $journal in
                    JournalCard(journal: $journal)
                        .applyListRowStyling()
                        .onAppear {
                            if journal == viewModel.journals.last {
                                viewModel.loadMore()
                            }
                        }
                }
                if viewModel.isLoadingMore {
                    loadingSection
                }
               
            }
        }
        .refreshable {
            viewModel.search()
        }
        .listStyle(PlainListStyle())
        .padding(.top)
        .background(Color.backgroundSecondary)
    }

    @ViewBuilder
    private var journalCreationSection: some View {
        Section {
            ZStack {
                JournalCreatePlaceholder()
                NavigationLink(destination: JournalCreate(viewModel: viewModel)) {
                    EmptyView()
                }
                .opacity(0)
            }
        }
        .applyListRowStyling()
    }

    @ViewBuilder
    private var activitySection: some View {
        Section {
            HStack {
                Text("Activity")
                    .font(.headline)
                Spacer()
                journalTypeMenu
            }
            .padding([.leading, .trailing])
            JournalSearchBar()
        }
        .applyListRowStyling()
    }

    @ViewBuilder
    private var loadingSection: some View {
        HStack {
            Spacer()
            ProgressView()
                .padding(.top, 50)
            Spacer()
        }
        .applyListRowStyling()
    }

   

    @ViewBuilder
    private var journalTypeMenu: some View {
        Menu {
            Button(action: {
                viewModel.selectedJournalType = nil
                viewModel.search()
            }) {
                Text("All")
            }
            ForEach(JournalType.allCases, id: \.self) { type in
                Button(action: {
                    viewModel.selectedJournalType = type
                    viewModel.search()
                }) {
                    Text(type.text)
                }
            }
        } label: {
            HStack {
                Text(viewModel.selectedJournalType?.text ?? "All")
                    .foregroundColor(.textPrimary)
                Image(systemName: "chevron.down")
                    .foregroundStyle(Color.primary)
            }
        }
    }
}

extension View {
    func applyListRowStyling() -> some View {
        self
            .listRowSeparator(.hidden)
            .listRowInsets(EdgeInsets())
            .listRowBackground(Color.clear)
    }
}

struct JournalEmptyState: View {
    @Environment(SearchJournalModel.self) var viewModel

    private var isInitialEmptyState: Bool {
        return viewModel.query == "" && viewModel.selectedJournalType == nil
    }

    var body: some View {
        VStack(alignment: .center) {
            Image("JournalEmptyState")
                .resizable()
                .scaledToFit()
                .frame(height: 100)
            Text(isInitialEmptyState ? "Ready to reflect?" : "No Results")
                .typography(.heading4)
                .padding(.top)
            if isInitialEmptyState {
                Text("Fill this space with your private observations.")
                    .typography(.subHeading1)
                    .foregroundColor(.gray)
                    .padding(.top, 2)
                    .multilineTextAlignment(.center)
            }
        }
        .padding(.bottom, 16)
        .frame(maxWidth: .infinity)
    }
}
