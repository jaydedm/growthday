package com.growthday.views.lifescores

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.unit.dp
import com.amplifyframework.core.model.temporal.Temporal
import com.growthday.extensions.getScorePercentages
import com.growthday.models.AssessmentPrompt
import com.growthday.models.LifescoreType
import com.growthday.navigation.LocalLifescoreViewModelProvider
import com.patrykandpatrick.vico.compose.cartesian.CartesianChartHost
import com.patrykandpatrick.vico.compose.cartesian.axis.rememberBottom
import com.patrykandpatrick.vico.compose.cartesian.axis.rememberStart
import com.patrykandpatrick.vico.compose.cartesian.layer.point
import com.patrykandpatrick.vico.compose.cartesian.layer.rememberLine
import com.patrykandpatrick.vico.compose.cartesian.layer.rememberLineCartesianLayer
import com.patrykandpatrick.vico.compose.cartesian.marker.rememberDefaultCartesianMarker
import com.patrykandpatrick.vico.compose.cartesian.rememberCartesianChart
import com.patrykandpatrick.vico.compose.cartesian.rememberVicoZoomState
import com.patrykandpatrick.vico.compose.common.component.rememberShapeComponent
import com.patrykandpatrick.vico.compose.common.component.rememberTextComponent
import com.patrykandpatrick.vico.compose.common.dimensions
import com.patrykandpatrick.vico.compose.common.shape.markerCorneredShape
import com.patrykandpatrick.vico.core.cartesian.axis.HorizontalAxis
import com.patrykandpatrick.vico.core.cartesian.axis.VerticalAxis
import com.patrykandpatrick.vico.core.cartesian.data.CartesianChartModelProducer
import com.patrykandpatrick.vico.core.cartesian.data.CartesianLayerRangeProvider
import com.patrykandpatrick.vico.core.cartesian.data.CartesianValueFormatter
import com.patrykandpatrick.vico.core.cartesian.data.lineSeries
import com.patrykandpatrick.vico.core.cartesian.layer.LineCartesianLayer
import com.patrykandpatrick.vico.core.cartesian.marker.DefaultCartesianMarker
import com.patrykandpatrick.vico.core.common.Dimensions
import com.patrykandpatrick.vico.core.common.Fill
import com.patrykandpatrick.vico.core.common.component.LineComponent
import com.patrykandpatrick.vico.core.common.component.ShapeComponent
import com.patrykandpatrick.vico.core.common.data.ExtraStore
import com.patrykandpatrick.vico.core.common.shape.Corner
import com.patrykandpatrick.vico.core.common.shape.CorneredShape
import com.patrykandpatrick.vico.core.common.shape.Shape
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter

data class LifescoreDataPoint(
    val createdAt: Temporal.DateTime,
    val scoreValue: Int
)

@Composable
internal fun LifescoreChart(
    lifescoreLoading: Boolean,
    modifierCallback: (lifescoreData: List<LifescoreDataPoint>) -> Modifier = { Modifier },
    verticalAxisStep: Double = 50.0
) {
    val modelProducer = remember { CartesianChartModelProducer() }
    val lifescoreData = getLifescoreData()
    val (x, y, xToYs, xToDates) = getChartXYData(lifescoreData)
    val (markerComponent) = getChartMarkerData(x, xToYs, xToDates)
    val lineColor = MaterialTheme.colorScheme.primary.toArgb()
    val xToDateMapKey = ExtraStore.Key<Map<Float, LocalDate>>()
    val dateTimeFormatter =

        LaunchedEffect(lifescoreData) {
            withContext(Dispatchers.Default) {
                modelProducer.runTransaction {
                    /* Learn more:
                    https://patrykandpatrick.com/vico/wiki/cartesian-charts/layers/line-layer#data. */
                    lineSeries {
                        series(x, y)
                    }
                    extras {
                        it[xToDateMapKey] = xToDates
                    }
                }
            }
        }

    Box {
        if (lifescoreLoading) {
            CircularProgressIndicator(
                modifier = Modifier
                    .align(Alignment.Center)
                    .size(48.dp)
            )
        }

        CartesianChartHost(
            chart = rememberCartesianChart(
                rememberLineCartesianLayer(
                    lineProvider = LineCartesianLayer.LineProvider.series(
                        LineCartesianLayer.rememberLine(
                            fill = LineCartesianLayer.LineFill.single(
                                fill = Fill(
                                    color = lineColor
                                )
                            ),
                            areaFill = LineCartesianLayer.AreaFill.single(
                                fill = Fill(
                                    color = Color.Transparent.toArgb()
                                )
                            ),
                            thickness = 2.dp,
                            pointProvider = LineCartesianLayer.PointProvider.single(
                                LineCartesianLayer.point(
                                    component = ShapeComponent(
                                        shape = CorneredShape.Pill,
                                        fill = Fill(Color.Transparent.toArgb()),
                                        strokeFill = if (x.sum() > 0f) Fill(MaterialTheme.colorScheme.primary.toArgb()) else Fill(
                                            Color.Transparent.toArgb()
                                        ),
                                        strokeThicknessDp = 1.5f
                                    )
                                )
                            )
                        )
                    ),
                    rangeProvider = CartesianLayerRangeProvider.fixed(minY = 0.0, maxY = 100.0),
                ),
                startAxis = VerticalAxis.rememberStart(
                    tick = null,
                    itemPlacer = VerticalAxis.ItemPlacer.step({ verticalAxisStep }),
                    label = rememberTextComponent(
                        color = MaterialTheme.colorScheme.onSurface,
                        padding = dimensions(horizontal = 4.dp),
                    ),
                    guideline = LineComponent(
                        fill = Fill(Color.Gray.toArgb()), shape = Shape.Rectangle
                    )
                ),
                bottomAxis = HorizontalAxis.rememberBottom(
                    valueFormatter = CartesianValueFormatter { context, x, _ ->
                        val xFloat = x.toFloat()  // Explicitly convert to Float
                        val currentLocalDate = LocalDate.now()
                        val attachedDate = xToDates[xFloat]
                        val date = if (attachedDate != null) {
                            attachedDate
                        } else {
                            currentLocalDate
                        }
                        date.format(DateTimeFormatter.ofPattern("MMM d"))
                    },
                ),
                marker = markerComponent,
            ),
            modelProducer = modelProducer,
            zoomState = rememberVicoZoomState(zoomEnabled = false),
            modifier = modifierCallback(lifescoreData)
                .height(175.dp)
                .padding(0.dp)
        )
    }
}

@Composable
fun getLifescoreData(): List<LifescoreDataPoint> {

    val viewModel = LocalLifescoreViewModelProvider.current
    val lifescoreType by viewModel.lifescoreType.collectAsState()
    val lifescoreMetricFilter by viewModel.lifescoreMetricFilter.collectAsState()
    val lifescoreLoading by viewModel.lifescoreLoading.collectAsState()
    val dailyLifescores by viewModel.dailyLifescores.collectAsState()
    val wholeLifeLifescores by viewModel.wholeLifeLifescores.collectAsState()

    val lifescoreData = remember(
        lifescoreType,
        lifescoreMetricFilter,
        dailyLifescores,
        wholeLifeLifescores,
        lifescoreLoading
    ) {
        if (lifescoreLoading) {
            return@remember emptyList()
        }

        if (lifescoreType == LifescoreType.DAILY) {
            dailyLifescores.map { lifescore ->
                val metricValue = lifescore.getScorePercentages()[lifescoreMetricFilter] ?: 0
                LifescoreDataPoint(
                    createdAt = lifescore.createdAt,
                    scoreValue = metricValue
                )
            }
        } else {
            wholeLifeLifescores.map { lifescore ->
                val metricValue = lifescore.getScorePercentages()[lifescoreMetricFilter] ?: 0
                LifescoreDataPoint(
                    createdAt = lifescore.createdAt,
                    scoreValue = if (lifescoreMetricFilter == AssessmentPrompt.ALL) {
                        lifescore.averageScorePercentage
                    } else {
                        metricValue
                    }
                )
            }
        }
    }

    return lifescoreData
}

data class ChartData(
    val x: List<Float>,
    val y: List<Int>,
    val xToYs: MutableMap<Float, MutableList<Int>>,
    val xToDates: Map<Float, LocalDate>
)

@Composable
fun getChartXYData(lifescoreData: List<LifescoreDataPoint>): ChartData {
    // Here we convert lifescore createdAt dates to floats for graphing purposes.
    // We also only concern ourselves with the day portion of the date and group
    // scores that belong to the same day.
    val xToYs: MutableMap<Float, MutableList<Int>> = mutableMapOf()

    val dates =
        if (lifescoreData.isNotEmpty()) {
            lifescoreData.fold(mutableListOf<LocalDate>()) { acc, lifescore ->
                val localDate = lifescore.createdAt
                    .toDate()
                    .toInstant()
                    .atZone(ZoneId.systemDefault())
                    .toLocalDate()

                val unixDayTimestamp = localDate.toEpochDay().toFloat()

                if (xToYs.contains(unixDayTimestamp)) {
                    xToYs[unixDayTimestamp]?.add(lifescore.scoreValue)
                    acc
                } else {
                    xToYs[unixDayTimestamp] = mutableListOf(lifescore.scoreValue)
                    acc.add(localDate)
                    acc
                }
            }
        } else {
            emptyList()
        }


    // Scores for a particular day should be displayed in descending order
    xToYs.forEach { (_, yValues) ->
        yValues.sortDescending()
    }

    val x = if (lifescoreData.isNotEmpty()) {
        xToYs.keys.toList()
    } else {
        listOf(0f)
    }

    // Use for converting back to date from float value
    val y = if (lifescoreData.isNotEmpty()) {
        xToYs.values.map { it[0] }
    } else {
        listOf(0)
    }

    // Use for converting back to date from float value
    val xToDates = x.zip(dates).toMap()

    return ChartData(
        x,
        y,
        xToYs,
        xToDates
    )
}

data class ChartMarkerData(
    val markerComponent: DefaultCartesianMarker?,
    val persistentMarkerMap: Map<Float, DefaultCartesianMarker>
)

@Composable
fun getChartMarkerData(
    x: List<Float>,
    xToYs: MutableMap<Float, MutableList<Int>>,
    xToDates: Map<Float, LocalDate>
): ChartMarkerData {
    val dateTimeFormatter = DateTimeFormatter.ofPattern("MMM d")

    // This is the actual dot that is rendered on the chart to represent
    // a group of lifescore submissions for a particular day.
    val indicatorStrokeColor =
        if (x.sum() > 0f) MaterialTheme.colorScheme.primary.toArgb() else Color.Transparent.toArgb()
    val indicator = ShapeComponent(
        shape = CorneredShape.Pill,
        fill = Fill(Color.Transparent.toArgb()),
        strokeFill = Fill(indicatorStrokeColor),
        strokeThicknessDp = 1.5f
    )

    // This component is responsible for displaying the label that renders when
    // a user interacts with a point to view lifescore data for a particular day.
    val markerComponent = rememberDefaultCartesianMarker(
        labelPosition = DefaultCartesianMarker.LabelPosition.AroundPoint,
        indicator = { indicator },
        label = rememberTextComponent(
            lineCount = 2,
            color = Color.White,
            padding = Dimensions(10f),
            background = rememberShapeComponent(
                shape = markerCorneredShape(Corner.FullyRounded),
            )
        ),
        valueFormatter = { _, targets ->
            val target = targets.firstOrNull()
            if (target != null) {
                val xFloat = target.x.toFloat()  // Explicitly convert to Float
                val date = xToDates[xFloat]?.format(dateTimeFormatter) ?: "Unknown Date"
                val percentages = xToYs[xFloat]?.joinToString(", ") { "$it%" } ?: "No Data"
                "$date - $percentages"
            } else {
                "No Data Available"
            }
        }
    )

    // These markers are the one you see on the chart when
    // you're not directly interacting with the chart.
    val persistentMarkers = rememberDefaultCartesianMarker(
        labelPosition = DefaultCartesianMarker.LabelPosition.AbovePoint,
        indicator = { indicator },
        label = rememberTextComponent(),
    )
    val markers = x.map { persistentMarkers }
    val persistentMarkerMap = x.zip(markers).toMap()

    return ChartMarkerData(
        persistentMarkerMap = persistentMarkerMap,
        markerComponent = markerComponent
    )
}
