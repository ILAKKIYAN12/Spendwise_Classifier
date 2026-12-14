import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import CategoryList from './components/CategoryList';
import ExpenseList from './components/ExpenseList';
import BudgetList from './components/BudgetList';
import AlertList from './components/AlertList';

// Keep your existing CategoryList import if your project has it.
// Example:
// import CategoryList from './components/CategoryList';

function ProtectedLayout({ children }) {
  const token = localStorage.getItem('token');
  const location = useLocation();

  if (!token) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return children;
}

export default function App() {
  const location = useLocation();
  const token = localStorage.getItem('token');

  const isPublicRoute =
    location.pathname === '/login' ||
    location.pathname === '/register';

  return (
    <div className="app-root">
      {!isPublicRoute && token && <Navbar />}

      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to={token ? '/dashboard' : '/login'}
              replace
            />
          }
        />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedLayout>
              <Dashboard />
            </ProtectedLayout>
          }
        />
        <Route path="/categories" element={<CategoryList />} />

        <Route
          path="/expenses"
          element={
            <ProtectedLayout>
              <ExpenseList />
            </ProtectedLayout>
          }
        />

        <Route
          path="/budgets"
          element={
            <ProtectedLayout>
              <BudgetList />
            </ProtectedLayout>
          }
        />

        <Route
          path="/alerts"
          element={
            <ProtectedLayout>
              <AlertList />
            </ProtectedLayout>
          }
        />

        {/*
          Keep this route if your project already has CategoryList.
          
          <Route
            path="/categories"
            element={
              <ProtectedLayout>
                <CategoryList />
              </ProtectedLayout>
            }
          />
        */}

        <Route
          path="*"
          element={
            <Navigate
              to={token ? '/dashboard' : '/login'}
              replace
            />
          }
        />
      </Routes>
    </div>
  );
}