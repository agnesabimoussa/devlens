import styles from './Insights.module.css';
import { Card, Text, Flex, Metric, BadgeDelta } from '@tremor/react';

export default function Insights(props) {
    return (
        <Card key={props.title} className="bg-[#202020] border-[#333333] p-5 rounded-xl shadow-lg transition-all hover:border-[#444444]">
            <Text className="text-zinc-400 font-semibold uppercase tracking-widest text-[11px]">{props.title}</Text>
            <Flex justifyContent="start" alignItems="baseline" className="space-x-3 mt-2">
                <Metric className="text-2xl text-white font-extrabold">{props.metric}</Metric>
                <BadgeDelta deltaType={props.deltaType} className="scale-90 origin-left font-bold">{props.delta}</BadgeDelta>
            </Flex>
        </Card>
    );
}