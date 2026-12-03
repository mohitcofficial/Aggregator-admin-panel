"use client";

import { useState } from "react";
import styles from "./AddUserModal.module.css";
import AdminApiServices from "@/services/api/Admin.api.services";
import toast from "react-hot-toast";

function AddUserModal({ onClose, fetchAllUsers }) {
  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "sales",
    isActive: true,

    profileImage: {
      public_id: "",
      url: "",
    },

    target: 0,

    incentive: {
      isEnabled: true,
      type: "percentage",
      rate: 0,
    },
  });

  const [loading, setLoading] = useState(false);

  const handleUserChange = (e) => {
    const { name, value, type, checked } = e.target;

    setUser((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleProfileImageChange = (e) => {
    const { name, value } = e.target;

    setUser((prev) => ({
      ...prev,
      profileImage: {
        ...prev.profileImage,
        [name]: value,
      },
    }));
  };

  const handleIncentiveChange = (e) => {
    const { name, value, type, checked } = e.target;

    setUser((prev) => ({
      ...prev,
      incentive: {
        ...prev.incentive,
        [name]: type === "checkbox" ? checked : value,
      },
    }));
  };

  const validateUser = () => {
    const trimmedUser = {
      ...user,
      name: user.name.trim(),
      email: user.email.trim(),
      phone: user.phone.trim(),
      password: user.password.trim(),
    };

    if (!trimmedUser.name) {
      toast.error("Name is required");
      return false;
    }

    if (!trimmedUser.email) {
      toast.error("Email is required");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedUser.email)) {
      toast.error("Please enter a valid email address");
      return false;
    }

    if (!trimmedUser.phone) {
      toast.error("Phone number is required");
      return false;
    }

    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(trimmedUser.phone)) {
      toast.error("Please enter a valid 10-digit phone number");
      return false;
    }

    if (!trimmedUser.password) {
      toast.error("Password is required");
      return false;
    }

    if (trimmedUser.password.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return false;
    }

    if (!Number.isFinite(Number(user.target)) || Number(user.target) < 0) {
      toast.error("Please enter a valid target");
      return false;
    }

    if (
      !Number.isFinite(Number(user.incentive.rate)) ||
      Number(user.incentive.rate) < 0
    ) {
      toast.error("Please enter a valid incentive rate");
      return false;
    }

    if (
      user.incentive.type === "percentage" &&
      Number(user.incentive.rate) > 100
    ) {
      toast.error("Percentage incentive cannot exceed 100%");
      return false;
    }

    return true;
  };

  const submitHandler = async () => {
    if (!validateUser()) return;

    setLoading(true);

    try {
      const payload = {
        ...user,
        name: user.name.trim(),
        email: user.email.trim().toLowerCase(),
        phone: user.phone.trim(),
        password: user.password.trim(),
        target: Number(user.target),
        incentive: {
          ...user.incentive,
          rate: Number(user.incentive.rate),
        },
      };

      let data;

      if (user.role === "admin" || user.role === "super_admin") {
        data = await AdminApiServices.createAdmin(payload);
      } else {
        data = await AdminApiServices.createUser(payload);
      }

      toast.success(data?.message || "User created successfully");

      await fetchAllUsers();
      onClose();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headingContainer}>
            <h2 className={styles.heading}>Add New User</h2>

            <p className={styles.subHeading}>
              Add a new team member and configure their account.
            </p>
          </div>

          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            disabled={loading}
          >
            ✕
          </button>
        </div>

        {/* Basic Information */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Basic Information</h3>

          <div className={styles.grid3}>
            <div className={styles.box}>
              <label className={styles.label}>Full Name *</label>
              <input
                className={styles.inputField}
                type="text"
                name="name"
                placeholder="Enter name"
                value={user.name}
                onChange={handleUserChange}
              />
            </div>

            <div className={styles.box}>
              <label className={styles.label}>Email *</label>
              <input
                className={styles.inputField}
                type="email"
                name="email"
                placeholder="Enter email"
                value={user.email}
                onChange={handleUserChange}
              />
            </div>

            <div className={styles.box}>
              <label className={styles.label}>Phone *</label>
              <input
                className={styles.inputField}
                type="tel"
                name="phone"
                placeholder="Enter 10-digit phone number"
                value={user.phone}
                onChange={handleUserChange}
                maxLength={10}
              />
            </div>
          </div>
        </div>

        {/* Account Settings */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Account Settings</h3>

          <div className={styles.grid3}>
            <div className={styles.box}>
              <label className={styles.label}>Password *</label>
              <input
                className={styles.inputField}
                type="password"
                name="password"
                placeholder="Enter password"
                value={user.password}
                onChange={handleUserChange}
                autoComplete="new-password"
              />
              <span className={styles.helperText}>Minimum 8 characters.</span>
            </div>

            <div className={styles.box}>
              <label className={styles.label}>User Role *</label>
              <select
                className={styles.selectOption}
                name="role"
                value={user.role}
                onChange={handleUserChange}
              >
                <option value="sales">Sales</option>
                <option value="operation">Operation</option>
                <option value="accounts">Accounts</option>
                <option value="admin">Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>

            <div className={styles.box}>
              <label className={styles.label}>Sales Target</label>
              <input
                className={styles.inputField}
                type="number"
                name="target"
                min="0"
                placeholder="Enter target"
                value={user.target}
                onChange={handleUserChange}
              />
            </div>
          </div>

          <div className={styles.statusRow}>
            <label className={styles.checkBoxLabel}>
              <input
                type="checkbox"
                name="isActive"
                checked={user.isActive}
                onChange={handleUserChange}
              />
              <span>Active Account</span>
            </label>
          </div>
        </div>

        {/* Profile Image */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Profile Image</h3>

          <div className={styles.grid2}>
            <div className={styles.box}>
              <label className={styles.label}>Image URL</label>
              <input
                className={styles.inputField}
                type="url"
                name="url"
                placeholder="Enter profile image URL"
                value={user.profileImage.url}
                onChange={handleProfileImageChange}
              />
            </div>

            <div className={styles.box}>
              <label className={styles.label}>Cloudinary Public ID</label>
              <input
                className={styles.inputField}
                type="text"
                name="public_id"
                placeholder="Enter Cloudinary public ID"
                value={user.profileImage.public_id}
                onChange={handleProfileImageChange}
              />
            </div>
          </div>

          {user.profileImage.url && (
            <div className={styles.imagePreview}>
              <img src={user.profileImage.url} alt="Profile preview" />
              <span>Profile Image Preview</span>
            </div>
          )}
        </div>

        {/* Incentive Settings */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Incentive Settings</h3>

          <div className={styles.grid3}>
            <div className={styles.box}>
              <label className={styles.label}>Incentive Type</label>

              <select
                className={styles.selectOption}
                name="type"
                value={user.incentive.type}
                onChange={handleIncentiveChange}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>

            <div className={styles.box}>
              <label className={styles.label}>
                Incentive Rate
                {user.incentive.type === "percentage" ? " (%)" : " (₹)"}
              </label>

              <input
                className={styles.inputField}
                type="number"
                name="rate"
                min="0"
                max={user.incentive.type === "percentage" ? 100 : undefined}
                placeholder="Enter incentive rate"
                value={user.incentive.rate}
                onChange={handleIncentiveChange}
              />
            </div>

            <div className={styles.box}>
              <label className={styles.label}>Incentive Status</label>

              <label className={styles.checkBoxLabel}>
                <input
                  type="checkbox"
                  name="isEnabled"
                  checked={user.incentive.isEnabled}
                  onChange={handleIncentiveChange}
                />
                <span>Enable Incentives</span>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={loading}
            className={styles.saveBtn}
            onClick={submitHandler}
          >
            {loading ? "Creating..." : "Add User"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddUserModal;
