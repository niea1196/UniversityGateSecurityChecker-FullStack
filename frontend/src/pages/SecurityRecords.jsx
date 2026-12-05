
import { useEffect, useState } from 'react'

const API_URL = 'https://ideal-dollop-vpqg54g7vphxppv-5000.app.github.dev/api/records'

function SecurityRecords() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchRecords = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Failed to load security records.')
      }

      const data = await response.json()
      setRecords(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecords()
  }, [])

  return (
    <section className="page-content">
      <div className="page-header">
        <div>
          <h1>Security Records</h1>
          <p>View and monitor registered student entry records.</p>
        </div>

        <button className="btn-primary" onClick={fetchRecords}>
          Refresh Records
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="content-card">
        <div className="table-heading">
          <div>
            <h2>Student Entry Records</h2>
            <p>{records.length} recorded student entry record(s)</p>
          </div>
        </div>

        {loading ? (
          <p>Loading security records...</p>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>RECORD ID</th>
                  <th>BARCODE</th>
                  <th>STUDENT NAME</th>
                  <th>COURSE</th>
                  <th>ENTRY DATE</th>
                  <th>ENTRY TIME</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      No security records available yet.
                    </td>
                  </tr>
                ) : (
                  records.map((record) => (
                    <tr key={record.record_id}>
                      <td>{record.record_id}</td>
                      <td>{record.barcode}</td>
                      <td>{record.user_name}</td>
                      <td>{record.user_course}</td>
                      <td>{record.entry_date}</td>
                      <td>{record.entry_time}</td>
                      <td>
                        <span className={`status-badge ${record.record_status?.toLowerCase()}`}>
                          {record.record_status}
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

export default SecurityRecords
