
import { useEffect, useState } from 'react'

const API_URL = 'https://ideal-dollop-vpqg54g7vphxppv-5000.app.github.dev/api/logs'

function EntryLogs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchLogs = async () => {
    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Failed to load entry logs.')
      }

      const data = await response.json()
      setLogs(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  return (
    <section className="page-content">
      <div className="page-header">
        <div>
          <h1>Entry Logs</h1>
          <p>Monitor and review all campus entry attempts.</p>
        </div>

        <button className="btn-primary" onClick={fetchLogs}>
          Refresh Logs
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="content-card">
        <div className="table-heading">
          <div>
            <h2>Entry History</h2>
            <p>{logs.length} recorded attempt(s)</p>
          </div>
        </div>

        {loading ? (
          <p>Loading entry logs...</p>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>LOG ID</th>
                  <th>BARCODE</th>
                  <th>STUDENT NAME</th>
                  <th>GATE</th>
                  <th>DATE</th>
                  <th>TIME</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      No entry logs recorded yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.log_id}>
                      <td>{log.log_id}</td>
                      <td>{log.scanned_barcode}</td>
                      <td>{log.user_name || 'Unknown User'}</td>
                      <td>{log.gate_name || 'Unknown Gate'}</td>
                      <td>{log.entry_date}</td>
                      <td>{log.entry_time}</td>
                      <td>
                        <span className={`status-badge ${log.verification_status?.toLowerCase()}`}>
                          {log.verification_status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

export default EntryLogs
