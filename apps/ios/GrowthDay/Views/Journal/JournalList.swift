import SwiftUI

struct JournalList: View {
    @EnvironmentObject var viewModel: SearchJournalModel
    
    var body: some View {
        VStack(alignment: .leading) {
            HStack {
                Text("Activity")
                    .font(.headline)
                Spacer()
                Menu {
                    Button(action: {
                        // Action for selecting all journal types
                        viewModel.selectedJournalType = nil
                        viewModel.search()  // Reset and fetch all journals
                    }) {
                        Text("All")
                    }
                    ForEach(JournalType.allCases, id: \.self) { type in
                        Button(action: {
                            // Action for selecting a specific journal type
                            viewModel.selectedJournalType = type
                            viewModel.search()  // Reset and fetch specific journal type
                        }) {
                            Text(type.displayName)
                        }
                    }
                } label: {
                    HStack {
                        Text(viewModel.selectedJournalType?.displayName ?? "All")
                            .foregroundColor(.black)
                        Image(systemName: "chevron.down").foregroundStyle(Color.primary)
                    }
                }
            }
            .padding([.leading, .trailing])
            
            // Search bar
            JournalSearchBar()
            if viewModel.isLoading {
                HStack {
                    Spacer()
                    ProgressView()
                        .padding(.top, 50)
                    Spacer()
                }
            } else if viewModel.journals.isEmpty {
                JournalEmptyState()
                    .padding(.top, 50)
            } else {
                ScrollView {
                    LazyVStack {
                        ForEach(viewModel.journals) { journal in
                            JournalCard(journal: journal)
                                .onAppear {
                                    if journal == viewModel.journals.last {
                                        viewModel.loadMore()
                                    }
                                }
                        }
                        
                        if viewModel.isLoadingMore {
                            ProgressView()
                                .padding()
                        }
                    }
                }
                .frame(maxHeight: .infinity)
            }
            Spacer()
        }
        .padding(.top)
    }
}


struct JournalEmptyState: View {
    @EnvironmentObject var viewModel: SearchJournalModel
    
    private var isInitialEmptyState: Bool {
        return viewModel.query == "" &&
        viewModel.selectedJournalType == nil
    }
    var body: some View {
        VStack( alignment: HorizontalAlignment.center) {
            Image("JournalEmptyState")
                .resizable()
                .scaledToFit()
                .frame(height: 160)
            Text(isInitialEmptyState ? "Ready to reflect?" : "No Results")
                .typography(.heading4)
                .padding(.top)
            if isInitialEmptyState{
                Text("Fill this space with your private observations.")
                    .typography(.subHeading1)
                    .foregroundColor(.gray)
                    .padding(.top,8)
                .multilineTextAlignment(.center)}
        }                .frame(maxWidth: .infinity)
        
    }
}
