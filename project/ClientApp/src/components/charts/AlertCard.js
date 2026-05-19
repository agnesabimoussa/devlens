import {Card, Flex, Text} from "@tremor/react";

export default function AlertCard(props) {
    return (
        <Card className="bg-[#2a2a2a]/20 border-[#333333] p-4 rounded-xl shadow-md">
            <Flex justifyContent="start" className="space-x-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#6ec8ff]" />
                <Text className="text-[#6ec8ff] font-bold uppercase text-[10px] tracking-wider"> {props.text} </Text>
            </Flex>
            <Text className="mt-2 text-zinc-300 text-xs leading-relaxed font-medium">
                <span> {props.description} </span>
            </Text>
        </Card>
    );
}