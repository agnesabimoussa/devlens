import {Card, Title, ProgressBar, Text, Flex} from '@tremor/react';

export default function ProgressChart(props) {
    const categories = [
        { label: 'Naming', count: props.totalNamingIssues },
        { label: 'Logic', count: props.totalLogicIssues },
        { label: 'Performance', count: props.totalPerformanceIssues },
        { label: 'Security', count: props.totalSecurityIssues },
        { label: 'Style', count: props.totalStyleIssues },
        { label: 'Test', count: props.totalTestIssues },
        { label: 'Docs', count: props.totalDocsIssues },
        { label: 'Unknown', count: props.totalUnknownIssues }
    ].map((c) => ({ ...c, count: Number(c.count) || 0 }));

    return (
        <Card className="bg-[#202020] border-[#333333] p-5 shadow-lg rounded-xl transition-all hover:border-[#444444]">
                <Title className="text-zinc-100 text-sm font-semibold mb-4">{props.title}</Title>
                <div className="space-y-4">
                {categories.map((category) => (
                <div key={category.label}>
                    <Flex className="mb-1">
                    <Text className="text-zinc-400 text-[11px]">{category.label}</Text>
                    <Text className="text-zinc-300 font-mono text-[11px]">
                        {category.count}
                    </Text>
                    </Flex>
                    <ProgressBar
                        value={props.totalComments > 0 ? (category.count / props.totalComments) * 100 : 0}
                        color={props.categoryColors?.[category.label] || "gray"}
                        className="h-1.5"
                    />
                </div>
                ))}
                </div>
        </Card>
    );
}
