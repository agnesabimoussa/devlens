import { useEffect, useState } from 'react';
import axios from 'axios';
import { Grid, Title, Text } from '@tremor/react';
import { parseISO } from 'date-fns';
import styles from './DashboardPage.module.css';
import Navbar from '../../../components/navigation/Navbar';
import Loader from '../../../components/loader/Loader';
import Error from "../../../components/error/Error";
import Insights from "../../../components/charts/Insights";
import Chart from "../../../components/charts/Chart";
import ProgressChart from "../../../components/charts/ProgressChart";
import AlertCard from "../../../components/charts/AlertCard";
// import { categoryColors, categoryHexColors } from "../../../colors/CategoryColors";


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

  const sentenceCase = (value) => {
    if (!value) return value;
    const s = String(value).toLowerCase();
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  const formatBeirutDateTime = (isoString) => {
    if (!isoString || isoString === "Never") return "Never";
    const date = parseISO(isoString);
    if (Number.isNaN(date.getTime())) return "Never";
    return date.toLocaleString("en-LB", {
      timeZone: "Asia/Beirut",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const topIssueCount = (() => {
    switch (String(topIssue || "").toUpperCase()) {
      case "NAMING":
        return totalNamingIssues;
      case "LOGIC":
        return totalLogicIssues;
      case "PERFORMANCE":
        return totalPerformanceIssues;
      case "SECURITY":
        return totalSecurityIssues;
      case "STYLE":
        return totalStyleIssues;
      case "TEST":
        return totalTestIssues;
      case "DOCS":
        return totalDocsIssues;
      case "UNKNOWN":
        return totalUnknownIssues;
      default:
        return 0;
    }
  })();

  // Insights data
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
      metric: sentenceCase(topIssue || "NO ISSUES"),
      delta: "Classification",
      deltaType: topIssue === "UNKNOWN" ? "moderateDecrease" : "unchanged",
    },
    {
      title: "Last Synced",
      metric: formatBeirutDateTime(syncDate),
      delta: "Status",
      deltaType: syncDate === "Never" ? "decrease" : "unchanged",
    },
  ];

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

  // temp error fix for build errors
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


  // call get-dashboard-data endpoint to get the data for the dashboard
  const loadData = async () => {
    if (!SessionToken) {
      console.error("No session found");
      setError("Please log in again to access the dashboard.");
      setLoading(false);
      return;
    }
    try {
      // refresh data
      // get dashboard data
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
      // console.log(d);
    }
    catch (error) {
      setError('Failed to load dashboard data. Please try again later.');
      // console.log(error);
    }
    finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // reset all states when component mounts
    setError(null);
    setAvatarUrl(null);
    setName(null);
    setTotalComments(0);
    setTotalRepos(0);
    setSyncDate(null);
    setTopIssue(null);
    setTip(null);
    setTotalNamingIssues(0);
    setTotalLogicIssues(0);
    setTotalPerformanceIssues(0);
    setTotalSecurityIssues(0);
    setTotalStyleIssues(0);
    setTotalTestIssues(0);
    setTotalDocsIssues(0);
    setTotalUnknownIssues(0);
    loadData();
  }, []);

  return (
    <main className={styles.page}>
      {/* navigation bar - links */}
      <Navbar token={SessionToken} />

      <div className={styles.content}>
      {/* Loading */}
        {isLoading ? (
          <div className={styles.loaderContainer}>
            <Loader message="Loading dashboard data..." noCard />
          </div>

          // error message
        ) : error ? (
          <Error message={error}/>

          // Dashboard
        ) : (
          // Title
          <div className="w-full max-w-6xl mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-2">
              <div>
                <Title className="text-2xl font-bold text-white tracking-tight"> Summary Dashboard </Title>
                <Text className="text-zinc-500 mt-1 text-sm">
                  {totalComments} comments across {totalRepos} repos • Last synced {formatBeirutDateTime(syncDate)}
                </Text>
              </div>
            </div>

            {/* Insights */}
            <Grid numItemsSm={2} numItemsLg={4} className="gap-4 mb-6">
              {kpiData.map((item) => (
                <Insights key={item.title}
                          title={item.title}
                          metric={item.metric}
                          delta={item.delta}
                          deltaType={item.deltaType} />
              ))}
            </Grid>

            <Grid numItemsLg={3} className="gap-4 mb-8">
              {topIssue && topIssue !== "NO ISSUES" && (
                <AlertCard text="top Issue"
                            description={totalComments > 0
                              ? `${Math.round((topIssueCount / totalComments) * 100)}% of comments are about ${String(topIssue).toLowerCase()}.`
                              : "No issues detected in your codebase. Great job!"}/>
              )}

              <AlertCard text="Achievement"
                        description={totalComments === 0 ?
                          "Zero open comments! High quality maintained."
                          :
                          "Actively monitoring " + totalRepos + " repositories."} />

              <AlertCard text="Tip of the Month"
                        description={tip || "Keep maintaining your code standards."} />
            </Grid>
              {/* Donut chart */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Chart title="Breakdown by Category"
                      totalComments={totalComments}
                      chartData={chartData}
                      categoryColors={categoryColors}
                      categoryHexColors={categoryHexColors} />

              {/* ProgressChart */}
              <ProgressChart title="Category Impact"
                            totalComments={totalComments}
                            totalNamingIssues={totalNamingIssues}
                            totalLogicIssues={totalLogicIssues}
                            totalPerformanceIssues={totalPerformanceIssues}
                            totalSecurityIssues={totalSecurityIssues}
                            totalStyleIssues={totalStyleIssues}
                            totalTestIssues={totalTestIssues}
                            totalDocsIssues={totalDocsIssues}
                            totalUnknownIssues={totalUnknownIssues}
                            categoryColors={categoryColors} />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
