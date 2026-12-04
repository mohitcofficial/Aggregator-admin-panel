"use client";

import {
  Activity,
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  History,
  Info,
  Pencil,
  PlusCircle,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import LeadApiServices from "@/services/api/Lead.api.services";
import styles from "./page.module.css";

const PAGE_SIZE = 25;

const activityConfig = {
  created: {
    label: "Created",
    className: "created",
    icon: PlusCircle,
  },
  updated: {
    label: "Updated",
    className: "updated",
    icon: Pencil,
  },
  deleted: {
    label: "Deleted",
    className: "deleted",
    icon: Trash2,
  },
};

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getInitials = (name = "") => {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "NA"
  );
};

const formatFieldName = (field = "") => {
  return field
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
};

const formatChangeValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "Not provided";
  }

  if (typeof value === "object") {
    return JSON.stringify(value, null, 2);
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return String(value);
};

const LeadActivities = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activityType, setActivityType] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [openPopover, setOpenPopover] = useState(null);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    hasPrevPage: false,
    hasNextPage: false,
  });

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setCurrentPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch activities
  const fetchActivities = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setOpenPopover(null);

        const response = await LeadApiServices.getAllLeadActivities({
          page: currentPage,
          limit: PAGE_SIZE,
          search: debouncedSearch,
          activityType,
        });

        if (!response.success) {
          throw new Error(response.message || "Unable to fetch activities");
        }

        setActivities(response.activities || response.data || []);

        const pageData = response.pagination || {};

        const totalPages = pageData.totalPages ?? response.totalPages ?? 1;

        setPagination({
          total:
            pageData.totalActivities ?? pageData.total ?? response.total ?? 0,
          totalPages: Math.max(1, totalPages),
          hasPrevPage: pageData.hasPrevPage ?? currentPage > 1,
          hasNextPage: pageData.hasNextPage ?? currentPage < totalPages,
        });
      } catch (error) {
        console.error("Fetch activities error:", error);

        toast.error(
          error.response?.data?.message ||
            error.message ||
            "Failed to load activities",
        );

        setActivities([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [currentPage, debouncedSearch, activityType],
  );

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const handleRefresh = () => {
    fetchActivities(true);
  };

  const getActivityInfo = (type) => {
    return (
      activityConfig[type?.toLowerCase()] || {
        label: type || "Activity",
        className: "default",
        icon: Activity,
      }
    );
  };

  const getLeadName = (activity) => {
    return (
      activity.metadata?.leadName ||
      activity.leadId?.name ||
      activity.leadName ||
      "Unknown Lead"
    );
  };

  const getEmployeeName = (activity) => {
    const employee = activity.performedBy;

    if (typeof employee === "object" && employee !== null) {
      return employee.name || "Unknown Employee";
    }

    return activity.performedByName || "Unknown Employee";
  };

  const getMetadataSummary = (activity) => {
    const metadata = activity.metadata || {};

    if (metadata.changes?.length) {
      return `${metadata.changes.length} field(s) modified`;
    }

    if (metadata.followUpNote) {
      return `Follow-up: ${metadata.followUpNote}`;
    }

    if (metadata.followUpDate) {
      return `Follow-up date: ${formatDate(metadata.followUpDate)}`;
    }

    if (metadata.phoneNumber) {
      return `Phone: ${metadata.phoneNumber}`;
    }

    return "";
  };

  const startRecord =
    pagination.total === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;

  const endRecord = Math.min(currentPage * PAGE_SIZE, pagination.total);

  return (
    <div className={styles.container}>
      {/* Header */}

      <div className={styles.pageHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.headerIcon}>
            <History size={23} />
          </div>

          <div>
            <h1>Lead Activities</h1>
            <p>Track all actions and updates performed on leads.</p>
          </div>
        </div>

        <button
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={loading || refreshing}
        >
          <RefreshCw size={16} className={refreshing ? styles.spinning : ""} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Activity Panel */}

      <div className={styles.activityPanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Activity History</h2>
            <p>Recent actions across all leads</p>
          </div>

          <span className={styles.recordCount}>
            Total: {pagination.total} Records
          </span>
        </div>

        {/* Loading */}

        {loading ? (
          <div className={styles.loadingContainer}>
            {[...Array(5)].map((_, index) => (
              <div className={styles.skeletonRow} key={index}>
                <div className={styles.skeletonIcon} />

                <div className={styles.skeletonContent}>
                  <div className={styles.skeletonLine} />
                  <div className={styles.skeletonLineSmall} />
                </div>
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          /* Empty State */

          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <Activity size={30} />
            </div>

            <h3>No activities found</h3>

            <p>
              {search || activityType
                ? "Try changing your search or filters."
                : "Activities will appear here when actions are performed on leads."}
            </p>
          </div>
        ) : (
          /* Activities */

          <div className={styles.activityList}>
            {activities.map((activity) => {
              const config = getActivityInfo(activity.activityType);

              const Icon = config.icon;

              const leadName = getLeadName(activity);
              const employeeName = getEmployeeName(activity);

              const metadataSummary = getMetadataSummary(activity);

              const changes = activity.metadata?.changes || [];

              const hasChanges = changes.length > 0;

              const isOpen = openPopover === activity._id;

              return (
                <div className={styles.activityItem} key={activity._id}>
                  {/* Activity Icon */}

                  <div
                    className={`${styles.activityIcon} ${
                      styles[config.className]
                    }`}
                  >
                    <Icon size={19} />
                  </div>

                  {/* Activity Content */}

                  <div className={styles.activityContent}>
                    <div className={styles.activityTop}>
                      <div className={styles.activityMain}>
                        <div className={styles.activityTitle}>
                          <span className={styles.leadName}>{leadName}</span>

                          <span
                            className={`${styles.activityBadge} ${
                              styles[config.className]
                            }`}
                          >
                            {config.label}
                          </span>
                        </div>

                        <p className={styles.description}>
                          {activity.description || "Activity recorded"}
                        </p>

                        {metadataSummary && (
                          <div className={styles.metadataSummary}>
                            <FileText size={13} />
                            <span>{metadataSummary}</span>
                          </div>
                        )}
                      </div>

                      {/* Date and Time */}

                      <div className={styles.activityTime}>
                        <span>
                          <CalendarDays size={14} />
                          {formatDate(activity.createdAt)}
                        </span>

                        <span>
                          <Clock3 size={14} />
                          {formatTime(activity.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* Footer */}

                    <div className={styles.activityFooter}>
                      <div className={styles.employeeInfo}>
                        <div className={styles.employeeAvatar}>
                          {getInitials(employeeName)}
                        </div>

                        <span>{employeeName}</span>
                      </div>

                      <div className={styles.activityActions}>
                        {/* Changes Info */}

                        {hasChanges && (
                          <div
                            className={`${styles.infoWrapper} ${
                              isOpen ? styles.infoOpen : ""
                            }`}
                          >
                            <button
                              type="button"
                              className={styles.infoButton}
                              aria-label="View activity changes"
                              aria-expanded={isOpen}
                              aria-haspopup="true"
                              onClick={() =>
                                setOpenPopover(isOpen ? null : activity._id)
                              }
                            >
                              <Info size={15} />
                              <span>View Changes</span>
                            </button>

                            <div className={styles.infoPopover}>
                              <div className={styles.popoverHeader}>
                                <div>
                                  <h4>Changes Made</h4>
                                  <p>{changes.length} fields modified</p>
                                </div>

                                <span className={styles.changeCount}>
                                  {changes.length}
                                </span>
                              </div>

                              <div className={styles.changesList}>
                                {changes.map((change, index) => (
                                  <div
                                    className={styles.changeItem}
                                    key={`${change.field}-${index}`}
                                  >
                                    <div className={styles.changeField}>
                                      <span>
                                        {formatFieldName(change.field)}
                                      </span>

                                      <span className={styles.changedLabel}>
                                        Changed
                                      </span>
                                    </div>

                                    <div className={styles.changeValues}>
                                      <div className={styles.oldValue}>
                                        <span>Previous Value</span>

                                        <p>
                                          {formatChangeValue(change.oldValue)}
                                        </p>
                                      </div>

                                      <div className={styles.newValue}>
                                        <span>New Value</span>

                                        <div className={styles.valueArrow}>
                                          <ArrowRight size={13} />
                                        </div>

                                        <p>
                                          {formatChangeValue(change.newValue)}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        <span className={styles.activityId}>
                          ID:{" "}
                          {String(activity._id || "")
                            .slice(-8)
                            .toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}

        {!loading && activities.length > 0 && (
          <div className={styles.pagination}>
            <p>
              Showing{" "}
              <strong>
                {startRecord}-{endRecord}
              </strong>{" "}
              of <strong>{pagination.total}</strong> activities
            </p>

            <div className={styles.paginationControls}>
              <button
                disabled={!pagination.hasPrevPage}
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
              </button>

              <span className={styles.pageIndicator}>
                Page <strong>{currentPage}</strong> of{" "}
                <strong>{pagination.totalPages}</strong>
              </span>

              <button
                disabled={!pagination.hasNextPage}
                onClick={() => setCurrentPage((prev) => prev + 1)}
                aria-label="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadActivities;
