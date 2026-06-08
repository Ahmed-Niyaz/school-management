import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search, Eye, UserX, FileText } from "lucide-react";
import { getAllStudents, deactivateStudent } from "../../api/students.api";
import { getAllSections } from "../../api/academic.api";
import LoadingSpinner from "../../components/common/LoadingSpinner";

export default function StudentsPage() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");

  useEffect(() => {
    Promise.all([getAllStudents(), getAllSections()])
      .then(([studRes, secRes]) => {
        setStudents(studRes.data);
        setSections(secRes.data);
      })
      .catch((err) =>
        setError(err.response?.data?.error ?? "Failed to load students"),
      )
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () =>
      students.filter((s) => {
        const q = search.toLowerCase();
        const matchSearch =
          !q ||
          s.fullName.toLowerCase().includes(q) ||
          s.studentCode.toLowerCase().includes(q) ||
          s.parentPhone?.includes(q);
        const matchSection =
          !sectionFilter || String(s.sectionId) === sectionFilter;
        return matchSearch && matchSection;
      }),
    [students, search, sectionFilter],
  );

  const handleDeactivate = async (id, name) => {
    if (
      !window.confirm(
        `Deactivate ${name}? They will lose access to the system.`,
      )
    )
      return;
    try {
      await deactivateStudent(id);
      setStudents((prev) =>
        prev.map((s) => (s.id === id ? { ...s, active: false } : s)),
      );
    } catch (err) {
      alert(err.response?.data?.error ?? "Failed to deactivate student");
    }
  };

  if (loading) return <LoadingSpinner className="h-64" />;

  if (error)
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <p className="text-red-600 text-sm">{error}</p>
      </div>
    );

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {students.length} enrolled ·{" "}
            {students.filter((s) => s.active).length} active
          </p>
        </div>
        <Link
          to="/students/enroll"
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5
            rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Enroll Student
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            placeholder="Search by name, code or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm w-72 outline-none
              focus:border-primary-500 focus:ring-1 focus:ring-primary-200"
          />
        </div>
        <select
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm outline-none
            focus:border-primary-500 bg-white dark:bg-gray-900"
        >
          <option value="">All Sections</option>
          {sections.map((sec) => (
            <option key={sec.id} value={sec.id}>
              {sec.schoolClassName} - {sec.name} ({sec.academicYearName})
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-16 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {search || sectionFilter
              ? "No students match your filters."
              : "No students enrolled yet."}
          </p>
          {!search && !sectionFilter && (
            <Link
              to="/students/enroll"
              className="mt-3 inline-block text-primary-600 text-sm font-medium hover:underline"
            >
              Enroll your first student →
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto"><table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                {[
                  "Student Code",
                  "Name",
                  "Section",
                  "Parent Phone",
                  "Login",
                  "Status",
                  "",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">
                    {s.studentCode}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                    {s.fullName}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                    {s.sectionName ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{s.parentPhone}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        s.hasLoginAccount
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      {s.hasLoginAccount ? "Has Login" : "No Login"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        s.active
                          ? "bg-blue-100 text-blue-700"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {s.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => navigate(`/students/${s.id}`)}
                        title="View details"
                        className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-primary-600
                          hover:bg-primary-50 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <Link
                        to={`/report-card/${s.id}`}
                        title="Report card"
                        className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-green-600
        hover:bg-green-50 transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                      </Link>
                      {s.active && (
                        <button
                          onClick={() => handleDeactivate(s.id, s.fullName)}
                          title="Deactivate"
                          className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-600
                            hover:bg-red-50 transition-colors"
                        >
                          <UserX className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
          <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-400 dark:text-gray-500">
            Showing {filtered.length} of {students.length} students
          </div>
        </div>
      )}
    </div>
  );
}
