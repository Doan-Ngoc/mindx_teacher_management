import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { createTeacher, fetchPositions } from "../services/api";

export default function TeacherCreate() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [positions, setPositions] = useState([]);
  const [loadingPositions, setLoadingPositions] = useState(false);

  const [formData, setFormData] = useState({
    // Thông tin cá nhân
    name: "",
    dob: "",
    phoneNumber: "",
    identity: "",
    address: "",
    email: "",

    // Thông tin công tác
    teacherPositions: [],
    isActive: true,

    // Học vị (optional)
    degrees: [
      {
        type: "",
        school: "",
        major: "",
        isGraduated: false,
      },
    ],
  });

  const [errors, setErrors] = useState({});

  // Load positions when component mounts
  const loadPositions = useCallback(async () => {
    try {
      setLoadingPositions(true);
      const response = await fetchPositions();
      if (response.data.success) {
        setPositions(response.data.data || []);
      }
    } catch (error) {
      console.error("Error loading positions:", error);
    } finally {
      setLoadingPositions(false);
    }
  }, []);

  useEffect(() => {
    loadPositions();
  }, [loadPositions]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handlePositionChange = (e) => {
    const selectedOptions = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );
    setFormData((prev) => ({
      ...prev,
      teacherPositions: selectedOptions,
    }));

    if (errors.teacherPositions) {
      setErrors((prev) => ({
        ...prev,
        teacherPositions: "",
      }));
    }
  };

  const handleDegreeChange = (index, field, value) => {
    const newDegrees = [...formData.degrees];
    newDegrees[index] = {
      ...newDegrees[index],
      [field]: field === "isGraduated" ? value : value,
    };
    setFormData((prev) => ({
      ...prev,
      degrees: newDegrees,
    }));
  };

  const addDegree = () => {
    setFormData((prev) => ({
      ...prev,
      degrees: [
        ...prev.degrees,
        {
          type: "",
          school: "",
          major: "",
          isGraduated: false,
        },
      ],
    }));
  };

  const removeDegree = (index) => {
    if (formData.degrees.length > 1) {
      const newDegrees = formData.degrees.filter((_, i) => i !== index);
      setFormData((prev) => ({
        ...prev,
        degrees: newDegrees,
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate required personal info
    if (!formData.name.trim()) newErrors.name = "Họ và tên là bắt buộc";
    if (!formData.email.trim()) newErrors.email = "Email là bắt buộc";
    if (!formData.dob) newErrors.dob = "Ngày sinh là bắt buộc";
    if (!formData.phoneNumber.trim())
      newErrors.phoneNumber = "Số điện thoại là bắt buộc";
    if (!formData.identity.trim()) newErrors.identity = "Số CCCD là bắt buộc";
    if (!formData.address.trim()) newErrors.address = "Địa chỉ là bắt buộc";

    // Validate position
    if (formData.teacherPositions.length === 0) {
      newErrors.teacherPositions = "Vui lòng chọn ít nhất một vị trí công tác";
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = "Email không hợp lệ";
    }

    // Validate phone number (basic)
    const phoneRegex = /^[0-9]{10,11}$/;
    if (formData.phoneNumber && !phoneRegex.test(formData.phoneNumber)) {
      newErrors.phoneNumber = "Số điện thoại không hợp lệ";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      // Prepare data for submission
      const submitData = {
        ...formData,
        // Filter out empty degrees
        degrees: formData.degrees.filter(
          (degree) => degree.type || degree.school || degree.major
        ),
      };

      const response = await createTeacher(submitData);

      if (response.data.success) {
        // Redirect to teachers list
        navigate("/");
      } else {
        setErrors({ submit: response.data.message || "Có lỗi xảy ra" });
      }
    } catch (error) {
      console.error("Error creating teacher:", error);
      const errorMessage =
        error.response?.data?.message || "Có lỗi xảy ra khi tạo giáo viên";
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/");
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Thêm giáo viên mới
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {errors.submit && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600">{errors.submit}</p>
            </div>
          )}

          {/* Thông tin cá nhân */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
              Thông tin cá nhân
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Họ và tên */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Họ và tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.name ? "border-red-300" : "border-gray-300"
                  }`}
                  placeholder="Nhập họ và tên"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.email ? "border-red-300" : "border-gray-300"
                  }`}
                  placeholder="Nhập email"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
              </div>

              {/* Ngày sinh */}
              <div>
                <label
                  htmlFor="dob"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Ngày sinh <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  id="dob"
                  name="dob"
                  value={formData.dob}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.dob ? "border-red-300" : "border-gray-300"
                  }`}
                />
                {errors.dob && (
                  <p className="mt-1 text-sm text-red-600">{errors.dob}</p>
                )}
              </div>

              {/* Số điện thoại */}
              <div>
                <label
                  htmlFor="phoneNumber"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Số điện thoại <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.phoneNumber ? "border-red-300" : "border-gray-300"
                  }`}
                  placeholder="Nhập số điện thoại"
                />
                {errors.phoneNumber && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.phoneNumber}
                  </p>
                )}
              </div>

              {/* Số CCCD */}
              <div>
                <label
                  htmlFor="identity"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Số CCCD <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="identity"
                  name="identity"
                  value={formData.identity}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.identity ? "border-red-300" : "border-gray-300"
                  }`}
                  placeholder="Nhập số CCCD"
                />
                {errors.identity && (
                  <p className="mt-1 text-sm text-red-600">{errors.identity}</p>
                )}
              </div>

              {/* Địa chỉ */}
              <div className="md:col-span-2">
                <label
                  htmlFor="address"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Địa chỉ <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows={3}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.address ? "border-red-300" : "border-gray-300"
                  }`}
                  placeholder="Nhập địa chỉ đầy đủ"
                />
                {errors.address && (
                  <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                )}
              </div>
            </div>
          </div>

          {/* Thông tin công tác */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
              Thông tin công tác
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Vị trí công tác */}
              <div className="md:col-span-2">
                <label
                  htmlFor="teacherPositions"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Vị trí công tác <span className="text-red-500">*</span>
                </label>
                {loadingPositions ? (
                  <div className="p-3 text-gray-500">
                    Đang tải vị trí công tác...
                  </div>
                ) : (
                  <select
                    id="teacherPositions"
                    multiple
                    value={formData.teacherPositions}
                    onChange={handlePositionChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-32 ${
                      errors.teacherPositions
                        ? "border-red-300"
                        : "border-gray-300"
                    }`}
                  >
                    {positions
                      .filter((pos) => pos.isActive && !pos.isDeleted)
                      .map((position) => (
                        <option key={position._id} value={position._id}>
                          {position.name}
                        </option>
                      ))}
                  </select>
                )}
                {errors.teacherPositions && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.teacherPositions}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Học vị */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Học vị</h2>
              <button
                type="button"
                onClick={addDegree}
                className="px-4 py-2 bg-sky-600 text-white rounded"
              >
                Thêm
              </button>
            </div>

            {formData.degrees.map((degree, index) => (
              <div
                key={index}
                className="mb-6 p-4 border border-gray-200 rounded-lg"
              >
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-md font-medium text-gray-700">
                    Học vị {index + 1}
                  </h3>
                  {formData.degrees.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDegree(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Xóa
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Bậc */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bậc
                    </label>
                    <select
                      value={degree.type}
                      onChange={(e) =>
                        handleDegreeChange(index, "type", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Chọn bậc học</option>
                      <option value="Cử nhân">Cử nhân</option>
                      <option value="Thạc sĩ">Thạc sĩ</option>
                      <option value="Tiến sĩ">Tiến sĩ</option>
                      <option value="Phó giáo sư">Phó giáo sư</option>
                      <option value="Giáo sư">Giáo sư</option>
                    </select>
                  </div>

                  {/* Trường */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Trường
                    </label>
                    <input
                      type="text"
                      value={degree.school}
                      onChange={(e) =>
                        handleDegreeChange(index, "school", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Tên trường"
                    />
                  </div>

                  {/* Chuyên ngành */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Chuyên ngành
                    </label>
                    <input
                      type="text"
                      value={degree.major}
                      onChange={(e) =>
                        handleDegreeChange(index, "major", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Chuyên ngành"
                    />
                  </div>

                  {/* Tốt nghiệp */}
                  <div className="flex items-center">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={degree.isGraduated}
                        onChange={(e) =>
                          handleDegreeChange(
                            index,
                            "isGraduated",
                            e.target.checked
                          )
                        }
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        Đã tốt nghiệp
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-sky-600 text-white rounded"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang tạo...
                </div>
              ) : (
                "Tạo giáo viên"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
