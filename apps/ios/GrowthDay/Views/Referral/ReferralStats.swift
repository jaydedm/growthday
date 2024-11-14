import SwiftUI

struct ReferralStats: View {
    @State private var earningsSummary: ReferralEarningsSummary?
    @State private var isLoading = true
    
    var body: some View {
        VStack {
            if isLoading {
                ProgressView()
                    .progressViewStyle(CircularProgressViewStyle())
                    .padding()
            } else if let summary = earningsSummary {
                summaryView(summary: summary)
            } else {
                emptyStateView()
            }
            Spacer()
        }
        .onAppear {
            Task {
                await loadEarningsSummary()
            }
        }
    }
    
    @ViewBuilder
    private func summaryView(summary: ReferralEarningsSummary) -> some View {
        List {
            Section(header: Text("Track the number of people who signed up for GrowthDay with your link and get Paid!")
                .typography(.body)
                .multilineTextAlignment(.center)
                .padding(.vertical, 10)
            ) {
                statView(title: "This month's rewards", value: formatCurrency(Double(summary.currentMonthEarnings)))
                statView(title: "Next payout", value: summary.nextPayDay.formattedAsDDMMM)
                statView(title: "Total rewards paid", value: formatCurrency(summary.totalEarningsPaid))
                statView(title: "Clicks", value: "\(summary.transactions.last?.customerCount ?? 0)")
                statView(title: "Total Leads", value: "\(summary.totalLeadsCount)")
                statView(title: "Paid Subscribers", value: "\(summary.transactions.reduce(0, { $0 + $1.customerCount }))")
            }
            Section(header: Text("Paid rewards")
                .typography(.heading6)
            ) {
                transactionView(transactions: summary.transactions)
            }
        }
        .listStyle(InsetGroupedListStyle())
        .padding(.bottom, 0)
    }
    
    @ViewBuilder
    private func statView(title: String, value: String) -> some View {
        HStack {
            Text(title)
                .typography(.body)
            Spacer()
            Text(value.isEmpty ? "-" : value)
                .typography(.heading4)
                .fontWeight(.bold)
        }
        .padding(.vertical, 5)
    }
    
    @ViewBuilder
    private func transactionView(transactions: [ReferralTransactionDetail]) -> some View {
        ForEach(transactions, id: \.transactionMonth.formattedAsMMMYYYY) { transaction in
            HStack {
                Text(transaction.transactionMonth.formattedAsMMMYYYY)
                Spacer()
                VStack(alignment: .leading) {
                    Text("Clicks:")+Text("\(transaction.visitorCount)")
                    Text("Leads :")+Text("\(transaction.leadsCount)")
                    Text("Buyers:")+Text("\(transaction.customerCount)")
                }
                Spacer()
                Text(formatCurrency(transaction.earnings))
            }
            .typography(.body)
            .foregroundColor(.primary)
            .padding(.vertical, 5)
        }
    }
    
    @ViewBuilder
    private func emptyStateView() -> some View {
        VStack {
            Text("Referral Rewards")
                .typography(.heading3)
                .padding(.bottom, 16)
            
            Text("Track the number of people who signed up for GrowthDay with your link and get paid!")
                .typography(.body)
                .foregroundColor(.textSecondary)
        }
        .multilineTextAlignment(.center)
        .padding(.horizontal, 20)
        .padding(.top)
    }
    
    private func loadEarningsSummary() async {
        earningsSummary = await GrowthDayAPI.query(request: .getReferralEarningsSummary())
        isLoading = false
    }
    
    private func formatCurrency(_ amount: Double?) -> String {
        guard let amount = amount else { return "$0.00" }
        return String(format: "$%.2f", amount)
    }
}

// Preview
struct ReferralStats_Previews: PreviewProvider {
    static var previews: some View {
        ReferralStats()
    }
}
