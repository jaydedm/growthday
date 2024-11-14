import SwiftUI
import Kingfisher
import Amplify


struct CommunityFeedEntityDetails: View {
    var item: CommunityItem
    var navigateToEntity: () -> Void
    
    @State private var image: URL?
    var body: some View {
        if let entityInfo = item.entityInfo{
            HStack{
                switch( entityInfo.entityType){
                case "CHALLENGE", "CHALLENGE_TASK_ITEM", "CHALLENGE_TASK_JOURNAL", "CHALLENGE_TASK_SHARE" :
                    challengeCard(entityInfo: entityInfo)
                case "DAILYFIRE":
                    dailyFireCard(entityInfo: entityInfo)
                default:
                    mediaCard(entityInfo: entityInfo)
                    
                }
            }
            .frame(maxWidth: .infinity)
            .onTapGesture {
                navigateToEntity()
            }
            .contentShape(Rectangle())
        }
        
    }
    
    private func challengeCard(entityInfo: CommunityItemEntityInfo) -> some View{
        HStack(alignment: .center) {
            if let title = entityInfo.title{
                Text(title)
                    .typography(.heading5)
                    .lineLimit(2)
                    .foregroundColor(.textPrimary)
                    .multilineTextAlignment(.leading)
                Spacer()
            }
        }
        .padding(12)
    }
    
    private func mediaCard(entityInfo: CommunityItemEntityInfo) -> some View{
        HStack(alignment: .center) {
            
            if let image = image {
                KFImage(image)
                    .resizable()
                    .placeholder {
                        SkeletonImageView()
                    }
                    .onFailure { _ in
                        self.image = nil
                    }
                    .scaledToFit()
                    .frame(width: 150)
                    .cornerRadius(8)
                    .padding(.trailing, 4)
            }
            VStack(alignment: .leading) {
                
                if let title = entityInfo.title{
                    Text(title)
                        .typography(.heading5)
                        .lineLimit(2)
                        .foregroundColor(.textPrimary)
                        .multilineTextAlignment(.leading)
                }
                
            }
            Spacer()
            
        }
        .padding(12)
        .overlay(
            RoundedRectangle(cornerRadius: 8)
                .stroke(.neutral200)
        )
        .onFirstAppear {
            if let imageUrl = item.entityInfo?.images?.first??.url, !imageUrl.isEmpty {
                if let url = URL(string: imageUrl){
                    self.image = url
                }
            }
        }
        
        
    }
    
    private func dailyFireCard(entityInfo: CommunityItemEntityInfo) -> some View{
        ZStack {
            GeometryReader { geometry in
                Rectangle()
                    .fill(LinearGradient(
                        gradient: Gradient(colors: [.dailyFireDarkOrange, .dailyFireLightOrange]),
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    ))
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .overlay {
                        Circle()
                            .fill(LinearGradient(
                                gradient: Gradient(colors: [.dailyFireDarkOrange, .dailyFireLightOrange]),
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            ))
                            .frame(width: 350, height: 350)
                            .offset(x: -geometry.size.width / 2, y: -geometry.size.height * 0.65)
                        Circle()
                            .fill(LinearGradient(
                                gradient: Gradient(colors: [.dailyFireDarkOrange, .dailyFireLightOrange]),
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            ))
                            .frame(width: 350, height: 350)
                            .offset(x: geometry.size.width / 2, y: geometry.size.height * 0.65)
                    }
                    .clipped()
                    .contentShape(Rectangle())
            }
            
            VStack(alignment: .leading) {
                VStack(alignment: .leading) {
                    
                    HStack(alignment: .top) {
                        VStack(alignment: .leading) {
                            HStack {
                                Text("Your Daily")
                                    .typography(.caption)
                                    .padding(.trailing, -4)
                                Text("🔥")
                                    .baselineOffset(6)
                            }
                            Text(entityInfo.title ?? "")
                                .typography(.heading4)
                        }
                        
                        Spacer()
                        
                    }
                    .padding(12)
                }
                .clipped()
                .contentShape(Rectangle())
                
            }
            .foregroundColor(.white)
        }
        .clipShape(RoundedRectangle(cornerRadius: 8))
        .clipped()
        .contentShape(Rectangle())
    }
    
}

