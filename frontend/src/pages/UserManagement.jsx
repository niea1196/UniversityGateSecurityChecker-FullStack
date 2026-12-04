
import { useEffect, useState } from 'react'

function UserManagement() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    barcode: '',
    user_name: '',
    user_course: '',
    contact_number: '',
    user_status: 'Active',
  })

  const API_URL = 'https://ideal-dollop-vpqg54g7vphxppv-5000.app.github.dev/api/users'

  async function fetchUsers() {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API_URL}?search=${encodeURIComponent(search)}`)

      if (!response.ok) {
        throw new Error('Unable to load users.')
      }

      const data = await response.json()
      setUsers(data)
    } catch (err) {
      setError('Unable to connect to the backend. Make sure your backend server is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [search])

  function handleInputChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function openAddForm() {
    setEditingId(null)
    setFormData({
      barcode: '',
      user_name: '',
      user_course: '',
      contact_number: '',
      user_status: 'Active',
    })
    setShowForm(true)
  }

  function openEditForm(user) {
    setEditingId(user.user_id)
    setFormData({
      barcode: user.barcode || '',
      user_name: user.user_name || '',
      user_course: user.user_course || '',
      contact_number: user.contact_number || '',
      user_status: user.user_status || 'Active',
    })
    setShowForm(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to save user.')
      }

      setShowForm(false)
      setEditingId(null)
      await fetchUsers()
    } catch (err) {
      alert(err.message)
    }
  }

  async function handleDelete(userId) {
    const confirmed = window.confirm('Are you sure you want to delete this user?')

    if (!confirmed) return

    try {
      const response = await fetch(`${API_URL}/${userId}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to delete user.')
      }

      await fetchUsers()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <section className="page-content">
      <div className="section-heading">
        <div>
          <h2>Registered Users</h2>
          <p>Manage university students and their barcode information.</p>
        </div>

        <button className="view-all" onClick={openAddForm}>
          + Add User
        </button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search by name, barcode, or course..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          style={{
            width: '100%',
            maxWidth: '420px',
            padding: '12px 15px',
            border: '1px solid #dfe4ec',
            borderRadius: '8px',
            outline: 'none',
          }}
        />
      </div>

      {showForm && (
        <div className="table-container" style={{ padding: '22px', marginBottom: '25px' }}>
          <h2 style={{ marginBottom: '18px', color: '#172b4d' }}>
            {editingId ? 'Edit User' : 'Add New User'}
          </h2>

          <form onSubmit={handleSubmit}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '15px',
            }}>
              <input
                name="barcode"
                placeholder="Barcode"
                value={formData.barcode}
                onChange={handleInputChange}
                required
              />

              <input
                name="user_name"
                placeholder="Full Name"
                value={formData.user_name}
                onChange={handleInputChange}
                required
              />

              <input
                name="user_course"
                placeholder="Course (e.g. BSIT)"
                value={formData.user_course}
                onChange={handleInputChange}
                required
              />

              <input
                name="contact_number"
                placeholder="Contact Number"
                value={formData.contact_number}
                onChange={handleInputChange}
              />

              <select
                name="user_status"
                value={formData.user_status}
                onChange={handleInputChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button type="submit" className="view-all">
                {editingId ? 'Save Changes' : 'Add User'}
              </button>

              <button
                type="button"
                className="view-all"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        {loading ? (
          <p style={{ padding: '25px', textAlign: 'center' }}>Loading users...</p>
        ) : error ? (
          <p style={{ padding: '25px', textAlign: 'center', color: '#d44e4e' }}>
            {error}
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>BARCODE</th>
                <th>FULL NAME</th>
                <th>COURSE</th>
                <th>CONTACT NUMBER</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No registered users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.user_id}>
                    <td>{user.barcode}</td>
                    <td>{user.user_name}</td>
                    <td>{user.user_course}</td>
                    <td>{user.contact_number || '—'}</td>
                    <td>{user.user_status}</td>
                    <td>
                      <button
                        className="view-all"
                        onClick={() => openEditForm(user)}
                      >
                        Edit
                      </button>

                      {' '}

                      <button
                        className="view-all"
                        onClick={() => handleDelete(user.user_id)}
                        style={{ color: '#d44e4e' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}

export default UserManagement
