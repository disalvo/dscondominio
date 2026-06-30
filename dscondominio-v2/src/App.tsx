import { Routes, Route } from 'react-router-dom'
import ResetPasswordPage from './pages/ResetPassword/ResetPasswordPage'

function App() {
  return (
    <Routes>
      <Route path="/reset-password" element={<ResetPasswordPage />} />
    </Routes>
  )
}

export default App
