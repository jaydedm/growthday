package com.growthday.growthday.views

import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.unit.dp
import com.amplifyframework.core.model.temporal.Temporal
import com.patrykandpatrick.vico.compose.cartesian.CartesianChartHost
import com.patrykandpatrick.vico.compose.cartesian.axis.rememberBottomAxis
import com.patrykandpatrick.vico.compose.cartesian.axis.rememberStartAxis
import com.patrykandpatrick.vico.compose.cartesian.layer.rememberLineCartesianLayer
import com.patrykandpatrick.vico.compose.cartesian.layer.rememberLineSpec
import com.patrykandpatrick.vico.compose.cartesian.marker.rememberDefaultCartesianMarker
import com.patrykandpatrick.vico.compose.cartesian.rememberCartesianChart
import com.patrykandpatrick.vico.compose.cartesian.rememberVicoZoomState
import com.patrykandpatrick.vico.compose.common.component.rememberLayeredComponent
import com.patrykandpatrick.vico.compose.common.component.rememberShapeComponent
import com.patrykandpatrick.vico.compose.common.component.rememberTextComponent
import com.patrykandpatrick.vico.compose.common.of
import com.patrykandpatrick.vico.compose.common.shader.color
import com.patrykandpatrick.vico.compose.common.shape.markerCornered
import com.patrykandpatrick.vico.core.cartesian.axis.AxisItemPlacer
import com.patrykandpatrick.vico.core.cartesian.data.AxisValueOverrider
import com.patrykandpatrick.vico.core.cartesian.data.CartesianChartModelProducer
import com.patrykandpatrick.vico.core.cartesian.data.CartesianValueFormatter
import com.patrykandpatrick.vico.core.cartesian.data.lineSeries
import com.patrykandpatrick.vico.core.cartesian.marker.CartesianMarkerValueFormatter
import com.patrykandpatrick.vico.core.cartesian.marker.DefaultCartesianMarker
import com.patrykandpatrick.vico.core.common.Dimensions
import com.patrykandpatrick.vico.core.common.component.LineComponent
import com.patrykandpatrick.vico.core.common.shader.DynamicShader
import com.patrykandpatrick.vico.core.common.shape.Corner
import com.patrykandpatrick.vico.core.common.shape.Shape
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter

data class LifescoreDataPoint(
    val createdAt: Temporal.DateTime,
    val scoreValue: Int
)

@Composable
internal fun LifescoreChart(
    lifescoreData: List<LifescoreDataPoint>
) {
    val modelProducer = remember { CartesianChartModelProducer() }

    val (x, y, xToYs, xToDates) = getChartXYData(lifescoreData)
    val (markerComponent, persistentMarkerMap) = getChartMarkerData(x, xToYs, xToDates)

    LaunchedEffect(lifescoreData) {
        withContext(Dispatchers.Default) {
            modelProducer.runTransaction {
                /* Learn more:
                https://patrykandpatrick.com/vico/wiki/cartesian-charts/layers/line-layer#data. */
                lineSeries {
                    if (lifescoreData.isNotEmpty()) {
                        series(x, y)
                    } else {
                        // This library doesn't allow empty series data so we're
                        // creating a default data point for when lifescoreData is empty.
                        val currentTimestamp = Instant.now()
                        series(listOf(currentTimestamp.epochSecond), listOf(50))
                    }
                }
            }
        }
    }

    CartesianChartHost(
        chart = rememberCartesianChart(
            rememberLineCartesianLayer(
                listOf(rememberLineSpec(DynamicShader.color(MaterialTheme.colorScheme.primary))),
                axisValueOverrider = AxisValueOverrider.fixed(minY = 0f, maxY = 100f),
                spacing = 1.dp,
            ),
            startAxis = rememberStartAxis(
                axis = null,
                tick = null,
                itemPlacer = AxisItemPlacer.Vertical.step({ 50f }),
                guideline = LineComponent(
                    color = Color.Gray.toArgb(), shape = Shape.Rectangle
                )
            ),
            bottomAxis = rememberBottomAxis(
                tick = null,
                guideline = null,
                labelRotationDegrees = -90f,
                valueFormatter = CartesianValueFormatter { _, _, _ -> "" }
            ),
            persistentMarkers = persistentMarkerMap,
        ),

        modelProducer = modelProducer,
        marker = markerComponent,
        zoomState = rememberVicoZoomState(zoomEnabled = false),
        modifier = Modifier
            .sizeIn(
                // For some reason the marker property above affects the height of chart.
                // The marker is null when lifescoreData is empty to avoid rendering the
                // default data point. When the marker is null the chart seems to render
                // bigger thus the discrepancy in maxHeight that follows.
                maxHeight = if (lifescoreData.isNotEmpty()) {
                    200.dp
                } else {
                    150.dp
                }
            )
            .padding(horizontal = 24.dp),
    )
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

    val dates = remember(lifescoreData) {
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
    }

    // Scores for a particular day should be displayed in descending order
    xToYs.forEach { (_, yValues) ->
        yValues.sortDescending()
    }

    val x = xToYs.keys.toList()
    // Use highest scores for drawing line chart
    val y = xToYs.values.map { it[0] }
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
    val indicatorFrontComponent =
        rememberShapeComponent(Shape.Pill, MaterialTheme.colorScheme.secondary)
    val indicatorCenterComponent = rememberShapeComponent(Shape.Pill, margins = Dimensions.of(0.dp))
    val indicatorRearComponent = rememberShapeComponent(
        shape = Shape.Pill,
        margins = Dimensions.of(0.dp)
    )

    // This is the actual dot that is rendered on the chart to represent
    // a group of lifescore submissions for a particular day.
    val indicator = rememberLayeredComponent(
        rear = indicatorRearComponent,
        front = rememberLayeredComponent(
            rear = indicatorCenterComponent,
            front = indicatorFrontComponent,
            padding = Dimensions.of(1.dp),
            margins = Dimensions.of(1.dp)
        ),
        padding = Dimensions.of(0.dp),
        margins = Dimensions.of(0.dp)
    )

    // This component is responsible for displaying the label that renders when
    // a user interacts with a point to view lifescore data for a particular day.
    val markerComponent = rememberDefaultCartesianMarker(
        labelPosition = DefaultCartesianMarker.LabelPosition.AbovePoint,
        indicator = indicator,
        setIndicatorColor = {
            indicatorRearComponent.color = Color.White.toArgb()
            indicatorFrontComponent.color = Color.White.toArgb()
        },
        label = rememberTextComponent(
            lineCount = 2,
            color = Color.White,
            padding = Dimensions(10f),
            background = rememberShapeComponent(
                shape = Shape.markerCornered(Corner.FullyRounded),
            )
        ),
        valueFormatter = CartesianMarkerValueFormatter { context, targets ->
            val target = targets[0]
            val date = xToDates[target.x]?.format(dateTimeFormatter)
            val percentages = xToYs[target.x]?.map { "$it%" }?.joinToString(", ")
            "$date - $percentages"
        }
    )

    // These markers are the one you see on the chart when
    // you're not directly interacting with the chart.
    val persistentMarkers = rememberDefaultCartesianMarker(
        labelPosition = DefaultCartesianMarker.LabelPosition.AbovePoint,
        indicator = indicator,
        setIndicatorColor = {
            indicatorRearComponent.color = Color.White.toArgb()
            indicatorCenterComponent.color = Color.Blue.toArgb()
            indicatorFrontComponent.color = Color.White.toArgb()
        },
        label = rememberTextComponent(),
        valueFormatter = CartesianMarkerValueFormatter { context, targets ->
            ""
        }
    )
    val markers = x.map { persistentMarkers }
    val persistentMarkerMap = x.zip(markers).toMap()

    return ChartMarkerData(
        persistentMarkerMap = persistentMarkerMap,
        // markerComponent should be null when lifescoreData is empty to avoid
        // rendering the default data point.
        markerComponent = if (x.isNotEmpty()) {
            markerComponent
        } else {
            null
        },
    )
}
