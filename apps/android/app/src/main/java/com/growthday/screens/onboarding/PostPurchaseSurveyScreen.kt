package com.growthday.screens.onboarding

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.snapshots.SnapshotStateList
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.UserAttributesSurveyCustCategory
import com.amplifyframework.datastore.generated.model.UserAttributesSurveyCustCategory.EMPLOYEE
import com.amplifyframework.datastore.generated.model.UserAttributesSurveyCustCategory.ENTREPRENEUR
import com.amplifyframework.datastore.generated.model.UserAttributesSurveyCustCategory.EXECUTIVE
import com.amplifyframework.datastore.generated.model.UserAttributesSurveyCustCategory.OTHER
import com.amplifyframework.datastore.generated.model.UserAttributesSurveyCustCategory.STUDENT
import com.google.accompanist.pager.HorizontalPager
import com.google.accompanist.pager.rememberPagerState
import com.growthday.R
import com.growthday.models.OnboardingViewModel
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import kotlinx.coroutines.launch

@Composable
fun PostPurchaseSurveyScreen(
    viewModel: OnboardingViewModel,
    navigate: () -> Unit,
) {
    val pagerState = rememberPagerState()
    val selectedRole = remember { mutableStateOf<UserAttributesSurveyCustCategory?>(null) }
    val selectedInterests = remember { SnapshotStateList<String>() }
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        AnalyticsService.screen(Identifiers.Screens.Onboarding.postPurchaseSurvayPage)
    }

    val roleOptions = listOf(
        Pair(stringResource(R.string.role_entrepreuner), ENTREPRENEUR),
        Pair(stringResource(R.string.role_employee), EMPLOYEE),
        Pair(stringResource(R.string.role_student), STUDENT),
        Pair(stringResource(R.string.role_executive), EXECUTIVE),
        Pair(stringResource(R.string.role_neither), OTHER)
    )

    val interestOptions = listOf(
        stringResource(R.string.interest_coaching),
        stringResource(R.string.interest_community),
        stringResource(R.string.interest_events),
        stringResource(R.string.interest_certificate),
        stringResource(R.string.interest_brendon)
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFFFAD1AC), Color.White)))
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            Box(modifier = Modifier.fillMaxWidth()) {
                Image(
                    painter = painterResource(id = R.drawable.notification_background),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(415.dp)
                )

                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Box(
                        modifier = Modifier.padding(top = 120.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.app_icon),
                            contentDescription = null,
                            modifier = Modifier.size(140.dp)
                        )
                    }
                }
            }

            Column(modifier = Modifier.offset(y = -(60).dp)) {
                HorizontalPager(
                    count = 2,
                    state = pagerState,
                    modifier = Modifier.weight(1f)
                ) { page ->
                    when (page) {
                        0 -> QuestionSet1(roleOptions, selectedRole)
                        1 -> QuestionSet2(interestOptions, selectedInterests)
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                Button(
                    onClick = {
                        if (pagerState.currentPage == 0) {
                            scope.launch {
                                pagerState.animateScrollToPage(1)
                            }
                        } else {
                            selectedRole.value?.let { role ->
                                viewModel.updateInterests(
                                    interests = selectedInterests.toList(),
                                    role = role,
                                    onUpdated = navigate
                                )
                            } ?: kotlin.run {
                                navigate()
                            }
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(46.dp)
                        .padding(horizontal = 16.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = DayBreak,
                        disabledContainerColor = DayBreak.copy(alpha = 0.5f)
                    ),
                    enabled = pagerState.currentPage == 1 || selectedRole.value != null
                ) {
                    Text(
                        text = if (pagerState.currentPage == 0) {
                            stringResource(R.string.next)
                        } else {
                            stringResource(R.string.enter_growthday)
                        },
                        style = typography(TextVariant.ButtonSmall),
                        color = Color.White
                    )
                }
            }
        }
    }
}

@Composable
private fun QuestionSet1(
    roleOptions: List<Pair<String, UserAttributesSurveyCustCategory>>,
    selectedRole: MutableState<UserAttributesSurveyCustCategory?>,
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 30.dp),
    ) {
        Text(
            text = stringResource(R.string.survey_question_1_title),
            style = typography(TextVariant.Heading1),
            color = Color.Black,
            modifier = Modifier.padding(bottom = 16.dp)
        )
        roleOptions.forEach { option ->
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.clickable { selectedRole.value = option.second }
            ) {
                val isSelected = selectedRole.value == option.second
                if (isSelected) {
                    val role = selectedRole.value?.name.orEmpty()
                    AnalyticsService.track(
                        Click(
                            name = role,
                            type = ElementType.RADIO_BUTTONS,
                            elementId = "role-radio-$role",
                            parentId = Identifiers.Screens.Onboarding.postPurchaseSurvayPage
                        )
                    )
                }
                RadioButton(isSelected = isSelected)
                Text(
                    text = option.first,
                    style = typography(TextVariant.BodySmall),
                    color = Color.Black,
                    modifier = Modifier.padding(start = 8.dp)
                )
            }
            Spacer(modifier = Modifier.height(24.dp))
        }
    }
}

@Composable
private fun QuestionSet2(
    interestOptions: List<String>,
    selectedInterests: SnapshotStateList<String>,
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 30.dp)
    ) {
        Text(
            text = stringResource(R.string.survey_question_2_title),
            style = typography(TextVariant.Heading1),
            color = Color.Black,
            modifier = Modifier.padding(bottom = 16.dp)
        )
        interestOptions.forEach { interest ->
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.clickable {
                    if (selectedInterests.contains(interest)) {
                        selectedInterests.remove(interest)
                    } else {
                        AnalyticsService.track(
                            Click(
                                name = interest,
                                type = ElementType.CHECKBOX,
                                elementId = "interest-checkbox-$interest",
                                parentId = Identifiers.Screens.Onboarding.postPurchaseSurvayPage
                            )
                        )
                        selectedInterests.add(interest)
                    }
                }
            ) {
                CheckBox(isChecked = selectedInterests.contains(interest))
                Text(
                    text = interest,
                    style = typography(TextVariant.BodySmall),
                    color = Color.Black,
                    modifier = Modifier.padding(start = 8.dp)
                )
            }
            Spacer(modifier = Modifier.height(24.dp))
        }
    }
}

@Composable
private fun RadioButton(isSelected: Boolean) {
    Box(
        modifier = Modifier
            .size(24.dp)
            .border(1.dp, Color.Black, CircleShape),
        contentAlignment = Alignment.Center
    ) {
        if (isSelected) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(4.dp)
                    .background(color = DayBreak, shape = CircleShape)
            )
        }
    }
}

@Composable
private fun CheckBox(isChecked: Boolean) {
    Box(
        modifier = Modifier
            .size(24.dp)
            .border(1.dp, Color.Black, RoundedCornerShape(4.dp)),
        contentAlignment = Alignment.Center
    ) {
        if (isChecked) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(4.dp)
                    .background(color = DayBreak, RoundedCornerShape(4.dp))
            )
        }
    }
}
