package com.growthday.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavBackStackEntry
import androidx.navigation.NavController
import com.growthday.growthday.R
import com.growthday.growthday.models.LifescoreType
import com.growthday.growthday.navigation.LocalLifescoreNavController
import com.growthday.growthday.navigation.LocalLifescoreViewModel
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.views.ShareButton
import com.growthday.growthday.views.modifiers.Button
import com.growthday.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.growthday.views.modifiers.ButtonType
import com.patrykandpatrick.vico.compose.cartesian.CartesianChartHost
import com.patrykandpatrick.vico.compose.cartesian.axis.rememberBottomAxis
import com.patrykandpatrick.vico.compose.cartesian.axis.rememberStartAxis
import com.patrykandpatrick.vico.compose.cartesian.layer.rememberLineCartesianLayer
import com.patrykandpatrick.vico.compose.cartesian.layer.rememberLineSpec
import com.patrykandpatrick.vico.compose.cartesian.rememberCartesianChart
import com.patrykandpatrick.vico.compose.cartesian.rememberVicoZoomState
import com.patrykandpatrick.vico.compose.common.shader.color
import com.patrykandpatrick.vico.core.cartesian.axis.AxisItemPlacer
import com.patrykandpatrick.vico.core.cartesian.data.AxisValueOverrider
import com.patrykandpatrick.vico.core.cartesian.data.CartesianChartModelProducer
import com.patrykandpatrick.vico.core.cartesian.data.CartesianValueFormatter
import com.patrykandpatrick.vico.core.cartesian.data.lineSeries
import com.patrykandpatrick.vico.core.common.component.LineComponent
import com.patrykandpatrick.vico.core.common.data.ExtraStore
import com.patrykandpatrick.vico.core.common.shader.DynamicShader
import com.patrykandpatrick.vico.core.common.shape.Shape
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LifeScoreScreen() {
    val navController = LocalLifescoreNavController.current
    val viewModel = LocalLifescoreViewModel.current
    val lifescoreType by viewModel.lifescoreType.collectAsState()

    val currentDate = LocalDate.now()
    val formatter = DateTimeFormatter.ofPattern("MMMM d, yyyy", Locale.ENGLISH)
    val formattedDate = currentDate.format(formatter)

    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.TopStart)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.background)
            ) {
                LifescoreTabs(
                    lifescoreType,
                    { lifescoreType -> viewModel.setLifescoreType(lifescoreType) },
                    Modifier.weight(1f)
                )

                ShareButton(url = stringResource(R.string.lifescores_share_url),
                    title = stringResource(R.string.lifescores_share_title),
                    color = MaterialTheme.colorScheme.primary,
                    onClick = {
                        AnalyticsService.track(
                            Click(
                                name = "Lifescores Share",
                                type = ElementType.BUTTON,
                                elementId = Identifiers.Screens.Lifescores.shareButton,
                            )
                        )
                    })
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.primaryContainer)

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(200.dp)
                    .background(MaterialTheme.colorScheme.secondaryContainer),
            ) {
                Text(
                    text = formattedDate, modifier = Modifier.padding(16.dp)
                )
            }

            LifescoreCard()
            LifescoreChart()
        }

        Button(
            modifier = Modifier
                .buttonDefault()
                .fillMaxWidth()
                .align(Alignment.BottomCenter),
            type = ButtonType.Primary,
            onClick = { navController.navigate("lifescores_assessment") }
        ) {
            Text(stringResource(R.string.lifescores_take_assessment_button_text))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LifescoreTabs(
    selectedTab: LifescoreType,
    onClick: (lifescoreType: LifescoreType) -> Unit,
    modifier: Modifier
) {
    PrimaryTabRow(selectedTab.value, modifier = modifier, divider = {}) {
        Tab(text = { Text(stringResource(R.string.lifescores_daily_habits)) },
            selected = selectedTab == LifescoreType.DAILY,
            unselectedContentColor = MaterialTheme.colorScheme.onSurface,
            onClick = { onClick(LifescoreType.DAILY) })
        Tab(text = { Text(stringResource(R.string.lifescores_whole_life)) },
            selected = selectedTab == LifescoreType.WHOLE_LIFE,
            unselectedContentColor = MaterialTheme.colorScheme.onSurface,
            onClick = { onClick(LifescoreType.WHOLE_LIFE) })
    }
}

@Composable
fun LifescoreCard() {

    var scores = 0
    var scoreText = scores.toString() + " " +
        if (scores != 1) stringResource(R.string.lifescore_plural_score)
        else stringResource(R.string.lifescore_singular_score)

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(24.dp)
    ) {

        Row(
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                contentAlignment = Alignment.Center,
            ) {
                Text(text = "${90}%")
                CircularProgressIndicator(
                    progress = { 0.9F },
                    modifier = Modifier.size(100.dp),
                    trackColor = MaterialTheme.colorScheme.secondaryContainer
                )
            }

            Column(
                modifier = Modifier.padding(start = 24.dp),
            ) {
                Text(stringResource(R.string.lifescores_daily_past_30_days))
                Text(
                    fontWeight = FontWeight.Bold,
                    text = scoreText
                )
            }
        }

    }
}


@Composable
internal fun LifescoreChart() {
    val modelProducer = remember { CartesianChartModelProducer() }
    val dates = listOf(
        LocalDate.parse("2024-04-15"),
        LocalDate.parse("2024-04-30"),
        LocalDate.parse("2024-05-15")
    )
    val x = dates.map { it.toEpochDay().toFloat() }
    val xToDates = x.zip(dates).toMap()
    val xToDateMapKey = ExtraStore.Key<Map<Float, LocalDate>>()
    val dateTimeFormatter = DateTimeFormatter.ofPattern("d MMM")

    LaunchedEffect(Unit) {
        withContext(Dispatchers.Default) {
            modelProducer.runTransaction {
                /* Learn more:
                https://patrykandpatrick.com/vico/wiki/cartesian-charts/layers/line-layer#data. */
                lineSeries { series(x, x.map { 0 }) }
                extras { it[xToDateMapKey] = xToDates }
            }
        }
    }

    CartesianChartHost(
        chart = rememberCartesianChart(
            rememberLineCartesianLayer(
                listOf(rememberLineSpec(DynamicShader.color(Color.Gray))),
                axisValueOverrider = AxisValueOverrider.fixed(minY = 0f, maxY = 100f),
            ),
            startAxis = rememberStartAxis(
                axis = null,
                tick = null,
                itemPlacer = AxisItemPlacer.Vertical.step({ 50f }),
                guideline = LineComponent(
                    color = Color.Gray.toArgb(),
                    shape = Shape.Rectangle
                )
            ),
            bottomAxis = rememberBottomAxis(
                tick = null,
                guideline = null,
                valueFormatter = CartesianValueFormatter { x, chartValues, _ ->
                    (chartValues.model.extraStore[xToDateMapKey][x]
                        ?: LocalDate.ofEpochDay(x.toLong()))
                        .format(dateTimeFormatter)
                }
            ),
        ),
        modelProducer = modelProducer,
        modifier = Modifier.padding(horizontal = 20.dp),
        zoomState = rememberVicoZoomState(zoomEnabled = false),
    )
}
