import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import TeachersList from "./pages/TeachersList";
import TeacherCreate from "./pages/TeacherCreate";
import PositionsList from "./pages/PositionsList";
import PositionCreate from "./pages/PositionCreate";

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold text-sky-700">
            Teacher Management
          </Link>
          <nav className="space-x-4 text-sm">
            <Link to="/" className="text-gray-600 hover:text-sky-600">
              Giáo viên
            </Link>
            <Link to="/positions" className="text-gray-600 hover:text-sky-600">
              Vị trí công tác
            </Link>
          </nav>
        </div>
      </header>
      <main className="max-w-7xl mx-auto p-6">
        <Routes>
          <Route path="/" element={<TeachersList />} />
          <Route path="/teachers/create" element={<TeacherCreate />} />
          <Route path="/positions" element={<PositionsList />} />
          <Route path="/positions/create" element={<PositionCreate />} />
        </Routes>
      </main>
    </div>
  );
}
