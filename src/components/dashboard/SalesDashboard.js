"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getDate } from "@/utils/convertDate";
import { CalendarMonth, Close } from "@mui/icons-material";
import {
  AlertTriangle,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  IndianRupee,
  MessageCircle,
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

const overAllTarget = 600000;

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

const getCurrentMonthStartDate = () => {
  const today = new Date();

  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
    2,
    "0",
  )}-01`;
};

export default function SalesDashboard() {
  const [employeeId, setEmployeeId] = useState("all");
  const [allEmployees, setAllEmployees] = useState([]);
  const [revenueYear, setRevenueYear] = useState(String(today.getFullYear()));

  const [dateRange, setDateRange] = useState(initialDateRange);
  const [appliedDateRange, setAppliedDateRange] = useState(initialDateRange);

  const [showDatePicker, setShowDatePicker] = useState(false);

  const [summary, setSummary] = useState(null);
  const [currentMonthSummary, setCurrentMonthSummary] = useState(null);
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
        currentMonthSummary,
        funnelResponse,
        monthlyResponse,
        overviewResponse,
      ] = await Promise.all([
        DashboardApiServices.getDashboardSummary(
          startDate,
          endDate,
          employeeId,
        ),

        DashboardApiServices.getDashboardSummary(
          getCurrentMonthStartDate(),
          new Date().toISOString().split("T")[0],
          employeeId,
        ),

        DashboardApiServices.getLeadFunnel(employeeId, startDate, endDate),

        DashboardApiServices.getMonthlyRevenue(revenueYear, employeeId),

        DashboardApiServices.getSalesOverview(employeeId),
      ]);

      const summaryData = unwrapResponse(summaryResponse);
      const currentMonthData = unwrapResponse(currentMonthSummary);
      const funnelData = unwrapResponse(funnelResponse);
      const monthlyRevenueData = unwrapResponse(monthlyResponse);
      const overviewData = unwrapResponse(overviewResponse);

      setSummary(summaryData);
      setCurrentMonthSummary(currentMonthData);

      if (employeeId === "all") {
        setAllEmployees(getArray(summaryData?.employeePerformance));
      }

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
  const currentKpis = currentMonthSummary?.kpis ?? {};

  // Current month target calculations
  // const monthlyTarget =
  //   employeeId === "all"
  //     ? overAllTarget
  //     : (allEmployees || []).reduce(
  //         (total, employee) => total + (Number(employee.target) || 0),
  //         0,
  //       );

  // Monthly target
  const monthlyTarget =
    employeeId === "all"
      ? overAllTarget
      : Number(
          allEmployees?.find((employee) => employee.employeeId === employeeId)
            ?.target,
        ) || 0;

  // Revenue generated this month
  const currentMonthRevenue = Math.max(
    0,
    Number(getCurrentValue(currentKpis.totalProfit?.current)) || 0,
  );

  // Month calculations
  const daysInMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0,
  ).getDate();

  const daysElapsed = today.getDate();
  const daysLeft = daysInMonth - daysElapsed;

  // Actual target achievement
  const targetAchievement =
    monthlyTarget > 0 ? (currentMonthRevenue / monthlyTarget) * 100 : 0;

  const progressPercentage = Math.min(targetAchievement, 100);

  // Expected revenue based on elapsed days
  const expectedRevenue = monthlyTarget * (daysElapsed / daysInMonth);

  // Expected achievement percentage
  const expectedAchievement = (daysElapsed / daysInMonth) * 100;

  // Compare actual revenue with expected revenue
  const revenueDifference = currentMonthRevenue - expectedRevenue;

  const achievementDifference = targetAchievement - expectedAchievement;

  // Status
  const isBehindTarget = monthlyTarget > 0 && revenueDifference < 0;

  const isTargetAchieved =
    monthlyTarget > 0 && currentMonthRevenue >= monthlyTarget;

  // Remaining target
  const remainingTarget = Math.max(monthlyTarget - currentMonthRevenue, 0);

  // Required daily revenue
  const dailyRequired =
    daysLeft > 0 ? remainingTarget / daysLeft : remainingTarget;

  // Projected month-end revenue
  const projectedRevenue =
    daysElapsed > 0 ? (currentMonthRevenue / daysElapsed) * daysInMonth : 0;

  // Status based on expected revenue
  const targetStatus =
    monthlyTarget <= 0
      ? "warning"
      : isTargetAchieved
        ? "achieved"
        : revenueDifference >= 0
          ? "good"
          : "danger";

  // Performance message
  const performanceMessage =
    monthlyTarget <= 0
      ? "Monthly target not configured."
      : isTargetAchieved
        ? `Congratulations! ${employeeId === "all" ? "We have" : "Employee has"} achieved ${employeeId === "all" ? "pir" : "his/her"} monthly target.`
        : isBehindTarget
          ? `${employeeId === "all" ? "We are" : "Employee is"} falling behind ${employeeId === "all" ? "our" : "his/her"} expected sales pace.`
          : `Great progress! ${employeeId === "all" ? "We are" : "Employee is"} ahead of ${employeeId === "all" ? "our" : "his/her"} expected sales pace.`;

  const employeeRows = useMemo(() => {
    return getArray(summary?.employeePerformance).map((employee) => ({
      ...employee,
      id: employee.employeeId,
      name: employee.employeeName,
      role: employee.employeeRole,
    }));
  }, [summary]);

  const employees = allEmployees;

  const selectedEmployee = employees.find(
    (employee) => String(employee.employeeId) === String(employeeId),
  );

  const weeklyData = useMemo(
    () => mergeWeeklyData(salesOverview?.weeks),
    [salesOverview],
  );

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
      label: "Conversion Rate",
      value: `${getCurrentValue(kpis.conversionRate).toFixed(1)}%`,
      comparison: kpis.conversionRate,
      icon: TrendingUp,
      tone: "blue",
    },
    {
      label: "Avg Followups",
      value: getCurrentValue(kpis.avgFollowups).toLocaleString("en-IN"),
      comparison: kpis.avgFollowups,
      icon: MessageCircle,
      tone: "orange",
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
              Track Virtualxcel&apos;s sales performance and growth.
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

        <section className={styles.monthlyPerformance}>
          <div className={styles.performanceHeader}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.headingAccent} />
                <div>
                  <h2>
                    This Month Performance (
                    {today.toLocaleString("en-IN", {
                      month: "long",
                    })}
                    )
                  </h2>
                  <p>
                    Virtualxcel&apos;s target progress and monthly achievements
                  </p>
                </div>
              </div>

              <span className={`${styles.statusBadge} ${styles[targetStatus]}`}>
                {isTargetAchieved ? (
                  <CheckCircle2 size={14} />
                ) : isBehindTarget ? (
                  <AlertTriangle size={14} />
                ) : (
                  <TrendingUp size={14} />
                )}
                {isTargetAchieved
                  ? "Target Achieved"
                  : isBehindTarget
                    ? "Needs Attention"
                    : "On Track"}
              </span>
            </div>
          </div>

          <div className={styles.performanceMain}>
            {/* Target and achievement */}
            <div className={styles.targetOverview}>
              <div className={styles.targetIcon}>
                <Target size={30} />
              </div>

              <div className={styles.targetInfo}>
                <span>Monthly Revenue Target</span>
                <h3>
                  {monthlyTarget.toLocaleString("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 0,
                  })}
                </h3>
                <small>
                  {new Date().toLocaleDateString("en-IN", {
                    month: "long",
                    year: "numeric",
                  })}
                </small>
              </div>
            </div>

            <div className={styles.achievementOverview}>
              <span>Revenue Generated</span>
              <h3>
                {currentMonthRevenue.toLocaleString("en-IN", {
                  style: "currency",
                  currency: "INR",
                  maximumFractionDigits: 0,
                })}
              </h3>
              <span className={styles.achievementLabel}>
                {targetAchievement.toFixed(1)}% of target achieved
              </span>
            </div>

            <div className={styles.daysOverview}>
              <div className={styles.daysIcon}>
                <CalendarDays size={21} />
              </div>
              <div>
                <strong>{daysLeft}</strong>
                <span>Days remaining</span>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className={styles.targetProgress}>
            <div className={styles.progressHeading}>
              <span>Target Progress</span>
              <strong>{targetAchievement.toFixed(1)}%</strong>
            </div>

            <div className={styles.progressTrack}>
              <div
                className={`${styles.progressFill} ${styles[targetStatus]}`}
                style={{ width: `${progressPercentage}%` }}
              />
            </div>

            <div className={styles.progressLabels}>
              <span>
                Achieved: ₹{currentMonthRevenue.toLocaleString("en-IN")}
              </span>
              <span>Remaining: ₹{remainingTarget.toLocaleString("en-IN")}</span>
            </div>
          </div>

          {/* Performance statistics */}
          <div className={styles.performanceStats}>
            <div className={styles.performanceStat}>
              <span>Expected revenue by today</span>
              <strong>
                ₹{Math.round(expectedRevenue).toLocaleString("en-IN")}
              </strong>
              <small>Based on monthly target and elapsed days</small>
            </div>

            <div className={styles.performanceStat}>
              <span>Required daily revenue</span>
              <strong>
                ₹{Math.ceil(dailyRequired).toLocaleString("en-IN")}
              </strong>
              <small>To achieve the remaining target</small>
            </div>

            <div className={styles.performanceStat}>
              <span>Projected month-end revenue</span>
              <strong>
                ₹{Math.round(projectedRevenue).toLocaleString("en-IN")}
              </strong>
              <small>Based on current daily average</small>
            </div>
          </div>

          {/* Performance warning / success */}
          {monthlyTarget > 0 ? (
            <div
              className={`${styles.performanceAlert} ${styles[targetStatus]}`}
            >
              <div className={styles.alertIcon}>
                {isTargetAchieved ? (
                  <CheckCircle2 size={21} />
                ) : isBehindTarget ? (
                  <AlertTriangle size={21} />
                ) : (
                  <TrendingUp size={21} />
                )}
              </div>

              <div className={styles.alertContent}>
                <strong>{performanceMessage}</strong>

                <p>
                  {isTargetAchieved
                    ? `${employeeId === "all" ? "We have" : "Employee has"}  exceeded ${employeeId === "all" ? "our" : "his/her"} monthly target by ${formatINR(
                        currentMonthRevenue - monthlyTarget,
                      )}.`
                    : isBehindTarget
                      ? `${employeeId === "all" ? "We are" : "Employee is"} ${formatINR(
                          Math.abs(revenueDifference),
                        )} behind ${employeeId === "all" ? "our" : "his/her"} expected pace. ${employeeId === "all" ? "We" : "He/She"} need approximately ${formatINR(
                          dailyRequired,
                        )} per day over the remaining ${daysLeft} days.`
                      : `${employeeId === "all" ? "We are" : "Employee is"} ${formatINR(
                          revenueDifference,
                        )} ahead of ${employeeId === "all" ? "our" : "his/her"} expected pace. Keep maintaining the momentum!`}
                </p>
              </div>
            </div>
          ) : (
            <div className={`${styles.performanceAlert} ${styles.warning}`}>
              <div className={styles.alertIcon}>
                <AlertTriangle size={21} />
              </div>
              <div className={styles.alertContent}>
                <strong>Monthly target not configured</strong>
                <p>
                  Please contact your administrator to assign a monthly revenue
                  target.
                </p>
              </div>
            </div>
          )}
        </section>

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
