import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { fetchTeachers } from "../services/api";

export default function TeachersList() {
  const [teachers, setTeachers] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    async (p = 1) => {
      setLoading(true);
      try {
        const res = await fetchTeachers(p, limit);
        const data = res.data.data || res.data;
        console.log("Teachers API response:", data); // Debug log
        setTeachers(data.list || []);
        setPage(p);
      } catch (err) {
        console.error("Error loading teachers:", err);
      } finally {
        setLoading(false);
      }
    },
    [limit]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  const handlePrevPage = () => {
    if (page > 1) {
      load(page - 1);
    }
  };

  const handleNextPage = () => {
    load(page + 1);
  };

  return (
    <div className="bg-white shadow rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Danh sách giáo viên</h2>
        <Link
          to="/teachers/create"
          className="px-4 py-2 bg-sky-600 text-white rounded"
        >
          Tạo mới
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm border">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left">Mã</th>
              <th className="px-4 py-2 text-left">Giáo viên</th>
              <th className="px-4 py-2 text-left">Trình độ</th>
              <th className="px-4 py-2 text-left">Vị trí công tác</th>
              <th className="px-4 py-2 text-left">Địa chỉ</th>
              <th className="px-4 py-2 text-left">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan="7" className="text-center py-6">
                  Đang tải...
                </td>
              </tr>
            )}
            {!loading && teachers.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center py-6 text-gray-500">
                  Chưa có giáo viên
                </td>
              </tr>
            )}
            {teachers.map((t) => (
              <tr key={t._id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{t.code}</td>
                <td className="px-4 py-3">
                  <div>{t.name}</div>
                  <div className="text-xs text-gray-500">{t.email}</div>
                  <div className="text-xs text-gray-500">{t.phoneNumber}</div>
                </td>
                <td className="px-4 py-3">{t.degrees?.[0]?.type || "N/A"}</td>
                <td className="px-4 py-3">
                  {t.teacherPositions[0]?.name || "-"}
                </td>
                <td className="px-4 py-3">{t.address || "-"}</td>
                <td className="px-4 py-3">
                  {t.isActive ? (
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                      Đang công tác
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded">
                      Ngừng công tác
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          disabled={page === 1 || loading}
          onClick={handlePrevPage}
          className="px-2 py-1 border rounded disabled:opacity-50"
        >
          ‹
        </button>
        <span>Trang {page}</span>
        <button
          disabled={loading || teachers.length < limit}
          onClick={handleNextPage}
          className="px-2 py-1 border rounded disabled:opacity-50"
        >
          ›
        </button>
      </div>
    </div>
  );
}
