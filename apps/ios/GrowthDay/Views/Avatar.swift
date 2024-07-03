import SwiftUI

struct AvatarView: View {
    var name: String
    var imageUrl: String? = nil
    var size: CGFloat = 100
    var foreground: Color = .white
    var background: Color = .gray
    var showBorder: Bool = true
    
    var body: some View {
        ZStack {
            if let imageUrl = imageUrl, let url = URL(string: imageUrl) {
                AsyncImage(url: url) { phase in
                    if let image = phase.image {
                        image
                            .resizable()
                            .aspectRatio(contentMode: .fill)
                            .frame(width: size, height: size)
                            .clipShape(Circle())
                            .padding(showBorder ? 4 : 0)
                            .background(Circle().stroke(.accent, lineWidth: showBorder ? 2 : 0))
                    } else if phase.error != nil {
                        Text(initials)
                            .font(.system(size: size / 2))
                            .foregroundColor(foreground)
                            .frame(width: size, height: size)
                            .background(background)
                            .clipShape(Circle())
                            .padding(showBorder ? 4 : 0)
                            .background(Circle().stroke(.accent, lineWidth: showBorder ? 2 : 0))
                    } else {
                        ProgressView()
                            .frame(width: size, height: size)
                            .background(background)
                            .clipShape(Circle())
                            .padding(showBorder ? 4 : 0)
                            .background(Circle().stroke(.accent, lineWidth: showBorder ? 2 : 0))
                    }
                }
            } else {
                Text(initials)
                    .font(.system(size: size / 2))
                    .foregroundColor(foreground)
                    .frame(width: size, height: size)
                    .background(background)
                    .clipShape(Circle())
                    .padding(showBorder ? 4 : 0)
                    .background(Circle().stroke(.accent, lineWidth: showBorder ? 2 : 0))
            }
        }
        .frame(width: size + (showBorder ? 8 : 0), height: size + (showBorder ? 6 : 0))
    }
    
    private var initials: String {
        let components = name.split(separator: " ")
        let firstInitial = components.first?.prefix(1) ?? ""
        let secondInitial = components.dropFirst().first?.prefix(1) ?? ""
        return "\(firstInitial)\(secondInitial)"
    }
}

struct AvatarView_Previews: PreviewProvider {
    static var previews: some View {
        AvatarView(name: "John Doe", showBorder: true)
    }
}
