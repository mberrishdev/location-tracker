import { LocationMap } from './components/LocationMap'
import { DeviceList } from './components/DeviceList'
import './App.css'

function App() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Location Tracker Admin</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        <div>
          <h2>Real-time Map</h2>
          <LocationMap />
        </div>
        <div>
          <DeviceList />
        </div>
      </div>
    </div>
  )
}

export default App
