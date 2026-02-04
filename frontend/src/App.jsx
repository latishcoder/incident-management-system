import Dashboard from "./pages/Dashboard";
import IncidentList from "./pages/IncidentList";
import Login from "./pages/Login";
import { isAuthenticated } from "./utils/auth";

function App() {
  return (
    <div className="min-h-screen w-full
                    bg-gray-100 dark:bg-gray-900
                    text-gray-800 dark:text-gray-100">
      {!isAuthenticated() ? (
        <Login />
      ) : (
        <>
          <Dashboard />
          <IncidentList />
        </>
      )}
    </div>
  );
}

export default App;
