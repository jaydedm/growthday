import SwiftUI

struct ShareIcon: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        let width = rect.size.width
        let height = rect.size.height
        path.move(to: CGPoint(x: 0.54173*width, y: 0.875*height))
        path.addLine(to: CGPoint(x: 0.91673*width, y: 0.5*height))
        path.addLine(to: CGPoint(x: 0.54173*width, y: 0.125*height))
        path.addLine(to: CGPoint(x: 0.54173*width, y: 0.375*height))
        path.addCurve(to: CGPoint(x: 0.0834*width, y: 0.875*height), control1: CGPoint(x: 0.17506*width, y: 0.375*height), control2: CGPoint(x: 0.0834*width, y: 0.60416*height))
        path.addCurve(to: CGPoint(x: 0.54173*width, y: 0.625*height), control1: CGPoint(x: 0.15007*width, y: 0.64166*height), control2: CGPoint(x: 0.41673*width, y: 0.61111*height))
        path.addLine(to: CGPoint(x: 0.54173*width, y: 0.875*height))
        path.closeSubpath()
        return path
    }
}
