package com.growthday.growthday.utils
import android.app.Application
import android.content.Context
import android.util.Log
import com.amplifyframework.AmplifyException
import com.amplifyframework.api.aws.AWSApiPlugin
import com.amplifyframework.auth.cognito.AWSCognitoAuthPlugin
import com.amplifyframework.core.configuration.AmplifyOutputs
import com.amplifyframework.kotlin.core.Amplify
import com.amplifyframework.storage.s3.AWSS3StoragePlugin
import com.growthday.growthday.R
import org.json.JSONArray
import org.json.JSONObject
import java.io.InputStream

object AmplifyConfig {
    fun initialize(application: Application) {
        try {
            val amplifyOutputsResource = getAmplifyOutputs(context = application.applicationContext)
            val inputStream: InputStream = application.resources.openRawResource(amplifyOutputsResource)
            val json = inputStream.bufferedReader().use { it.readText() }
            val amplifyConfig = JSONObject(json)

            // Check if 'auth' and 'oauth' objects are present and not empty
            if (amplifyConfig.has("auth")) {
                val authConfig = amplifyConfig.getJSONObject("auth")
                if (authConfig.has("oauth")) {
                    val oauthConfig = authConfig.getJSONObject("oauth")

                    // Replace redirect_sign_in_uri with a single value so that Social Signin redirects back to the app
                    val newRedirectSignInUri = JSONArray()
                    newRedirectSignInUri.put("growthday-elrond://callback")
                    oauthConfig.put("redirect_sign_in_uri", newRedirectSignInUri)

                    // Replace redirect_sign_out_uri with a single value
                    val newRedirectSignOutUri = JSONArray()
                    newRedirectSignOutUri.put("growthday-elrond://sign-out")
                    oauthConfig.put("redirect_sign_out_uri", newRedirectSignOutUri)

                    // removing MFA due to parse error in amplify library: AmplifyException{message=Could not decode AmplifyOutputs, cause=kotlinx.serialization.SerializationException: com.amplifyframework.core.configuration.AmplifyOutputsData.Auth.MfaConfiguration does not contain element with name ‘OFF’ at path $.auth.mfaConfiguration, recoverySuggestion=Ensure the AmplifyOutputs data is correct}
                    if (authConfig.has("mfa_configuration")) {
                        authConfig.remove("mfa_configuration")
                        Log.i("AmplifyConfig", "'mfa_configuration' key removed from 'auth' configuration")
                    }
                } else {
                    Log.i("AmplifyConfig", "'oauth' key not found in 'auth' configuration")
                }
            } else {
                Log.i("AmplifyConfig", "'auth' key not found in Amplify configuration")
            }
            // Update default_authorization_type in 'data' object to AMAZON_COGNITO_USER_POOLS so that Authorization Header is attached to SimpleGraphQLRequest
            if (amplifyConfig.has("data")) {
                val dataConfig = amplifyConfig.getJSONObject("data")
                if (dataConfig.has("default_authorization_type")) {
                    dataConfig.put("default_authorization_type", "AMAZON_COGNITO_USER_POOLS")
                } else {
                    Log.i("AmplifyConfig", "'default_authorization_type' key not found ")
                }
            } else {
                Log.i("AmplifyConfig", "'data' key not found in Amplify configuration")
            }

            Amplify.addPlugin(AWSCognitoAuthPlugin())
            Amplify.addPlugin(AWSApiPlugin())
            Amplify.addPlugin(AWSS3StoragePlugin())

            Amplify.configure(AmplifyOutputs(amplifyConfig.toString()), application)
        } catch (error: AmplifyException) {
            Log.e("AmplifyConfig", "Could not initialize Amplify", error) // NON-NLS
        }
    }

    private fun getAmplifyOutputs(context: Context): Int {
        val sharedPreferences = context.getSharedPreferences("user_settings", Context.MODE_PRIVATE)
        val environmentRawValue = sharedPreferences.getString("amplifyEnvironment", EnvOptions.DEV.rawValue) ?: EnvOptions.DEV.rawValue
        val environment = EnvOptions.fromRawValue(environmentRawValue)
        return environment.resourceId
    }
}

enum class EnvOptions(val rawValue: String, val resourceId: Int) {
    DEV("amplify_outputs_dev", R.raw.amplify_outputs_dev),
    PROD("amplify_outputs_prod", R.raw.amplify_outputs_prod);

    val displayName: String
        get() = when (this) {
            DEV -> "Development"
            PROD -> "Production"
        }

    companion object {
        fun fromRawValue(value: String): EnvOptions {
            return values().find { it.rawValue == value } ?: DEV
        }
    }
}
