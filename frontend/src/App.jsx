
import { useState, useEffect } from 'react'
import UserManagement from './pages/UserManagement'
import GateCheckpoints from './pages/GateCheckpoints'
import EntryLogs from './pages/EntryLogs'
import SecurityRecords from './pages/SecurityRecords'
import BarcodeScanner from './pages/BarcodeScanner'
import './App.css'

const API_BASE_URL = 'https://ideal-dollop-vpqg54g7vphxppv-5000.app.github.dev/api'

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const [hasEntered, setHasEntered] = useState(false)

  const [statistics, setStatistics] = useState({
    users: 0,
    verified: 0,
    gates: 0,
    rejected: 0
  })

  const [recentLogs, setRecentLogs] = useState([])

  const menuItems = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'User Management', icon: '♙' },
    { name: 'Gate Checkpoints', icon: '⌂' },
    { name: 'Barcode Scanner', icon: '▥' },
    { name: 'Entry Logs', icon: '▤' },
    { name: 'Records', icon: '▧' },
  ]

  // FETCH DASHBOARD DATA
  useEffect(() => {
    if (!hasEntered || activePage !== 'Dashboard') return

    const fetchDashboardData = async () => {
      try {
        const [usersResponse, gatesResponse, logsResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/users`),
            fetch(`${API_BASE_URL}/gates`),
            fetch(`${API_BASE_URL}/logs`)
          ])

        if (
          !usersResponse.ok ||
          !gatesResponse.ok ||
          !logsResponse.ok
        ) {
          throw new Error('Failed to retrieve dashboard data.')
        }

        const users = await usersResponse.json()
        const gates = await gatesResponse.json()
        const logs = await logsResponse.json()

        setStatistics({
          users: users.length,
          verified: logs.filter(
            (log) => log.verification_status?.toLowerCase() === 'verified'
          ).length,
          gates: gates.length,
          rejected: logs.filter(
            (log) => log.verification_status?.toLowerCase() === 'denied'
          ).length
        })

        setRecentLogs(logs.slice(0, 5))

      } catch (error) {
        console.error('Dashboard data error:', error.message)
      }
    }

    fetchDashboardData()
  }, [activePage, hasEntered])

  // WELCOME PAGE
  if (!hasEntered) {
    return (
      <div className="welcome-screen">
        <div className="welcome-card">

          <img
            src="/images/PSU-logo-vector.png"
            alt="Partido State University Logo"
            className="welcome-logo"
          />

          <h1>Partido State University</h1>

          <p>University Gate Security Checker System</p>

          <button
            className="enter-button"
            onClick={() => setHasEntered(true)}
          >
            ENTER
          </button>

        </div>
      </div>
    )
  }

  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className={`sidebar ${menuOpen ? 'mobile-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <img src="/images/PSU-logo-vector.png" alt="PSU Logo" />
          </div>

          <div>
            <h2>Partido State University</h2>
            <p>Goa, Camarines Sur</p>
          </div>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="navigation">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => {
                setActivePage(item.name)
                setMenuOpen(false)
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-avatar">AD</div>
          <div>
            <strong>Administrator</strong>
            <p>System Admin</p>
          </div>
        </div>
      </aside>

      {/* SIDEBAR OVERLAY */}
      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        ></div>
      )}

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">

          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            ☰
          </button>

          <div>
            <p className="breadcrumb">
              University Gate Security / {activePage}
            </p>
            <h1>{activePage}</h1>
          </div>

          <div className="topbar-right">
            <span className="system-status">
              <span className="status-dot"></span>
              System Online
            </span>
            <div className="profile-circle">AD</div>
          </div>
        </header>

        {/* DASHBOARD */}
        {activePage === 'Dashboard' && (
          <section className="page-content">

            <div className="welcome-section">
              <div>
                <h2>Welcome back, Administrator!</h2>
                <p>Here's what's happening at your university gates today.</p>
              </div>
              <div className="welcome-date">
                UNIVERSITY SECURITY SYSTEM
              </div>
            </div>

            {/* STATISTICS */}
            <div className="stats-grid">

              <div className="stat-card">
                <div className="stat-icon blue">♙</div>
                <p>Registered Users</p>
                <h2>{statistics.users}</h2>
                <span>Total registered users</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">✓</div>
                <p>Verified Entries</p>
                <h2>{statistics.verified}</h2>
                <span>Successfully verified</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon gold">⌂</div>
                <p>Active Gates</p>
                <h2>{statistics.gates}</h2>
                <span>Operational checkpoints</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon red">!</div>
                <p>Rejected Scans</p>
                <h2>{statistics.rejected}</h2>
                <span>Unverified barcode attempts</span>
              </div>

            </div>

            {/* QUICK ACTIONS */}
            <div className="section-heading">
              <div>
                <h2>Quick Actions</h2>
                <p>Access the main security system functions.</p>
              </div>
            </div>

            <div className="quick-actions">

              <button
                className="action-card"
                onClick={() => setActivePage('Barcode Scanner')}
              >
                <span className="action-icon">▥</span>
                <strong>Scan Barcode</strong>
                <span>Verify a university ID barcode</span>
              </button>

              <button
                className="action-card"
                onClick={() => setActivePage('User Management')}
              >
                <span className="action-icon">♙</span>
                <strong>Manage Users</strong>
                <span>Add, edit, and view registered users</span>
              </button>

              <button
                className="action-card"
                onClick={() => setActivePage('Entry Logs')}
              >
                <span className="action-icon">▤</span>
                <strong>View Entry Logs</strong>
                <span>Review university gate activity</span>
              </button>

            </div>

            {/* RECENT ACTIVITY */}
            <div className="section-heading activity-heading">
              <div>
                <h2>Recent Entry Activity</h2>
                <p>Latest barcode verification records.</p>
              </div>
              <button
                className="view-all"
                onClick={() => setActivePage('Entry Logs')}
              >
                View All →
              </button>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>USER</th>
                    <th>BARCODE</th>
                    <th>GATE</th>
                    <th>DATE & TIME</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {recentLogs.length > 0 ? (
                    recentLogs.map((log) => (
                      <tr key={log.log_id}>
                        <td>{log.user_name || 'Unknown User'}</td>
                        <td>{log.scanned_barcode}</td>
                        <td>{log.gate_name || 'Unknown Gate'}</td>
                        <td>
                          {log.entry_date} {log.entry_time}
                        </td>
                        <td>
                          <span
                            className={`status-badge ${log.verification_status?.toLowerCase()}`}
                          >
                            {log.verification_status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="empty-state">
                        No entry activity available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </section>
        )}

        {/* USER MANAGEMENT */}
        {activePage === 'User Management' && (
          <UserManagement />
        )}

        {/* GATE CHECKPOINTS */}
        {activePage === 'Gate Checkpoints' && (
          <GateCheckpoints />
        )}

        {/* ENTRY LOGS */}
        {activePage === 'Entry Logs' && (
          <EntryLogs />
        )}

        {/* BARCODE SCANNER */}
        {activePage === 'Barcode Scanner' && (
          <BarcodeScanner />
        )}

        {/* SECURITY RECORDS */}
        {activePage === 'Records' && (
          <SecurityRecords />
        )}

        {/* PLACEHOLDER PAGES */}
        {activePage !== 'Dashboard' &&
          activePage !== 'User Management' &&
          activePage !== 'Gate Checkpoints' &&
          activePage !== 'Entry Logs' &&
          activePage !== 'Records' &&
          activePage !== 'Barcode Scanner' && (
            <section className="page-content">
              <div className="placeholder-page">
                <div className="placeholder-icon">
                  {menuItems.find((item) => item.name === activePage)?.icon}
                </div>

                <h2>{activePage}</h2>

                <p>
                  This section is ready for development.
                  We'll connect its features to your database step by step.
                </p>
              </div>
            </section>
          )}

      </main>
    </div>
  )
}

export default App
