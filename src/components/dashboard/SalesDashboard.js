"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getDate } from "@/utils/convertDate";
import { CalendarMonth, Close } from "@mui/icons-material";
import {
  BriefcaseBusiness,
  CheckCircle2,
  ChevronDown,
  IndianRupee,
  RefreshCw,
  Target,
  TrendingUp,
  UserRound,
  Users,
} from "lucide-react";
import { DateRange } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

import styles from "./dashboard.module.css";

import EmployeePerformanceTable from "./EmployeePerformanceTable";
import SalesCharts from "./SalesCharts";
import DashboardApiServices from "@/services/api/Dashboard.api.services";
import toast from "react-hot-toast";

const formatINR = (value = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const today = new Date();

const initialDateRange = [
  {
    startDate: new Date(today.getFullYear(), today.getMonth(), 1),
    endDate: today,
    key: "selection",
  },
];

// Handles API responses shaped as { success: true, data: {...} }
// as well as responses where the payload is returned directly.
const unwrapResponse = (response) => response?.data ?? response ?? {};

const getCurrentValue = (item) => {
  if (item && typeof item === "object" && "current" in item) {
    return Number(item.current) || 0;
  }

  return Number(item) || 0;
};

const getComparisonText = (item) => {
  if (!item || typeof item !== "object") return "—";

  const percentage = Number(item.percentage);

  if (!Number.isFinite(percentage)) return "—";

  const sign = percentage > 0 ? "+" : "";
  return `${sign}${percentage.toFixed(1)}%`;
};

const getComparisonLabel = (item) => {
  if (!item || typeof item !== "object") return "vs previous period";

  const direction = item.direction;

  if (direction === "up") return "vs previous period";
  if (direction === "down") return "vs previous period";

  return "vs previous period";
};

const getDateInputValue = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getArray = (value) => (Array.isArray(value) ? value : []);

const mergeWeeklyData = (weeks = []) => {
  return weeks.map((item) => ({
    week: item.week,

    leads: item.leads?.current ?? 0,
    previousLeads: item.leads?.previous ?? 0,

    conversions: item.conversions?.current ?? 0,
    previousConversions: item.conversions?.previous ?? 0,

    profit: item.profit?.current ?? 0,
    previousProfit: item.profit?.previous ?? 0,
  }));
};

export default function SalesDashboard() {
  const [employeeId, setEmployeeId] = useState("all");
  const [revenueYear, setRevenueYear] = useState(String(today.getFullYear()));

  const [dateRange, setDateRange] = useState(initialDateRange);
  const [appliedDateRange, setAppliedDateRange] = useState(initialDateRange);

  const [showDatePicker, setShowDatePicker] = useState(false);

  const [summary, setSummary] = useState(null);
  const [leadFunnel, setLeadFunnel] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [salesOverview, setSalesOverview] = useState(null);

  const [loading, setLoading] = useState(true);

  const startDate = getDateInputValue(appliedDateRange[0].startDate);

  const endDate = getDateInputValue(appliedDateRange[0].endDate);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);

      const [
        summaryResponse,
        funnelResponse,
        monthlyResponse,
        overviewResponse,
      ] = await Promise.all([
        DashboardApiServices.getDashboardSummary(
          startDate,
          endDate,
          employeeId,
        ),

        DashboardApiServices.getLeadFunnel(employeeId, startDate, endDate),

        DashboardApiServices.getMonthlyRevenue(revenueYear, employeeId),

        DashboardApiServices.getSalesOverview(employeeId),
      ]);

      const summaryData = unwrapResponse(summaryResponse);
      const funnelData = unwrapResponse(funnelResponse);
      const monthlyRevenueData = unwrapResponse(monthlyResponse);
      const overviewData = unwrapResponse(overviewResponse);

      setSummary(summaryData);

      // Supports either a direct array or a wrapped array.
      setLeadFunnel([
        {
          name: "Total Leads",
          value: funnelData?.funnel?.leads.count,
          percentage: funnelData?.funnel?.leads.percentage,
          fill: "#164f63",
        },
        {
          name: "Interested",
          value: funnelData?.funnel?.interested.count,
          percentage: funnelData?.funnel?.interested.percentage,
          fill: "#3b82f6",
        },
        {
          name: "Converted",
          value: funnelData?.funnel?.converted.count,
          percentage: funnelData?.funnel?.converted.percentage,
          fill: "#16a34a",
        },
      ]);

      setMonthlyData(
        getArray(
          monthlyRevenueData.monthlyRevenue ??
            monthlyRevenueData.monthlyData ??
            monthlyRevenueData.revenue ??
            monthlyRevenueData,
        ),
      );

      setSalesOverview(overviewData);
    } catch (err) {
      console.error("Dashboard API error:", err);
      toast.error("Unable to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, employeeId, revenueYear]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const kpis = summary?.kpis ?? {};

  const employeeRows = useMemo(() => {
    return getArray(summary?.employeePerformance).map((employee) => ({
      ...employee,
      id: employee.employeeId,
      name: employee.employeeName,
      role: employee.employeeRole,
    }));
  }, [summary]);

  const employees = useMemo(() => {
    return getArray(summary?.employeePerformance);
  }, [summary]);

  const selectedEmployee = employees.find(
    (employee) => employee.employeeId === employeeId,
  );

  const weeklyData = useMemo(
    () => mergeWeeklyData(salesOverview?.weeks),
    [salesOverview],
  );

  const revenue = getCurrentValue(salesOverview?.summary?.revenue);

  const cards = [
    {
      label: "Total Leads",
      value: getCurrentValue(kpis.totalLeads).toLocaleString("en-IN"),
      comparison: kpis.totalLeads,
      icon: Users,
      tone: "purple",
    },
    {
      label: "Conversions",
      value: getCurrentValue(kpis.totalConversions).toLocaleString("en-IN"),
      comparison: kpis.totalConversions,
      icon: CheckCircle2,
      tone: "green",
    },
    {
      label: "Revenue",
      value: formatINR(revenue),
      comparison: salesOverview?.summary?.revenue,
      icon: IndianRupee,
      tone: "orange",
    },
    {
      label: "Conversion Rate",
      value: `${getCurrentValue(kpis.conversionRate).toFixed(1)}%`,
      comparison: kpis.conversionRate,
      icon: TrendingUp,
      tone: "blue",
    },
    {
      label: "Profit",
      value: formatINR(getCurrentValue(kpis.totalProfit)),
      comparison: kpis.totalProfit,
      icon: Target,
      tone: "purple",
    },
  ];

  const handleApplyDateRange = () => {
    setAppliedDateRange(dateRange);
    setShowDatePicker(false);
  };

  const handleResetFilters = () => {
    setDateRange(initialDateRange);
    setAppliedDateRange(initialDateRange);
    setEmployeeId("all");
    setRevenueYear(String(today.getFullYear()));
    setShowDatePicker(false);
  };

  const handleRefresh = () => {
    fetchDashboardData();
  };

  return (
    <main className={styles.page}>
      <section className={styles.content}>
        <div className={styles.pageHeading}>
          <div>
            <p className={styles.eyebrow}>PERFORMANCE CENTER</p>
            <h1>Sales Dashboard</h1>
            <p className={styles.subtitle}>
              Track your sales performance and growth.
            </p>
          </div>

          <div className={styles.filters}>
            {/* DATE FILTER */}
            <div className={styles.dateFilterWrapper}>
              <button
                className={`${styles.filterControl} ${styles.dateButton}`}
                onClick={() => setShowDatePicker((prev) => !prev)}
                type="button"
              >
                <CalendarMonth />

                <span>
                  <small>Date Range</small>
                  <strong>
                    {getDate(appliedDateRange[0].startDate)} -{" "}
                    {getDate(appliedDateRange[0].endDate)}
                  </strong>
                </span>
              </button>

              {showDatePicker && (
                <div className={styles.datePicker}>
                  <div className={styles.datePickerHeader}>
                    <h4>Select Date Range</h4>

                    <button
                      type="button"
                      onClick={() => {
                        setDateRange(appliedDateRange);
                        setShowDatePicker(false);
                      }}
                    >
                      <Close />
                    </button>
                  </div>

                  <DateRange
                    ranges={dateRange}
                    onChange={(ranges) => setDateRange([ranges.selection])}
                    minDate={new Date(2024, 0, 1)}
                    maxDate={new Date()}
                    moveRangeOnFirstSelection={false}
                    rangeColors={["#164f63"]}
                  />

                  <div className={styles.datePickerActions}>
                    <button
                      type="button"
                      onClick={() => setDateRange(initialDateRange)}
                    >
                      Reset
                    </button>

                    <button type="button" onClick={handleApplyDateRange}>
                      Apply Date Range
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* EMPLOYEE FILTER */}
            <label className={styles.filterControl}>
              <UserRound size={17} />

              <select
                value={employeeId}
                onChange={(event) => setEmployeeId(event.target.value)}
                aria-label="Filter by employee"
              >
                <option value="all">All Employees</option>

                {employees.map((employee) => (
                  <option key={employee.employeeId} value={employee.employeeId}>
                    {employee.employeeName}
                  </option>
                ))}
              </select>

              <ChevronDown className={styles.selectChevron} size={15} />
            </label>

            <button
              className={styles.refreshButton}
              onClick={handleRefresh}
              title="Refresh dashboard"
              aria-label="Refresh dashboard"
              disabled={loading}
            >
              <RefreshCw size={18} className={loading ? styles.spinning : ""} />
            </button>
          </div>
        </div>

        {/* KPI CARDS */}
        <div className={styles.kpiGrid}>
          {cards.map(({ label, value, comparison, icon: Icon, tone }) => (
            <article className={styles.kpiCard} key={label}>
              <div className={`${styles.kpiIcon} ${styles[tone]}`}>
                <Icon size={23} strokeWidth={2.1} />
              </div>

              <div className={styles.kpiText}>
                <p>{label}</p>

                <strong>{loading ? "—" : value}</strong>

                <small>
                  <span>{getComparisonText(comparison)}</span>{" "}
                  {getComparisonLabel(comparison)}
                </small>
              </div>
            </article>
          ))}
        </div>

        {/* EMPLOYEE PERFORMANCE */}
        {employeeId === "all" ? (
          <EmployeePerformanceTable employees={employeeRows} />
        ) : (
          <section className={styles.employeeDetail}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.headingAccent} />
                <h2>
                  {selectedEmployee?.employeeName || "Employee"} — Performance
                  Summary
                </h2>
              </div>

              <span className={styles.employeeTag}>Individual view</span>
            </div>

            <div className={styles.detailGrid}>
              <div className={styles.detailMetric}>
                <BriefcaseBusiness size={19} />
                <span>Leads taken</span>
                <strong>{getCurrentValue(kpis.totalLeads)}</strong>
              </div>

              <div className={styles.detailMetric}>
                <CheckCircle2 size={19} />
                <span>Conversions</span>
                <strong>{getCurrentValue(kpis.totalConversions)}</strong>
              </div>

              <div className={styles.detailMetric}>
                <TrendingUp size={19} />
                <span>Conversion rate</span>
                <strong>
                  {getCurrentValue(kpis.conversionRate).toFixed(1)}%
                </strong>
              </div>

              <div className={styles.detailMetric}>
                <Target size={19} />
                <span>Target achievement</span>
                <strong>
                  {getCurrentValue(kpis.targetAchievement).toFixed(1)}%
                </strong>
              </div>
            </div>
          </section>
        )}

        {/* CHARTS */}
        <SalesCharts
          weeklyData={weeklyData}
          monthlyData={monthlyData}
          funnelData={leadFunnel}
          revenueYear={revenueYear}
          onRevenueYearChange={setRevenueYear}
          employeeName={selectedEmployee?.employeeName}
        />

        <p className={styles.dataNote}>
          {loading
            ? "Loading dashboard data..."
            : `Showing performance from ${getDate(
                appliedDateRange[0].startDate,
              )} to ${getDate(appliedDateRange[0].endDate)}.`}
        </p>
      </section>
    </main>
  );
}
