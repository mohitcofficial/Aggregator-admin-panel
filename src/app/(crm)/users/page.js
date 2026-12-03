"use client";

import { Plus, UserCheck, UsersRound, UserX } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import AddUserModal from "@/components/modals/AddUserModal";
import UserTable from "@/components/table/UserTable";
import AdminApiServices from "@/services/api/Admin.api.services";
import styles from "./page.module.css";

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const response = await AdminApiServices.getAllUsers();
      setUsers(response?.users);
    } catch (error) {
      console.error("Fetch users error:", error);
      toast.error(error?.response?.data?.message || "Unable to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const activeUsers = users.filter((user) => user.isActive !== false).length;

  const inactiveUsers = users.length - activeUsers;

  const onClose = () => {
    setOpenModal(false);
  };

  return (
    <div className={styles.page}>
      {openModal && (
        <AddUserModal onClose={onClose} fetchAllUsers={fetchUsers} />
      )}
      <div className={styles.container}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <div className={styles.headingRow}>
              <h1>User Management</h1>
              <span className={styles.countBadge}>{users.length} Users</span>
            </div>

            <p>Manage, monitor and organize your team members.</p>
          </div>

          <div onClick={() => setOpenModal(true)} className={styles.addButton}>
            <Plus size={17} />
            Add New User
          </div>
        </div>

        {/* Statistics */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <UsersRound size={21} />
            </div>

            <div>
              <span>Total Users</span>
              <h2>{users.length}</h2>
              <p>Registered team members</p>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.activeIcon}`}>
              <UserCheck size={21} />
            </div>

            <div>
              <span>Active Users</span>
              <h2>{activeUsers}</h2>
              <p>Currently active accounts</p>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.inactiveIcon}`}>
              <UserX size={21} />
            </div>

            <div>
              <span>Inactive Users</span>
              <h2>{inactiveUsers}</h2>
              <p>Currently inactive accounts</p>
            </div>
          </div>
        </div>

        {/* User Records */}
        <UserTable users={users} loading={loading} fetchUsers={fetchUsers} />
      </div>
    </div>
  );
}
