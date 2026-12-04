
import { useEffect, useState } from 'react'

const API_URL = 'https://ideal-dollop-vpqg54g7vphxppv-5000.app.github.dev/api/gates'

function GateCheckpoints() {
  const [gates, setGates] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [campus, setCampus] = useState('')
  const [gateName, setGateName] = useState('')
  const [gateStatus, setGateStatus] = useState('Active')
  const [error, setError] = useState('')

  const fetchGates = async () => {
    try {
      const response = await fetch(API_URL)
      if (!response.ok) throw new Error('Failed to load checkpoints.')
      const data = await response.json()
      setGates(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGates()
  }, [])

  const resetForm = () => {
    setCampus('')
    setGateName('')
    setGateStatus('Active')
    setEditingId(null)
    setShowForm(false)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const payload = {
      campus,
      gate_name: gateName,
      gate_status: gateStatus
    }

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }
      )

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to save checkpoint.')

      resetForm()
      await fetchGates()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleEdit = (gate) => {
    setEditingId(gate.gate_id)
    setCampus(gate.campus)
    setGateName(gate.gate_name)
    setGateStatus(gate.gate_status)
    setShowForm(true)
    setError('')
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this checkpoint?')) return

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to delete checkpoint.')

      await fetchGates()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="page-content">
      <div className="page-header">
        <div>
          <h1>Gate Checkpoints</h1>
          <p>Manage university campus entry and exit gates.</p>
        </div>

        <button
          className="btn-primary"
          onClick={() => {
            resetForm()
            setShowForm(true)
          }}
        >
          + Add Checkpoint
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {showForm && (
        <div className="content-card">
          <h2>{editingId ? 'Edit Checkpoint' : 'Add New Checkpoint'}</h2>

          <form onSubmit={handleSubmit} className="checkpoint-form">
            <label>
              Campus
              <input
                type="text"
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                placeholder="Enter campus name"
                required
              />
            </label>

            <label>
              Gate Name
              <input
                type="text"
                value={gateName}
                onChange={(e) => setGateName(e.target.value)}
                placeholder="Example: Main Entrance Gate"
                required
              />
            </label>

            <label>
              Gate Status
              <select
                value={gateStatus}
                onChange={(e) => setGateStatus(e.target.value)}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>

            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingId ? 'Save Changes' : 'Add Checkpoint'}
              </button>
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="content-card">
        <div className="table-heading">
          <div>
            <h2>Checkpoint Directory</h2>
            <p>{gates.length} registered checkpoint(s)</p>
          </div>
        </div>

        {loading ? (
          <p>Loading checkpoints...</p>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Campus</th>
                  <th>Gate Name</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {gates.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      No gate checkpoints registered yet.
                    </td>
                  </tr>
                ) : (
                  gates.map((gate) => (
                    <tr key={gate.gate_id}>
                      <td>{gate.gate_id}</td>
                      <td>{gate.campus}</td>
                      <td>{gate.gate_name}</td>
                      <td>
                        <span className={`status-badge ${gate.gate_status?.toLowerCase()}`}>
                          {gate.gate_status}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button onClick={() => handleEdit(gate)}>Edit</button>
                          <button onClick={() => handleDelete(gate.gate_id)}>
                            Delete
                          </button>
                        </div>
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

export default GateCheckpoints
