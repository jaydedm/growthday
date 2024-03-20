package com.growthday.growthday

import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.Modifier
import androidx.lifecycle.lifecycleScope
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.navigation.AppNavigator
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.styles.GrowthDayTheme
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {
    private val tag = "MainActivity"
    private val authSession: AuthSessionModel = AuthSessionModel()
    private val analytics: AnalyticsService = AnalyticsService()
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge() // TODO: Determine how to change color of system bar icons to white
        super.onCreate(savedInstanceState)

        /** Fetch user's auth session, set in state, then compose app content */
        lifecycleScope.launch {
            setContent {
                GrowthDayTheme {
                    Surface(
                        modifier = Modifier.fillMaxSize(),
                        color = MaterialTheme.colorScheme.background
                    ) {
                        CompositionLocalProvider(
                            LocalAuthSession provides authSession,
                            LocalAnalyticsService provides analytics
                        ) {
                            AppNavigator()
                        }
                    }
                }
            }
        }
    }
}

val LocalAuthSession =
    compositionLocalOf<AuthSessionModel> { error("No AuthSessionModel provided") }
val LocalAnalyticsService =
    compositionLocalOf<AnalyticsService> { error("No AnalyticsService provided") }
