import SwiftUI
import Amplify

@Observable
class ListJournalModel {
    var journals: [Journal] = []
    var isLoading: Bool = false

    var query: String = ""
    var selectedJournalType: JournalType? = nil
    var isLoadingMore: Bool = false
    var growthCoin: GrowthCoinTransaction?
    var parentId: String?

    @ObservationIgnored
    private var currentFrom: Int = 0
    @ObservationIgnored
    private var pageSize: Int = 10
    @ObservationIgnored
    private var isFetching: Bool = false
    @ObservationIgnored
    var hasMoreData: Bool = true
    @ObservationIgnored
    private var nextToken: String? = nil
    @ObservationIgnored
    private var source: JournalViewSource
    
    init(source: JournalViewSource, parentId: String? = nil, pageSize: Int  = 10){
        self.source = source
        self.parentId = parentId
        self.pageSize = pageSize
    }

    @MainActor
    private func resetState() {
        self.journals = []
        self.currentFrom = 0
        self.hasMoreData = true
        self.isLoading = true
        self.nextToken = nil
    }

    @MainActor
    func search() async {
        resetState()
        await loadMore()
    }

    @MainActor
    func loadMore() async {
        guard !isFetching && hasMoreData else { return }
        isFetching = true
        isLoadingMore = true

        if let parentId {
            let response = await GrowthDayAPI.query(request: .listJournalByParentId(parentId: parentId, sortDirection: "DESC", limit: pageSize, nextToken: self.nextToken))

            await MainActor.run {
                if let response {
                    self.journals.append(contentsOf: response.items)
                    self.nextToken = response.nextToken
                    self.hasMoreData = response.nextToken != nil
                    self.currentFrom += response.items.count
                } else {
                    self.hasMoreData = false
                }
            }
        } else if !query.trimmingCharacters(in: .whitespaces).isEmpty || selectedJournalType != nil {
            // Use searchJournals query when query is not empty
            let journalTypes = selectedJournalType.map { [$0.rawValue] }
            let response = await GrowthDayAPI.query(request: .searchJournals(query: query, journalType: journalTypes, from: currentFrom, size: pageSize))

            await MainActor.run {
                if let journals = response {
                    self.journals.append(contentsOf: journals)
                    self.hasMoreData = journals.count == self.pageSize
                    self.currentFrom += journals.count
                } else {
                    self.hasMoreData = false
                }
            }

        } else {
            // Use listJournalByOwner query when no query or journalType is selected
            let response = await GrowthDayAPI.query(request: .listJournalByOwner(sortDirection: "DESC", limit: pageSize, nextToken: self.nextToken))

            await MainActor.run {
                if let response {
                    self.journals.append(contentsOf: response.items)
                    self.nextToken = response.nextToken
                    self.hasMoreData = response.nextToken != nil
                    self.currentFrom += response.items.count
                } else {
                    self.hasMoreData = false
                }
            }
        }

        self.isLoading = false
        self.isLoadingMore = false
        self.isFetching = false
    }

    @MainActor
    func delete(journal: Journal) {
        guard let index = journals.firstIndex(where: { $0.id == journal.id }) else {
            print("Journal not found in list requested for deletion: \(journal.id)")
            performDelete(journal)
            return
        }

        // Optimistically remove the journal from the list
        let removedJournal = journals.remove(at: index)
        performDelete(journal, index: index, removedJournal: removedJournal)
        
        UserDefaults.standard.set(source.rawValue, forKey: "refetch-journal")
    }

    @MainActor
    private func performDelete(_ journal: Journal, index: Int? = nil, removedJournal: Journal? = nil) {
        Task {
            let response = await GrowthDayAPI.mutate(request: .delete(journal, authMode: .amazonCognitoUserPools))
            await MainActor.run {
                if let index = index, let removedJournal = removedJournal, response == nil {
                    // Undo the optimistic update if the deletion fails
                    self.journals.insert(removedJournal, at: index)
                    print("Failed to delete journal: \(journal.id). Re-inserting into list.")
                }
            }
        }
    }

    @MainActor
    func update(journal: Journal) async {
        guard let index = journals.firstIndex(where: { $0.id == journal.id }) else {
            print("Journal not found in list requested for update: \(journal.id)")
            await performUpdate(journal)
            return
        }

        // Optimistically update the journal in the list
        let originalJournal = journals[index]
        journals[index] = journal
        await performUpdate(journal, index: index, originalJournal: originalJournal)
        UserDefaults.standard.set(source.rawValue, forKey: "refetch-journal")
    }

    @MainActor
    private func performUpdate(_ journal: Journal, index: Int? = nil, originalJournal: Journal? = nil) async {
        var _journal = journal
        _journal.owner = nil

        let response = await GrowthDayAPI.mutate(request: .update(_journal, authMode: .amazonCognitoUserPools))
        guard let index, let originalJournal else { return }

        await MainActor.run {
            if let response {
                self.journals[index] = response
            } else {
                // Undo the optimistic update if the update fails
                self.journals[index] = originalJournal
            }
        }
    }

    @MainActor
    func create(journal: Journal) async {
        var journalEntry = journal
        if let parentId {
            journalEntry.parentId = parentId
        }

        let response = await GrowthDayAPI.mutate(request: .create(journalEntry, authMode: .amazonCognitoUserPools))

        if selectedJournalType == nil || selectedJournalType == response?.journalType,
           let newJournal = response {
            await MainActor.run {
                self.journals.insert(newJournal, at: 0)
            }
        }
        UserDefaults.standard.set(source.rawValue, forKey: "refetch-journal")

        // Create Growth Coin Transaction
        let coinTransaction = await GrowthCoinModel.createTransaction(
            coinsAdded: 1,
            source: .journal,
            sourceEvent: .journalCreated
        )

        if let coinTransaction {
            await MainActor.run {
                self.growthCoin = coinTransaction
            }
        }
    }
    
    @MainActor
    func refetchIfNeeded() async {
        if let refetchJournalRawValue = UserDefaults.standard.string(forKey: "refetch-journal"),
           let refetchJournal = JournalViewSource(rawValue: refetchJournalRawValue),
           refetchJournal != source {
            await search()
            UserDefaults.standard.removeObject(forKey: "refetch-journal")
        }
    }
}

extension Journal: Identifiable, Hashable {
    public func hash(into hasher: inout Hasher) {
        hasher.combine(id)
    }

    public static func == (lhs: Journal, rhs: Journal) -> Bool {
        return lhs.id == rhs.id
    }
}
extension Journal {
    var formattedDate: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "MMMM d, YYYY"
        let createdAt = self.datetime.foundationDate
        return formatter.string(from: createdAt)
    }

    var questions: [String] {
        if let customPrompts = self.customPrompts, !customPrompts.isEmpty {
            return customPrompts.compactMap { $0?.trimmingCharacters(in: .whitespaces) }
        } else if let promptQuestions = journalPromptQuestions[self.journalType] {
            return promptQuestions
        } else {
            return []
        }
    }

    var allowedImageCount: Int {
        return 10 - (self.images?.count ?? 0)
    }
}

extension JournalType: CaseIterable, Filterable {

    public static var allCases: [JournalType] {
        return [
            .morningMindset,
            .eveningReview,
            .growthPrompt,
            .weeklyReview,
            .monthlyReview,
            .custom
        ]
    }
    var text: String {
        switch self {
            case .morningMindset:
                return "Morning Mindset"
            case .eveningReview:
                return "Evening Review"
            case .growthPrompt:
                return "Growth Prompt"
            case .weeklyReview:
                return "Weekly Review"
            case .monthlyReview:
                return "Monthly Review"
            case .custom:
                return "Custom"
        }
    }

    var iconName: String? {
        switch self {
            case .morningMindset:
                return "sun.horizon.fill"
            case .eveningReview:
                return "moon.stars"
            case .growthPrompt:
                return "leaf"
            case .weeklyReview:
                return "calendar"
            case .monthlyReview:
                return "pencil"
            case .custom:
                return "slider.horizontal.3"
        }
    }
}

enum JournalViewSource: String {
    case listView
    case dashboardMindset
    case dashboardEveningReflection
    case challengeTask
}
