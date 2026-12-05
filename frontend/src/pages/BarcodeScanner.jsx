
import { useState, useEffect, useRef } from 'react'
import { BrowserMultiFormatReader } from '@zxing/browser'
import './BarcodeScanner.css'

function BarcodeScanner() {
  const videoRef = useRef(null)
  const readerRef = useRef(null)
  const controlsRef = useRef(null)

  const [barcode, setBarcode] = useState('')
  const [cameraActive, setCameraActive] = useState(false)
  const [message, setMessage] = useState('')
  const [scanResult, setScanResult] = useState(null)
  const [cameras, setCameras] = useState([])
  const [selectedCamera, setSelectedCamera] = useState('')

  useEffect(() => {
    return () => {
      controlsRef.current?.stop()
      readerRef.current?.reset()
    }
  }, [])

  const startScanner = async () => {
    try {
      setMessage('Starting camera...')
      setScanResult(null)

      const reader = new BrowserMultiFormatReader()
      readerRef.current = reader

      const devices = await BrowserMultiFormatReader.listVideoInputDevices()

      if (devices.length === 0) {
        throw new Error('No camera detected.')
      }

      setCameras(devices)

      const cameraId = selectedCamera || devices[0].deviceId
      setSelectedCamera(cameraId)

      const controls = await reader.decodeFromVideoDevice(
        cameraId,
        videoRef.current,
        (result, error) => {
          if (result) {
            const scannedValue = result.getText()
            setBarcode(scannedValue)

            if (/^\d{9}$/.test(scannedValue)) {
              setMessage('Valid 9-digit barcode detected!')
            } else {
              setMessage('Barcode detected, but it must contain exactly 9 digits.')
            }

            controlsRef.current?.stop()
            setCameraActive(false)
          }
        }
      )

      controlsRef.current = controls
      setCameraActive(true)
      setMessage('Camera is ready. Position the barcode in front of the camera.')

    } catch (error) {
      setMessage(error.message || 'Unable to access camera. Check your browser permissions.')
      setCameraActive(false)
    }
  }

  const stopScanner = () => {
    controlsRef.current?.stop()
    readerRef.current?.reset()
    setCameraActive(false)
    setMessage('Scanner stopped.')
  }

  const handleManualInput = (event) => {
    const value = event.target.value.replace(/\D/g, '').slice(0, 9)
    setBarcode(value)
    setMessage('')
    setScanResult(null)
  }

  const verifyBarcode = async () => {
  if (!/^\d{9}$/.test(barcode)) {
    setMessage('Please enter a valid 9-digit student ID.')
    setScanResult(null)
    return
  }

  try {
    setMessage('Verifying student...')
    setScanResult(null)

    const response = await fetch(
      'https://ideal-dollop-vpqg54g7vphxppv-5000.app.github.dev/api/scanner/verify',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ barcode })
      }
    )

    const data = await response.json()

    setScanResult(data)
    setMessage(data.message)

  } catch (error) {
    console.error('Verification error:', error)
    setMessage('Unable to connect to the backend. Please try again.')
    setScanResult(null)
  }
}

  return (
    <section className="page-content">
      <div className="page-header">
        <div>
          <h1>Barcode Scanner</h1>
          <p>Scan and verify student identification barcodes.</p>
        </div>
      </div>

      <div className="content-card scanner-card">
        <h2>Student Barcode Verification</h2>
        <p className="scanner-description">
          Position the student's ID barcode in front of the camera or enter
          the 9-digit student ID manually.
        </p>

        <div className="scanner-video-container">
          <video
            ref={videoRef}
            className="scanner-video"
            autoPlay
            muted
            playsInline
          />

          {!cameraActive && (
            <div className="scanner-placeholder">
              <span>▦</span>
              <p>Camera preview will appear here</p>
            </div>
          )}
        </div>

        {cameras.length > 1 && (
          <div className="camera-selection">
            <label htmlFor="cameraSelect">Select Camera</label>
            <select
              id="cameraSelect"
              value={selectedCamera}
              onChange={(event) => {
                setSelectedCamera(event.target.value)
                if (cameraActive) stopScanner()
              }}
            >
              {cameras.map((camera, index) => (
                <option key={camera.deviceId} value={camera.deviceId}>
                  {camera.label || `Camera ${index + 1}`}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="scanner-buttons">
          <button className="btn-primary" onClick={startScanner}>
            Start Camera
          </button>

          <button className="btn-secondary" onClick={stopScanner}>
            Stop Camera
          </button>
        </div>

        <div className="manual-entry">
          <h3>Manual Barcode Entry</h3>

          <input
            type="text"
            value={barcode}
            onChange={handleManualInput}
            placeholder="Enter 9-digit Student ID"
            inputMode="numeric"
            maxLength="9"
          />

          <button className="btn-primary" onClick={verifyBarcode}>
            Verify Student
          </button>
        </div>

        {message && (
          <p className="scanner-message">{message}</p>
        )}

{scanResult && (
  <div className={`verification-result ${scanResult.success ? 'verified' : 'denied'}`}>
    <h3>{scanResult.status || 'Verification Failed'}</h3>
    <p>{scanResult.message}</p>

    {scanResult.student && (
      <div className="student-details">
        <p><strong>Student Name:</strong> {scanResult.student.user_name}</p>
        <p><strong>Student ID:</strong> {scanResult.student.barcode}</p>
        <p><strong>Course:</strong> {scanResult.student.user_course}</p>
        <p><strong>Account Status:</strong> {scanResult.student.user_status}</p>
      </div>
    )}
  </div>
)}

      </div>
    </section>
  )
}

export default BarcodeScanner
