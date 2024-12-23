import SwiftUI
import Kingfisher

struct ChallengeJournalTask: View {
    var parentId: String
    var question: String?
    var isReadOnly: Bool
    var onCreate: () -> Void
    @State private var viewModel: ListJournalModel
    @State private var isPrivacyModalPresented: Bool = false
    
    init(parentId: String, question: String?, isReadOnly: Bool, onCreate: @escaping () -> Void) {
        self.parentId = parentId
        self.question = question
        self.isReadOnly = isReadOnly
        self.onCreate = onCreate
        _viewModel = State(initialValue: ListJournalModel(source: .challengeTask, parentId: parentId))
    }
    
    var body: some View {
        @Bindable var viewModel = viewModel

        VStack(alignment: .leading, spacing: 8) {
            if viewModel.isLoading {
                ProgressView()
            }
            
            if !viewModel.journals.isEmpty {
                ForEach($viewModel.journals) { $journal in
                    NavigationLink(destination: JournalDetail(journal: $journal, viewModel: viewModel)) {
                        JournalCard(journal: $journal, showTypeChip: false)
                            .applyListRowStyling()
                            .task {
                                if journal == viewModel.journals.last {
                                    await viewModel.loadMore()
                                }
                            }
                    }
                    .buttonStyle(.plain)
                }
            }
            
            if !isReadOnly {
                NavigationLink(
                    destination: JournalCreate(
                        viewModel: viewModel,
                        isPromptSelectable: false,
                        label: question,
                        onCreate: {
                            UserDefaults.standard.set(true, forKey: "refetch-journal")
                            onCreate()
                        }
                    )
                    .toolbar {
                        Toolbars.journalCreateToolbar(title: "Create Entry", isPrivacyModalPresented: $isPrivacyModalPresented)
                    }
                )
                {
                    Text("Write Journal Entry")
                }
                .buttonStyle(.primary)
            }
        }
        .onFirstAppear {
            Task {
                await viewModel.search()
            }
        }
        .onAppear {
            Task {
                await viewModel.refetchIfNeeded()                
            }
        }
        .environment(viewModel)
    }
}
