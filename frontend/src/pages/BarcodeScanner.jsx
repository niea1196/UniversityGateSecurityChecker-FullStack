
import { useState, useEffect, useRef } from 'react'
import { BrowserMultiFormatReader } from '@zxing/browser'
import API_BASE_URL from '../config'
import './BarcodeScanner.css'

function BarcodeScanner() {
  const videoRef = useRef(null)
  const readerRef = useRef(null)
  const controlsRef = useRef(null)
  const scanHandledRef = useRef(false)

  const [barcode, setBarcode] = useState('')
  const [cameraActive, setCameraActive] = useState(false)
  const [message, setMessage] = useState('')
  const [scanResult, setScanResult] = useState(null)
  const [cameras, setCameras] = useState([])
  const [selectedCamera, setSelectedCamera] = useState('')
  const [zoomRange, setZoomRange] = useState(null)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [gates, setGates] = useState([])
  const [selectedGate, setSelectedGate] = useState('')

  useEffect(() => {
    return () => {
      controlsRef.current?.stop()
      readerRef.current?.reset()
    }
  }, [])

  // Fetch active gate checkpoints
  useEffect(() => {
    const fetchGates = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/gates`)

        if (!response.ok) {
          throw new Error('Failed to load gate checkpoints.')
        }

        const data = await response.json()
        setGates(data)

        if (data.length > 0) {
          setSelectedGate(String(data[0].gate_id))
        }
      } catch (error) {
        console.error('Error fetching gates:', error)
        setMessage('Unable to load active gate checkpoints.')
      }
    }

    fetchGates()
  }, [])

  // Handle camera zoom
  const handleZoomChange = async (value) => {
    const newZoom = Number(value)
    setZoomLevel(newZoom)

    try {
      const videoTrack = videoRef.current?.srcObject?.getVideoTracks()[0]

      if (videoTrack) {
        await videoTrack.applyConstraints({
          advanced: [{ zoom: newZoom }]
        })
      }
    } catch (error) {
      console.error('Unable to adjust camera zoom:', error)
      setMessage('Camera zoom is not supported on this device.')
    }
  }

  // Verify barcode using the backend
  const verifyBarcodeValue = async (value) => {
    if (!/^\d{9}$/.test(value)) {
      setMessage('Please enter a valid 9-digit student ID.')
      setScanResult(null)
      return
    }

    setBarcode(value)

    try {
      setMessage('Verifying student...')
      setScanResult(null)

      const response = await fetch(
        `${API_BASE_URL}/scanner/verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            barcode: value,
            gate_id: selectedGate
          })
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

  // Verify manually entered barcode
  const verifyBarcode = async () => {
    await verifyBarcodeValue(barcode)
  }

  // Start camera scanner
  const startScanner = async () => {
    try {
      setMessage('Starting camera...')
      setScanResult(null)
      scanHandledRef.current = false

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
          if (result && !scanHandledRef.current) {
            const scannedValue = result.getText()

            scanHandledRef.current = true

            controlsRef.current?.stop()
            setCameraActive(false)

            if (/^\d{9}$/.test(scannedValue)) {
              setMessage('Barcode detected! Verifying student...')
              verifyBarcodeValue(scannedValue)
            } else {
              setBarcode(scannedValue)
              setMessage(
                'Barcode detected, but it must contain exactly 9 digits.'
              )
              setScanResult(null)
            }
          }
        }
      )

      controlsRef.current = controls
      setCameraActive(true)

      // Detect available camera zoom
      const videoTrack = videoRef.current?.srcObject?.getVideoTracks()[0]

      if (videoTrack && videoTrack.getCapabilities) {
        const capabilities = videoTrack.getCapabilities()

        if (capabilities.zoom) {
          setZoomRange({
            min: capabilities.zoom.min,
            max: capabilities.zoom.max,
            step: capabilities.zoom.step || 0.1
          })

          setZoomLevel(
            Math.max(capabilities.zoom.min, Math.min(1, capabilities.zoom.max))
          )
        } else {
          setZoomRange(null)
        }
      }

      setMessage(
        'Camera is ready. Position the barcode in front of the camera.'
      )

    } catch (error) {
      console.error('Camera error:', error)
      setMessage(
        error.message || 'Unable to access camera. Check your browser permissions.'
      )
      setCameraActive(false)
    }
  }

  // Stop camera scanner
  const stopScanner = () => {
    controlsRef.current?.stop()
    readerRef.current?.reset()
    setCameraActive(false)
    setMessage('Scanner stopped.')
  }

  // Handle manual barcode input
  const handleManualInput = (event) => {
    const value = event.target.value.replace(/\D/g, '').slice(0, 9)
    setBarcode(value)
    setMessage('')
    setScanResult(null)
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

        <div className="gate-selection">
          <label htmlFor="gateSelect">Select Gate Checkpoint</label>

          <select
            id="gateSelect"
            value={selectedGate}
            onChange={(event) => setSelectedGate(event.target.value)}
          >
            <option value="">Select an active gate</option>

            {gates.map((gate) => (
              <option key={gate.gate_id} value={gate.gate_id}>
                {gate.campus} - {gate.gate_name}
              </option>
            ))}
          </select>
        </div>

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

          <div className="barcode-guide">
            <div className="barcode-frame">
              <span className="corner top-left"></span>
              <span className="corner top-right"></span>
              <span className="corner bottom-left"></span>
              <span className="corner bottom-right"></span>
            </div>

            <p>Align barcode inside the frame</p>
          </div>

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

                if (cameraActive) {
                  stopScanner()
                }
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

        {cameraActive && zoomRange && (
          <div className="camera-zoom">
            <label htmlFor="cameraZoom">
              Camera Zoom: {zoomLevel.toFixed(1)}×
            </label>

            <input
              id="cameraZoom"
              type="range"
              min={zoomRange.min}
              max={zoomRange.max}
              step={zoomRange.step}
              value={zoomLevel}
              onChange={(event) =>
                handleZoomChange(event.target.value)
              }
            />

            <div className="zoom-labels">
              <span>{zoomRange.min.toFixed(1)}×</span>
              <span>{zoomRange.max.toFixed(1)}×</span>
            </div>
          </div>
        )}

        <div className="scanner-buttons">
          <button
            className="btn-primary"
            onClick={startScanner}
            disabled={cameraActive}
          >
            Start Camera
          </button>

          <button
            className="btn-secondary"
            onClick={stopScanner}
          >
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

          <button
            className="btn-primary"
            onClick={verifyBarcode}
          >
            Verify Student
          </button>
        </div>

        {message && (
          <p className="scanner-message">{message}</p>
        )}

        {scanResult && (
          <div
            className={`verification-result ${
              scanResult.success ? 'verified' : 'denied'
            }`}
          >
            <h3>{scanResult.status || 'Verification Failed'}</h3>

            <p>{scanResult.message}</p>

            {scanResult.student && (
              <div className="student-details">
                <p>
                  <strong>Student Name:</strong>{' '}
                  {scanResult.student.user_name}
                </p>

                <p>
                  <strong>Student ID:</strong>{' '}
                  {scanResult.student.barcode}
                </p>

                <p>
                  <strong>Course:</strong>{' '}
                  {scanResult.student.user_course}
                </p>

                <p>
                  <strong>Account Status:</strong>{' '}
                  {scanResult.student.user_status}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default BarcodeScanner
