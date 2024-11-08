import SwiftUI

struct EntityLikesView: View {
    let socialProofModel: SocialProofModel
    let entityLikesViewModel: EntityLikesViewModel
    @State var themeVariant: EntityLikesThemeVariant = .normal
    @State var lastLikeTap: Date? = nil
    
    func handleLike() {
        lastLikeTap = Date()
        
        withAnimation {
            if entityLikesViewModel.userLikesEntity {
                entityLikesViewModel.likesCount -= 1
            } else {
                entityLikesViewModel.likesCount += 1
            }
            
            entityLikesViewModel.userLikesEntity.toggle()

            DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
                if Date().timeIntervalSince(lastLikeTap!) > 3 {
                    if entityLikesViewModel.userLikesEntity {
                        Task {
                            if let socialProof = socialProofModel.socialProof {
                                await entityLikesViewModel.createEntityLike(socialProof)
                            }
                        }
                    } else {
                        Task {
                            if let socialProof = socialProofModel.socialProof {
                                await entityLikesViewModel.deleteEntityLike(socialProof)
                            }
                        }
                    }
                }
            }
        }
    }
    
    var body: some View {
        Button(action: handleLike) {
            SwiftUI.Image(systemName: entityLikesViewModel.userLikesEntity ? "heart.fill" : "heart")
                .foregroundStyle(themeVariant == .normal ? .orange : .white)
                .fontWeight(.light)
                .frame(width: 20, height: 20)
            Text("\(entityLikesViewModel.likesCount)")
                .typography(.captionSemibold)
                .foregroundStyle(themeVariant == .normal ? .textSecondary : .white)
        }
        .onChange(of: socialProofModel.socialProof?.parentId) {
            if let socialProof = socialProofModel.socialProof {
                entityLikesViewModel.getUserLikes(socialProof.parentId)
                entityLikesViewModel.getLikesCount(socialProof)
                entityLikesViewModel.subscribe(socialProof.parentId)
            }
        }.onDisappear{
            entityLikesViewModel.onUpdateSubscription?.cancel()
        }
    }
}

enum EntityLikesThemeVariant {
    case white
    case normal
}
