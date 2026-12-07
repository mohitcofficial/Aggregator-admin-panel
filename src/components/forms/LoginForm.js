"use client";

import React, { useState } from "react";
import ADMIN_APIs from "../../services/api/Admin.api.services";
import classes from "./LoginForm.module.css";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import Loader from "@/utils/Loader";
import { useAuth } from "../../context/AuthContext";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Users,
  TrendingUp,
  Settings,
} from "lucide-react";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { setUser } = useAuth();
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast("Fill both fields!", {
        icon: "⚠",
      });
      return;
    }

    const body = {
      email: email.trim(),
      password,
    };

    setLoading(true);

    try {
      const data = await ADMIN_APIs.login(body);

      setUser(data.user);

      toast.success(data?.message || "Login successful!");

      router.replace("/dashboard");
    } catch (error) {
      console.log(error);

      toast.error(error?.response?.data?.message || "Something Went Wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <Loader />}

      <main className={classes.loginPage}>
        <div className={classes.backgroundShape1} />
        <div className={classes.backgroundShape2} />

        <div className={classes.loginLayout}>
          {/* LEFT ADMIN BRANDING PANEL */}
          <section className={classes.brandPanel}>
            <div className={classes.brandContent}>
              <div className={classes.brandLogo}>
                <span className={classes.brandFirst}>Virtual</span>
                <span className={classes.brandSecond}>xcel</span>
                <small>ADMIN PORTAL</small>
              </div>

              <div className={classes.brandMessage}>
                <span className={classes.eyebrow}>
                  <span className={classes.eyebrowDot} />
                  ADMINISTRATION CENTER
                </span>

                <h1>
                  Lead your
                  <br />
                  <span>business</span>
                  <br />
                  with confidence.
                </h1>

                <p>
                  Manage your team, oversee sales operations, monitor business
                  performance and make smarter decisions from one central
                  platform.
                </p>
              </div>

              {/* ADMIN FEATURES */}
              <div className={classes.features}>
                <div className={classes.featureItem}>
                  <div className={classes.featureIcon}>
                    <Users size={19} />
                  </div>

                  <div>
                    <h3>Team Management</h3>
                    <p>Manage users and team activities</p>
                  </div>
                </div>

                <div className={classes.featureItem}>
                  <div className={classes.featureIcon}>
                    <TrendingUp size={19} />
                  </div>

                  <div>
                    <h3>Business Insights</h3>
                    <p>Track sales and business performance</p>
                  </div>
                </div>

                <div className={classes.featureItem}>
                  <div className={classes.featureIcon}>
                    <Settings size={19} />
                  </div>

                  <div>
                    <h3>Centralized Control</h3>
                    <p>Manage your CRM operations efficiently</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={classes.brandFooter}>
              <span>© {new Date().getFullYear()} Virtualxcel</span>
              <span>Admin Control Center</span>
            </div>
          </section>

          {/* RIGHT LOGIN PANEL */}
          <section className={classes.formPanel}>
            <div className={classes.loginCard}>
              {/* MOBILE LOGO */}
              <div className={classes.mobileLogo}>
                <span>Virtual</span>
                <span>xcel</span>
              </div>

              <div className={classes.welcomeIcon}>
                <LockKeyhole size={23} />
              </div>

              <div className={classes.formHeading}>
                <span>ADMINISTRATOR ACCESS</span>

                <h2>Welcome back, Admin</h2>

                <p>
                  Sign in to access your administration dashboard and manage
                  your CRM.
                </p>
              </div>

              <form onSubmit={handleLogin}>
                {/* EMAIL */}
                <div className={classes.formGroup}>
                  <label htmlFor="adminEmail">Email Address</label>

                  <div className={classes.inputWrapper}>
                    <Mail size={19} />

                    <input
                      id="adminEmail"
                      type="email"
                      placeholder="Enter your admin email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="username"
                      required
                    />
                  </div>
                </div>

                {/* PASSWORD */}
                <div className={classes.formGroup}>
                  <label htmlFor="adminPassword">Password</label>

                  <div className={classes.inputWrapper}>
                    <LockKeyhole size={19} />

                    <input
                      id="adminPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                    />

                    <button
                      type="button"
                      className={classes.passwordToggle}
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                {/* LOGIN BUTTON */}
                <button
                  type="submit"
                  className={classes.loginButton}
                  disabled={loading}
                >
                  {loading ? (
                    <span className={classes.buttonLoader} />
                  ) : (
                    <>
                      Access Admin Panel
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>
              </form>

              {/* SECURITY MESSAGE */}
              <div className={classes.securityNote}>
                <ShieldCheck size={17} />
                <span>Secure administrator authentication.</span>
              </div>
            </div>

            <div className={classes.mobileFooter}>
              © {new Date().getFullYear()} Virtualxcel. All rights reserved.
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

export default LoginForm;
