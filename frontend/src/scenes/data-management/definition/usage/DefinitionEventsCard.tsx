import { useValues } from 'kea'

import { useChartTheme } from 'lib/charts/hooks'
import { AnalyticsMetricCard } from 'lib/components/AnalyticsMetricCard/AnalyticsMetricCard'
import { dayjs } from 'lib/dayjs'

import { definitionEventVolumeLogic } from './definitionEventVolumeLogic'
import { EventVolume, percentChange } from './eventVolume'
import { formatQueryUsageChange } from './queryUsageSummary'

const formatCount = (value: number): string => value.toLocaleString()

function personsLine(volume: EventVolume): string {
    const persons = `${formatCount(volume.uniquePersons)} unique ${volume.uniquePersons === 1 ? 'person' : 'persons'}`
    const change = percentChange(volume.uniquePersons, volume.previousUniquePersons)
    return change === null ? persons : `${persons} · ${formatQueryUsageChange(change)}`
}

export function DefinitionEventsCard({ eventName }: { eventName: string }): JSX.Element {
    const { eventVolume, eventVolumeLoading } = useValues(definitionEventVolumeLogic({ eventName }))
    const theme = useChartTheme()
    const days = eventVolume?.days ?? []
    // Both lines share one scale. The last day is today and still in progress.
    const dashedFromIndex = Math.max(0, days.length - 2)
    const change = eventVolume ? percentChange(eventVolume.total, eventVolume.previousTotal) : null

    return (
        <AnalyticsMetricCard
            className="flex-1 basis-60"
            dataAttr="definition-usage-events"
            title="Events"
            value={eventVolume?.total}
            formatValue={formatCount}
            change={change === null ? null : { value: change }}
            changeBesideValue
            changeTooltip="Change vs. the 30 days before"
            restingSubtitle={eventVolume ? personsLine(eventVolume) : undefined}
            data={eventVolume?.events ?? []}
            series={
                eventVolume
                    ? [
                          {
                              key: 'events',
                              label: 'Events',
                              data: eventVolume.events,
                              stroke: { partial: { fromIndex: dashedFromIndex } },
                          },
                          {
                              key: 'persons',
                              label: 'Unique persons',
                              data: eventVolume.persons,
                              stroke: { partial: { fromIndex: dashedFromIndex } },
                          },
                      ]
                    : undefined
            }
            labels={days}
            formatLabel={(label) => dayjs(label).format('MMM D')}
            theme={theme}
            sparklineHeight={48}
            loading={eventVolumeLoading}
            error={
                !eventVolumeLoading && !eventVolume
                    ? "Couldn't load the event counts. Refresh the page to try again."
                    : undefined
            }
        />
    )
}
