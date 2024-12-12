import Amplify
import AWSS3StoragePlugin
import Foundation
import AWSCognitoAuthPlugin
import AWSAPIPlugin

struct AmplifyConfiguration {
    static func configure() throws {
        try Amplify.add(plugin: AWSCognitoAuthPlugin())
        try Amplify.add(plugin: AWSAPIPlugin(modelRegistration: AmplifyModels()))
        try Amplify.add(plugin: AWSS3StoragePlugin())

        let environment = AppEnvironment.load()
        let amplifyResource = environment == .dev ? "amplify_outputs_dev" : "amplify_outputs_prod"
        if let path = Bundle.main.path(forResource: amplifyResource, ofType: "json"),
           let data = try? Data(contentsOf: URL(fileURLWithPath: path)),
           var config = try? JSONSerialization.jsonObject(with: data, options: []) as? [String: Any] {

            // Modify the `redirect_sign_in_uri` and `redirect_sign_out_uri` so that Social Signin redirects back to app
            if var auth = config["auth"] as? [String: Any],
               var oauth = auth["oauth"] as? [String: Any] {
                oauth["redirect_sign_in_uri"] = [
                    "growthday://callback"
                ]
                oauth["redirect_sign_out_uri"] = [
                    "growthday://sign-out"
                ]
                if let customDomain = oauth["custom_domain"] as? String, !customDomain.isEmpty {
                    oauth["domain"] = customDomain
                }
                auth["oauth"] = oauth
                config["auth"] = auth
            }
            // Convert the modified configuration back to JSON data
            let modifiedData = try JSONSerialization.data(withJSONObject: config, options: [])

            // Create an `AmplifyOutputs` instance with the modified data
            let customAmplifyOutputs = AmplifyOutputs.data(modifiedData)

            // Configure Amplify with the custom configuration
            try Amplify.configure(with: customAmplifyOutputs)
        } else {
            print("Failed to load or parse the amplify_outputs.json")
        }
    }
}
