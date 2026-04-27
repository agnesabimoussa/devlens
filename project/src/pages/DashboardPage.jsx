import { useEffect, useState } from 'react';
import { Card, DonutChart, ProgressBar, Text, Flex, Grid, Metric, BadgeDelta, Title } from '@tremor/react';
import axios from 'axios';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { useLocation } from 'react-router-dom';
import styles from './DashboardPage.module.css';
import Navbar from '../components/Navbar';

const data = [
  { name: 'Completed', value: 70 },
  { name: 'In Progress', value: 20 },
  { name: 'Pending', value: 10 },
];

export default function DashboardPage() {
  // Try to get token from state, then fallback to localStorage
  const { state } = useLocation();
  const sessionTokenFromState = state?.SessionToken;
  const sessionTokenFromStorage = localStorage.getItem("session_token");
  const SessionToken = sessionTokenFromState || sessionTokenFromStorage;

  const [error, setError] = useState(null);
  const [isLoading, setLoading] = useState(true);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [name, setName] = useState(null);
  const [totalComments, setTotalComments] = useState(0);
  const [syncDate, setSyncDate] = useState(null);
  const [totalRepos, setTotalRepos] = useState(0);
  const [topIssue, setTopIssue] = useState(null);
  const [tip, setTip] = useState(null);
  // NAMING, LOGIC, PERFORMANCE, SECURITY, STYLE, TEST, DOCS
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
      metric: topIssue || "None",
      delta: "Classification",
      deltaType: topIssue === "UNKNOWN" ? "moderateDecrease" : "unchanged",
    },
    {
      title: "Last Synced",
      metric: syncDate && syncDate !== "Never" ? formatDistanceToNow(parseISO(syncDate), { addSuffix: true }) : "Never",
      delta: "Status",
      deltaType: syncDate === "Never" ? "decrease" : "unchanged",
    },
  ];

  const chartData = [
    { name: 'Naming', value: totalNamingIssues },
    { name: 'Logic', value: totalLogicIssues },
    { name: 'Performance', value: totalPerformanceIssues },
    { name: 'Security', value: totalSecurityIssues },
    { name: 'Style', value: totalStyleIssues },
    { name: 'Test', value: totalTestIssues },
    { name: 'Docs', value: totalDocsIssues },
  ].filter(d => d.value > 0);

  // call get-dashboard-data endpoint to get the data for the dashboard
  const loadData = async () => {
    if (!SessionToken) {
      console.error("No SessionToken found in location.state");
      setError("Please log in again to access the dashboard.");
      setLoading(false);
      return;
    }
    try {
      const response = await axios.post('/api/sync/dashboard-data', { SessionToken: SessionToken });
      const d = response.data;

      setAvatarUrl(d.avatarUrl);
      setName(d.name);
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

  const reloadData = () => {
    loadData();
  }

  // refresh -> reset state and call api to fetch from github again
  useEffect(() => {
    reloadData();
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
          <div className="p-8">
            <Title className="text-3xl font-bold">Project Insights</Title>
            <Text>Welcome back, {name}. Review your code quality metrics below.</Text>

            <Grid numItemsSm={2} numItemsLg={4} className="gap-6 mt-6">
              {kpiData.map((item) => (
                <Card key={item.title}>
                  <Text>{item.title}</Text>
                  <Flex justifyContent="start" alignItems="baseline" className="space-x-3 truncate">
                    <Metric>{item.metric}</Metric>
                    <BadgeDelta deltaType={item.deltaType}>{item.delta}</BadgeDelta>
                  </Flex>
                </Card>
              ))}
            </Grid>

            {tip && (
              <Card className="mt-8 bg-blue-50 border-blue-200">
                <Text className="font-semibold text-blue-800">Recommendation Based on Top Issues:</Text>
                <Text className="mt-1 text-blue-700 italic">"{tip}"</Text>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-6xl mt-8">
              <Card>
                <Title>Issue Distribution</Title>
                <DonutChart
                  className="mt-6"
                  data={chartData.length > 0 ? chartData : [{ name: 'No Issues', value: 1 }]}
                  category="value"
                  index="name"
                  colors={["blue", "cyan", "indigo", "rose", "emerald", "amber", "gray"]}
                />
              </Card>

              <Card>
                <Title>Knowledge Repository Health</Title>
                <Text className="mt-4">Quality Analysis Coverage</Text>
                <ProgressBar value={totalComments > 0 ? 100 : 0} className="mt-2" color="blue" />

                <div className="mt-8">
                  <Text>Issue Classification Balance</Text>
                  <Flex className="mt-4">
                    <Text>Critical (Logic/Security)</Text>
                    <Text>{totalComments > 0 ? Math.round(((totalLogicIssues + totalSecurityIssues) / totalComments) * 100) : 0}%</Text>
                  </Flex>
                  <ProgressBar value={totalComments > 0 ? ((totalLogicIssues + totalSecurityIssues) / totalComments) * 100 : 0} className="mt-2" color="rose" />

                  <Flex className="mt-4">
                    <Text>Maintainability (Naming/Style/Docs)</Text>
                    <Text>{totalComments > 0 ? Math.round(((totalNamingIssues + totalStyleIssues + totalDocsIssues) / totalComments) * 100) : 0}%</Text>
                  </Flex>
                  <ProgressBar value={totalComments > 0 ? ((totalNamingIssues + totalStyleIssues + totalDocsIssues) / totalComments) * 100 : 0} className="mt-2" color="emerald" />
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
