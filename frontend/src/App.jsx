import { BrowserRouter, Routes, Route } from "react-router-dom";

import SocWorkspace from "./pages/SocWorkspace";
import AlertDetails from "./pages/AlertDetails";
import Login from "./pages/Login";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Login */}
        <Route path="/login" element={<Login />} />

        {/* Dashboard & Workspace Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <SocWorkspace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/alerts"
          element={
            <ProtectedRoute>
              <SocWorkspace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/alerts/:id"
          element={
            <ProtectedRoute>
              <AlertDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/investigations"
          element={
            <ProtectedRoute>
              <SocWorkspace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/logs"
          element={
            <ProtectedRoute>
              <SocWorkspace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/mitre"
          element={
            <ProtectedRoute>
              <SocWorkspace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/intelligence"
          element={
            <ProtectedRoute>
              <SocWorkspace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/timeline"
          element={
            <ProtectedRoute>
              <SocWorkspace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agents"
          element={
            <ProtectedRoute>
              <SocWorkspace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <SocWorkspace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SocWorkspace />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route
          path="*"
          element={
            <ProtectedRoute>
              <SocWorkspace />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
