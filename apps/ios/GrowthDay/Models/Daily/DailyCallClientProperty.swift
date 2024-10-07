import Daily
import SwiftUI

/// Properties that are published by the ``CallClient``.
public struct DailyCallClientProperty<T>: Equatable, Hashable {
    public static func == (lhs: DailyCallClientProperty<T>, rhs: DailyCallClientProperty<T>) -> Bool {
        lhs.metatype == rhs.metatype
    }

    public func hash(into hasher: inout Hasher) {
        hasher.combine(ObjectIdentifier(metatype))
    }

    /// The metatype of this property.
    let metatype: T.Type
}

extension DailyCallClientProperty where T == Optional<URL> {
    /// The ``URL`` for the current call.
    public static let url = DailyCallClientProperty(metatype: Optional<URL>.self)
}

extension DailyCallClientProperty where T == CallState {
    /// The current ``CallState``.
    public static let callState = DailyCallClientProperty(metatype: CallState.self)
}

extension DailyCallClientProperty where T == DailyCallCamera {
    /// The state of the camera for this device.
    public static let camera = DailyCallClientProperty(metatype: DailyCallCamera.self)
}

extension DailyCallClientProperty where T == DailyCallMicrophone {
    /// The state of the microphone for this device.
    public static let microphone = DailyCallClientProperty(metatype: DailyCallMicrophone.self)
}

