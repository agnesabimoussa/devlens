import { Card, DonutChart, Text, Title } from '@tremor/react';

export default function Chart(props) {
    return (
        <Card className="bg-[#202020] border-[#333333] p-5 shadow-lg rounded-xl transition-all hover:border-[#444444]">
                <Title className="text-zinc-100 text-sm font-semibold mb-4">{props.title} </Title>
                {props.totalComments === 0 ? (
                <div className="h-48 flex items-center justify-center border border-dashed border-zinc-800 rounded-lg">
                    <Text className="text-zinc-600 text-xs">No data to visualize</Text>
                </div>
                ) : (
                <DonutChart
                    className="h-48"
                    data={props.chartData}
                    category="value"
                    index="name"
                    colors={props.chartData.map(d => props.categoryColors[d.name] || "gray")}
                    showLabel={false}
                />
                )}
        </Card>
    );
}