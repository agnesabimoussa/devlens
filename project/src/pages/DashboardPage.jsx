import { useEffect, useState } from 'react';
import { Card, DonutChart, ProgressBar, Text, Flex, Grid, Metric, BadgeDelta, Title } from '@tremor/react';
import axios from 'axios';
import { formatDistanceToNow, parseISO } from 'date-fns';
import styles from './DashboardPage.module.css';
import Navbar from '../components/Navbar';

// colors for each classification type
const categoryColors = {
  Naming: "blue",
  Logic: "rose",
  Performance: "amber",
  Security: "red",
  Style: "violet",
  Test: "emerald",
  Docs: "cyan",
  Unknown: "gray"
};

const categoryHexColors = {
  Naming: "#3b82f6",
  Logic: "#f43f5e",
  Performance: "#fbbf24",
  Security: "#ef4444",
  Style: "#8b5cf6",
  Test: "#10b981",
  Docs: "#06b6d4",
  Unknown: "#6b7280"
};

export default function DashboardPage() {
  // get session token
  const SessionToken = localStorage.getItem("session_token") ;
  // set states (received from backend)
  const [error, setError] = useState(null);
  const [isLoading, setLoading] = useState(true);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [name, setName] = useState(null);
  const [totalComments, setTotalComments] = useState(0);
  const [syncDate, setSyncDate] = useState(null);
  const [totalRepos, setTotalRepos] = useState(0);
  const [topIssue, setTopIssue] = useState(null);
  const [tip, setTip] = useState(null);
  // possible classifications - NAMING, LOGIC, PERFORMANCE, SECURITY, STYLE, TEST, DOCS, UNKNOWN
  // top classification = NO ISSUES -> no comments
  const [totalNamingIssues, setTotalNamingIssues] = useState(0);
  const [totalLogicIssues, setTotalLogicIssues] = useState(0);
  const [totalPerformanceIssues, setTotalPerformanceIssues] = useState(0);
  const [totalSecurityIssues, setTotalSecurityIssues] = useState(0);
  const [totalStyleIssues, setTotalStyleIssues] = useState(0);
  const [totalTestIssues, setTotalTestIssues] = useState(0);
  const [totalDocsIssues, setTotalDocsIssues] = useState(0);
  const [totalUnknownIssues, setTotalUnknownIssues] = useState(0);

  const kpiData = [
    {
      title: "Total Repositories",
      metric: totalRepos.toString(),
      delta: "Active",
      deltaType: "moderateIncrease",
    },
    {
      title: "Review Comments",
      metric: totalComments.toString(),
      delta: "Aggregated",
      deltaType: "increase",
    },
    {
      title: "Top Issue",
      metric: topIssue || "NO ISSUES",
      delta: "Classification",
      deltaType: topIssue === "UNKNOWN" ? "moderateDecrease" : "unchanged",
    },
    {
      title: "Last Synced",
      metric: syncDate && syncDate !== "Never" ? formatDistanceToNow(parseISO(syncDate), { addSuffix: true }).toUpperCase() : "Never",
      delta: "Status",
      deltaType: syncDate === "Never" ? "decrease" : "unchanged",
    },
  ];

  // issue -> percentage
  // donut chart data
  const chartData = [
    { name: 'Naming', value: totalNamingIssues / totalComments * 100 || 0 },
    { name: 'Logic', value: totalLogicIssues / totalComments * 100 || 0 },
    { name: 'Performance', value: totalPerformanceIssues / totalComments * 100 || 0 },
    { name: 'Security', value: totalSecurityIssues / totalComments * 100 || 0 },
    { name: 'Style', value: totalStyleIssues / totalComments * 100 || 0 },
    { name: 'Test', value: totalTestIssues / totalComments * 100 || 0 },
    { name: 'Docs', value: totalDocsIssues / totalComments * 100 || 0 },
    { name: 'Unknown', value: totalUnknownIssues / totalComments * 100 || 0 },
  ].filter(d => d.value > 0);


  // call get-dashboard-data endpoint to get the data for the dashboard
  const loadData = async () => {
    if (!SessionToken) {
      console.error("No session found");
      setError("Please log in again to access the dashboard.");
      setLoading(false);
      return;
    }
    try {
      const response = await axios.post('/api/sync/dashboard-data', { SessionToken: SessionToken });
      const d = response.data;

      setAvatarUrl(d.avatarUrl);
      setName(d.name);
      localStorage.setItem("name", d.name);
      localStorage.setItem("avatarUrl", d.avatarUrl);
      setTotalComments(d.totalComments);
      setTotalRepos(d.totalRepos);
      setSyncDate(d.syncedAt);
      setTopIssue(d.topClassification);
      setTip(d.tip);

      setTotalNamingIssues(d.totalNamingIssues);
      setTotalLogicIssues(d.totalLogicIssues);
      setTotalPerformanceIssues(d.totalPerformanceIssues);
      setTotalSecurityIssues(d.totalSecurityIssues);
      setTotalStyleIssues(d.totalStyleIssues);
      setTotalTestIssues(d.totalTestIssues);
      setTotalDocsIssues(d.totalDocsIssues);
      setTotalUnknownIssues(d.totalUnknownIssues);

      console.log(d);
    }
    catch (error) {
      setError('Failed to load dashboard data. Please try again later.');
      console.log(error);
    }
    finally {
      setLoading(false);
    }
  }

  // refresh -> re-query database
  useEffect(() => {
    loadData();
  }, []);

  return (
    <main className={styles.page}>
      <Navbar avatarUrl={avatarUrl} name={name} />
      <div className={styles.content}>
        {isLoading ? (
          <div className={styles.loadingCard}>
            <p className={styles.loadingMessage}>Loading dashboard data...</p>
          </div>
        ) : error ? (
          <div className={styles.errorCard}>
            <p className={styles.errorMessage}>{error}</p>
          </div>
        ) : (
          <div className="w-full max-w-6xl mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-2">
              <div>
                <Title className="text-2xl font-bold text-white tracking-tight">Your dashboard </Title>
                <Text className="text-zinc-500 mt-1 text-sm">
                  {totalComments} comments across {totalRepos} repos • Last synced {syncDate && syncDate !== "Never" ? formatDistanceToNow(parseISO(syncDate), { addSuffix: true }) : "Never"}
                </Text>
              </div>
            </div>

            <Grid numItemsSm={2} numItemsLg={4} className="gap-4 mb-6">
              {kpiData.map((item) => (
                <Card key={item.title} className="bg-zinc-900 border-zinc-800 p-4">
                  <Text className="text-zinc-500 font-medium uppercase tracking-wider text-[10px]">{item.title}</Text>
                  <Flex justifyContent="start" alignItems="baseline" className="space-x-2 mt-1">
                    <Metric className="text-xl text-white font-bold">{item.metric}</Metric>
                    <BadgeDelta deltaType={item.deltaType} className="scale-75 origin-left">{item.delta}</BadgeDelta>
                  </Flex>
                </Card>
              ))}
            </Grid>

            <Grid numItemsLg={3} className="gap-4 mb-8">
              {topIssue && topIssue !== "NO ISSUES" && (
                <Card className="bg-blue-500/5 border-blue-500/10 p-4">
                  <Flex justifyContent="start" className="space-x-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    <Text className="text-blue-400 font-bold uppercase text-[10px]">Top Issue</Text>
                  </Flex>
                  <Text className="mt-2 text-zinc-300 text-xs leading-relaxed">
                    {totalComments > 0 ? (totalNamingIssues / totalComments * 100).toFixed(0) : 0}% of comments are about <span className="text-blue-400 font-semibold">{topIssue.toLowerCase()}</span>.
                  </Text>
                </Card>
              )}

              <Card className="bg-emerald-500/5 border-emerald-500/10 p-4">
                <Flex justifyContent="start" className="space-x-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <Text className="text-emerald-400 font-bold uppercase text-[10px]">Achievement</Text>
                </Flex>
                <Text className="mt-2 text-zinc-300 text-xs leading-relaxed">
                  {totalComments === 0 ? "Zero open comments! High quality maintained." : "Actively monitoring " + totalRepos + " repositories."}
                </Text>
              </Card>

              <Card className="bg-orange-500/5 border-orange-500/10 p-4">
                <Flex justifyContent="start" className="space-x-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                  <Text className="text-orange-400 font-bold uppercase text-[10px]">Focus this month</Text>
                </Flex>
                <Text className="mt-2 text-zinc-300 text-xs leading-relaxed italic line-clamp-2">
                  "{tip || "Keep maintaining your code standards."}"
                </Text>
              </Card>
            </Grid>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-zinc-900 border-zinc-800 p-5">
                <Title className="text-zinc-100 text-sm font-semibold mb-4">Breakdown by Category</Title>
                {totalComments === 0 ? (
                  <div className="h-48 flex items-center justify-center border border-dashed border-zinc-800 rounded-lg">
                    <Text className="text-zinc-600 text-xs">No data to visualize</Text>
                  </div>
                ) : (
                  <DonutChart
                    className="h-48"
                    data={chartData}
                    category="value"
                    index="name"
                    colors={chartData.map(d => categoryColors[d.name] || "gray")}
                    showLabel={false}
                  />
                )}
              </Card>

              <Card className="bg-zinc-900 border-zinc-800 p-5">
                <Title className="text-zinc-100 text-sm font-semibold mb-4">Category Impact</Title>
                <div className="space-y-4">
                  {[
                    { label: 'Naming', count: totalNamingIssues},
                    { label: 'Logic', count: totalLogicIssues},
                    { label: 'Tests', count: totalTestIssues},
                    { label: 'Style', count: totalStyleIssues},
                    { label: 'Performance', count: totalPerformanceIssues},
                    { label: 'Security', count: totalSecurityIssues},
                    {label: 'Unknown', count: totalUnknownIssues}
                  ].map((category) => (
                    <div key={category.label}>
                      <Flex className="mb-1">
                        <Text className="text-zinc-400 text-[11px]">{category.label}</Text>
                        <Text className="text-zinc-300 font-mono text-[11px]">{category.count}</Text>
                      </Flex>
                      <ProgressBar
                        value={totalComments > 0 ? (category.count / totalComments) * 100 : 0}
                        color={category.color}
                        className="h-1.5"
                      />
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
