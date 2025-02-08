import SwiftUI
import SwiftData
import Amplify
import Kingfisher

struct MindsetJournalCard: View {
    @Query var cards: [DashboardCardItemModel]
    @Environment(GrowthLoop.self) private var growthLoop
    @State private var listJournalModel: ListJournalModel?
    @State private var response: String?
    @State private var journal: Journal?
    var status: StreakIndicatorStatus

    init(status: StreakIndicatorStatus?) {
        let order = GrowthLoopStep.morningMindset.order
        let filter = #Predicate<DashboardCardItemModel> { $0.order == order }

        self.status = status ?? .inComplete
        _cards = Query(filter: filter)
    }

    var body: some View {
        NavigationLink(
            destination: {
                DashboardJournalScreen(
                    step: .morningMindset,
                    status: status,
                    onComplete: nil
                )
                .environment(listJournalModel)
            }
        ) {
            HStack {
                VStack(alignment: .leading) {
                    Text("Today's Mindset")
                        .typography(.heading5)
                        .fontWeight(.regular)
                        .foregroundStyle(.black.opacity(0.87))

                    if status != .complete {
                        Text("Fill out today's prompt")
                            .multilineTextAlignment(.leading)
                            .typography(.bodySmall)
                            .foregroundStyle(.black.opacity(0.6))

                        Spacer()
                    } else {
                        Text("Off to a great start!")
                            .multilineTextAlignment(.leading)
                            .typography(.bodySmall)
                            .foregroundStyle(.black.opacity(0.6))

                        Spacer()

                        if let response {
                            RichTextReaderView(Binding(get: { response }, set: { _ in }))
                                .foregroundStyle(.black.opacity(0.87))
                                .multilineTextAlignment(.leading)
                                .lineLimit(2)
                                .truncationMode(.tail)
                                .padding(8)
                                .background {
                                    RoundedRectangle(cornerRadius: 12)
                                        .fill(.ultraThinMaterial)
                                }
                        }
                    }
                }

                Spacer()
            }
            .frame(maxWidth: .infinity)
            .frame(height: 123)
            .padding()
            .background {
                Image("dashboard_journal")
                    .resizable()
                    .aspectRatio(contentMode: .fill)
            }
            .cornerRadius(12)
            .onChange(of: listJournalModel?.journals) {
                if let responses = listJournalModel?.journals.first?.responses {
                    self.response = responses[0]
                    self.journal = listJournalModel?.journals[0]
                    if response != nil && growthLoop.completionStatus[.morningMindset] != .complete {
                        growthLoop.complete(.morningMindset)
                    }
                }
            }
            .onChange(of: cards) {
                let parentId = "dashboard#\(Date().formattedAsYYYYMMDD)#\(cards.first?.id ?? "")"
                listJournalModel = ListJournalModel(source: .dashboardMindset, parentId: parentId)
                Task {
                    await listJournalModel?.search()
                }
            }
            .task {
                await listJournalModel?.refetchIfNeeded()
                if let responses = listJournalModel?.journals.first?.responses {
                    self.response = responses[0]
                    self.journal = listJournalModel?.journals[0]
                    if response != nil && growthLoop.completionStatus[.morningMindset] != .complete {
                        growthLoop.complete(.morningMindset)
                    }
                }
            }
        }
        .padding(.bottom, 20)
        .id(DeepLinks.morningMindset.rawValue)
    }
}
