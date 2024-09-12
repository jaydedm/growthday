import SwiftUI
import RevenueCat

struct BillingScreen: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(SubscriptionPlan.self) private var subscriptionPlan
    
    var body: some View {
        ScrollView {
            HStack {
                VStack(alignment: .leading) {
                    Text("Plan Info")
                        .typography(.heading4)
                        .padding(.vertical, 16)
                    HStack(alignment: .top) {
                        VStack(alignment: .leading) {
                            Text("Subscription Plan")
                                .typography(.subHeading1)
                            Text(subscriptionPlan.name)
                        }
                        .padding(.bottom, 16)
                        
                        Spacer()
                        
                        NavigationLink("Change") {
                            Text("implement this later")
                        }
                        .buttonStyle(.inline)
                    }
                    
                    if let paymentAmount = subscriptionPlan.localizedPrice {
                        Text("Price")
                            .typography(.subHeading1)
                        Text(paymentAmount)
                            .padding(.bottom, 16)
                    }
                    
                    if let nextPaymentDate = subscriptionPlan.nextPayment {
                        Text("Next Payment Date")
                            .typography(.subHeading1)
                        Text(nextPaymentDate)
                            .padding(.bottom, 16)
                    }
                }
                .padding(.horizontal, 16)
                
                Spacer()
            }
            .toolbar {
                Toolbars.basic("Membership and Billing", dismiss: dismiss)
            }
        }
        NavigationLink("Cancel Subscription") {
            Text("implement this later")
        }
        .padding(.bottom, 16)
        .foregroundStyle(.red)
    }
}

#Preview {
    NavigationStack {
        BillingScreen()
            .environment(SubscriptionPlan())
    }
}
