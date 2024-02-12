package com.growthday.growthday.screens

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.datastore.generated.model.DailyFire
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.services.APIService
import com.growthday.growthday.utils.TestTags
import kotlinx.coroutines.launch

@Composable
fun DashboardScreen() {
    val authSessionModel: AuthSessionModel = LocalAuthSession.current
    val _dailyFireData = MutableLiveData<DailyFire?>(null)
    val dailyFireData: LiveData<DailyFire?> = _dailyFireData
    val dailyFire = dailyFireData.observeAsState()

    val userId = authSessionModel.userId.observeAsState()
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) { // Using Unit as the key ensures this block runs only once
        _dailyFireData.postValue(APIService().getDailyFire())
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .testTag(TestTags.Screens.DASHBOARD),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                modifier = Modifier.padding(all = 16.dp),
                text = stringResource(R.string.home_label)
            )
            if (userId.value != null) {
                Text(
                    modifier = Modifier.padding(all = 16.dp),
                    text = userId.value!!
                )
            }
            if (dailyFire.value != null) {
                Text(
                    modifier = Modifier.padding(all = 16.dp),
                    text = dailyFire.value!!.id
                )
            }
//            Button(
//                onClick = { scope.launch { APIService().getDailyFire() } },
//                modifier = Modifier
//                    .padding(end = 8.dp)
//                    .testTag(TestTags.Buttons.SIGN_IN_BUTTON)
//            ) {
//                Text("APITest")
//            }
        }
    }
}