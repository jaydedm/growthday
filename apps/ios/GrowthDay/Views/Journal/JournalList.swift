import SwiftUI
import PopupView

struct JournalList: View {
    @Environment(ListJournalModel.self) var viewModel
    @Environment(GrowthCoinSnackbar.self) private var growthCoinSnackBar
    @State private var isPrivacyModalPresented: Bool = false

    var body: some View {
        ScrollView {
            journalCreationSection
            
            activitySection
            
            switch viewModel.loadingState {
            case .initializing:
                loadingSection
            case .loaded:
                journalListSection
            case .loading:
                journalListSection
                loadingSection
            case .empty:
                JournalEmptyState()
                    .padding(.top, 50)
                    .applyListRowStyling()
            default:
                JournalEmptyState()
                    .padding(.top, 50)
                    .applyListRowStyling()
            }
        }
        .refreshable {
            Task {
                await viewModel.search()
            }
        }
        .onChange(of: viewModel.growthCoin?.coinsAdded) {
            growthCoinSnackBar.title = "Journal Submitted"
            growthCoinSnackBar.transaction = viewModel.growthCoin

        }
        .background(.neutral100)
        .listStyle(.plain)
    }

    @ViewBuilder
    private var journalCreationSection: some View {
        Section {
          JournalCreatePlaceholder()
        }
        .padding(.bottom, 16)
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
            
            if !(viewModel.journals.isEmpty && viewModel.query.isEmpty) {
                JournalSearchBar()
            }
        }
        .applyListRowStyling()
        .padding(.horizontal, 16)
        .padding(.bottom, 16)
    }

    @ViewBuilder
    private var loadingSection: some View {
        skeletonCard
        skeletonCard
    }
    
    @ViewBuilder
    private var journalListSection: some View {
        @Bindable var viewModel = viewModel
        
        LazyVStack {
            Section {
                ForEach($viewModel.journals) { $journal in
                    NavigationLink(destination: JournalDetail(journal: $journal, viewModel: viewModel)) {
                        JournalCard(journal: $journal)
                            .padding(.bottom, 12)
                            .onFirstAppear {
                                if !viewModel.journals.isEmpty, journal == viewModel.journals.last {
                                    Task {
                                        await viewModel.loadMore()
                                    }
                                }
                            }
                    }
                    .buttonStyle(.plain)
                }
                .contentMargins(12, for: .scrollContent)
            }
            .padding(.horizontal, 16)
        }
    }

    @ViewBuilder
    private var skeletonCard: some View {
        HStack {
            VStack(alignment: .leading, spacing: 10) {
                SkeletonView(color: .neutral200)
                    .frame( width: 100, height: 12)
                    .cornerRadius(4)
                    .padding(.bottom, 16)
                    .padding(.top, 4)

                SkeletonView(color: .neutral200)
                    .frame(height: 20)
                    .cornerRadius(4)
                    .padding(.bottom, 4)

                SkeletonView(color: .neutral200)
                    .frame(height: 20)
                    .cornerRadius(4)
                Spacer()

            }
            .frame(height: 120)
            .padding()
            .background(Color(UIColor.systemBackground))
            .cornerRadius(8)
        }
        .applyListRowStyling()
        .padding(.horizontal, 16)
        .padding(.vertical, 4)
    }

    @ViewBuilder
    private var journalTypeMenu: some View {
        Menu {
            Button(action: {
                Task {
                    viewModel.selectedJournalType = nil
                    await viewModel.search()
                }
            }) {
                Text("All")
            }
            ForEach(JournalType.allCases, id: \.self) { type in
                Button(action: {
                    Task {
                        viewModel.selectedJournalType = type
                        await viewModel.search()
                    }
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
    @Environment(ListJournalModel.self) var viewModel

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
                .typography(.subHeading1)
                .foregroundColor(.textPrimary)
                .padding(.top)
            if isInitialEmptyState {
                Text("Fill this space with your private observations.")
                    .typography(.subHeading1)
                    .foregroundColor(.textSecondary)
                    .padding(.top, 2)
                    .multilineTextAlignment(.center)
            }
        }
        .padding(.bottom, 16)
        .frame(maxWidth: .infinity)
    }
}
