"use client";

import styles from "./ViewUserModal.module.css";

function ViewUserModal({ currentUser, onClose }) {
  if (!currentUser) return null;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatRole = (role) => {
    if (!role) return "—";

    return role
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const InfoItem = ({ label, value }) => (
    <div className={styles.infoItem}>
      <span className={styles.infoLabel}>{label}</span>
      <span className={styles.infoValue}>{value ?? "—"}</span>
    </div>
  );

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headingContainer}>
            <h2 className={styles.heading}>User Information</h2>
            <p className={styles.subHeading}>
              View complete user profile and account details.
            </p>
          </div>

          <button className={styles.closeBtn} onClick={onClose} type="button">
            ✕
          </button>
        </div>

        {/* Profile Overview */}
        <div className={styles.profileOverview}>
          <div className={styles.profileAvatar}>
            {currentUser?.profileImage?.url ? (
              <img src={currentUser.profileImage.url} alt={currentUser.name} />
            ) : (
              <span>{currentUser?.name?.charAt(0)?.toUpperCase() || "U"}</span>
            )}
          </div>

          <div className={styles.profileDetails}>
            <h3>{currentUser.name || "Unnamed User"}</h3>
            <p>{currentUser.email || "—"}</p>

            <div className={styles.profileBadges}>
              <span className={styles.roleBadge}>
                {formatRole(currentUser.role)}
              </span>

              <span
                className={`${styles.statusBadge} ${
                  currentUser.isActive
                    ? styles.activeBadge
                    : styles.inactiveBadge
                }`}
              >
                {currentUser.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className={styles.viewSection}>
          <h3 className={styles.viewSectionTitle}>Personal Information</h3>

          <div className={styles.infoGrid}>
            <InfoItem label="Full Name" value={currentUser.name} />
            <InfoItem label="Email Address" value={currentUser.email} />
            <InfoItem label="Phone Number" value={currentUser.phone} />
            <InfoItem label="User Role" value={formatRole(currentUser.role)} />
          </div>
        </div>

        {/* Account Information */}
        <div className={styles.viewSection}>
          <h3 className={styles.viewSectionTitle}>Account Information</h3>

          <div className={styles.infoGrid}>
            <InfoItem
              label="Account Status"
              value={currentUser.isActive ? "Active" : "Inactive"}
            />

            <InfoItem label="User ID" value={currentUser._id} />

            <InfoItem
              label="Created At"
              value={formatDate(currentUser.createdAt)}
            />

            <InfoItem
              label="Last Updated"
              value={formatDate(currentUser.updatedAt)}
            />

            <InfoItem
              label="Created By"
              value={
                typeof currentUser.createdBy === "object"
                  ? currentUser.createdBy?.name
                  : currentUser.createdBy || "—"
              }
            />
          </div>
        </div>

        {/* Target Information */}
        <div className={styles.viewSection}>
          <h3 className={styles.viewSectionTitle}>Target Information</h3>

          <div className={styles.infoGrid}>
            <InfoItem
              label="Assigned Target"
              value={Number(currentUser.target || 0).toLocaleString("en-IN")}
            />
          </div>
        </div>

        {/* Incentive Information */}
        <div className={styles.viewSection}>
          <h3 className={styles.viewSectionTitle}>Incentive Information</h3>

          <div className={styles.infoGrid}>
            <InfoItem
              label="Incentive Status"
              value={currentUser?.incentive?.isEnabled ? "Enabled" : "Disabled"}
            />

            <InfoItem
              label="Incentive Type"
              value={
                currentUser?.incentive?.type === "percentage"
                  ? "Percentage"
                  : currentUser?.incentive?.type === "fixed"
                    ? "Fixed Amount"
                    : "—"
              }
            />

            <InfoItem
              label="Incentive Rate"
              value={
                currentUser?.incentive?.type === "percentage"
                  ? `${currentUser?.incentive?.rate ?? 0}%`
                  : `₹${Number(
                      currentUser?.incentive?.rate ?? 0,
                    ).toLocaleString("en-IN")}`
              }
            />
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button type="button" className={styles.cancelBtn} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ViewUserModal;
