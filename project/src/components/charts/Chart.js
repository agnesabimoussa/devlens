import { Card, DonutChart, Text, Title } from '@tremor/react';

export default function Chart(props) {
    const sorted = [...(props.chartData || [])].sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
    const tremorColorMap = props.categoryColors || {};
    const hexColorMap = props.categoryHexColors || {};

    return (
        <Card className="bg-[#202020] border-[#333333] p-5 shadow-lg rounded-xl transition-all hover:border-[#444444]">
                <Title className="text-zinc-100 text-sm font-semibold mb-4">{props.title} </Title>
                {props.totalComments === 0 ? (
                <div className="h-48 flex items-center justify-center border border-dashed border-zinc-800 rounded-lg">
                    <Text className="text-zinc-600 text-xs">No data to visualize</Text>
                </div>
                ) : (
                <>
                    <DonutChart
                        className="h-48"
                        data={props.chartData}
                        category="value"
                        index="name"
                        colors={props.chartData.map(d => tremorColorMap[d.name] || "gray")}
                        showLabel={false}
                    />

                    <div className="mt-4 space-y-2">
                        {sorted.map((d) => (
                            <div key={d.name} className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2 min-w-0">
                                    <span
                                        className="h-2.5 w-2.5 rounded-full shrink-0"
                                        style={{ backgroundColor: hexColorMap[d.name] || "#6b7280" }}
                                    />
                                    <Text className="text-zinc-300 text-xs truncate">{d.name}</Text>
                                </div>
                                <Text className="text-zinc-200 text-xs font-mono">
                                    {(d.value ?? 0).toFixed(0)}%
                                </Text>
                            </div>
                        ))}
                    </div>
                </>
                )}
        </Card>
    );
}
