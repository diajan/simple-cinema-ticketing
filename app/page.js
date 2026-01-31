// app/page.js
'use client';

import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { Download, Edit2, Users, Film, CheckCircle, Phone } from 'lucide-react';
import DashboardOverview from './components/DashboardOverview';

export default function Home() {
  const [activeTab, setActiveTab] = useState('register');
  const [movies] = useState([
    'مصلحت',
    'رویاشهر',
    'غریب',
    'افسانه سپهر',
    'احمد',
    'فیلشاه',
    'پیشمرگ',
    'مجنون',
  ]);

  // اضافه شدن phone به استیت‌ها
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    count: 1,
    movie: 'آسمان',
  });
  const [isLoading, setIsLoading] = useState(false);

  const [registrations, setRegistrations] = useState([]);
  const [editMode, setEditMode] = useState(null);
  const [editData, setEditData] = useState({});

  const fetchData = async () => {
    const res = await fetch('/api/registrations');
    const data = await res.json();
    setRegistrations(data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        toast.success('ثبت نام با موفقیت انجام شد!');
        // ریست کردن فرم با حفظ فیلم قبلی برای سرعت بیشتر
        setFormData({ name: '', phone: '', count: 1, movie: formData.movie });
        fetchData();
      }
    } catch (error) {
      toast.error('خطایی رخ داد');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async (id) => {
    try {
      const res = await fetch('/api/registrations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editData, id }),
      });
      if (res.ok) {
        toast.success('ویرایش شد');
        setEditMode(null);
        fetchData();
      }
    } catch (error) {
      toast.error('خطا در ویرایش');
    }
  };

  // --- منطق جدید تولید فایل Word ---
  const exportToWord = (movieName) => {
    const movieData = registrations.filter((r) => r.movie === movieName);

    if (movieData.length === 0) {
      toast.error('دیتایی برای این فیلم وجود ندارد');
      return;
    }

    let expandedRows = '';
    let globalCounter = 1;

    movieData.forEach((reg) => {
      for (let localCounter = 1; localCounter <= reg.count; localCounter++) {
        expandedRows += `
        <tr>
          <td style="text-align: center;">${reg.phone || '-'} - ${reg.name}</td>
          <td style="text-align: center;">${globalCounter}</td>
          <td style="text-align: right;">
          <span style="font-weight: bold;">${reg.name}</span> 
          <span style="font-size: 10px;">(${reg.movie})</span>
          <span style="font-weight: bold;">| ${localCounter} </span> 
          </td>
        </tr>
      `;
        globalCounter++;
      }
    });

    const tableHTML = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'>
    <head>
      <meta charset='utf-8'>
      <style>
        @page {
          margin: 1cm; 
          size: A4 portrait;
        }
        body {
          font-family: Tahoma, Arial, sans-serif; 
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          font-size: 11px;
          table-layout: fixed; /* کمک می‌کند تا عرض درصدها دقیق اعمال شود */
        }
        td, th { 
          border: 1px solid #000; 
          padding: 4px 2px;
        }
        th {
          background-color: #eee;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <h3 style="text-align: center; margin: 5px 0;">لیست نهایی: ${movieName} (تعداد کل: ${globalCounter - 1})</h3>
      
      <table style="width: 100%;" width="100%" border="1">
        <thead>
          <tr>
          <th style="width: 50%;">اطلاعات</th>
          <th style="width: 10%;">ردیف</th> 
          <th style="width: 40%;">بلیط</th> 
          </tr>
        </thead>
        <tbody>
          ${expandedRows}
        </tbody>
      </table>
    </body>
    </html>
  `;

    const blob = new Blob(['\ufeff', tableHTML], {
      type: 'application/msword',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `List-${movieName}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="min-h-screen bg-gray-50 text-gray-800 pb-10 font-sans"
      dir="rtl"
    >
      <Toaster position="top-center" />

      <header className="bg-white shadow-sm p-4 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-center text-indigo-600">
          سامانه بلیط‌دهی
        </h1>
      </header>

      <div className="flex justify-center mt-4 px-4">
        <div className="bg-white p-1 rounded-xl shadow-sm border inline-flex">
          <button
            onClick={() => setActiveTab('register')}
            className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'register'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            ثبت بلیط
          </button>
          <button
            onClick={() => {
              setActiveTab('admin');
              fetchData();
            }}
            className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'admin'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            مدیریت
          </button>
        </div>
      </div>

      <main className="max-w-md mx-auto mt-6 px-4">
        {/* --- بخش ثبت نام --- */}
        {activeTab === 'register' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Film className="w-5 h-5 text-indigo-500" />
              اطلاعات رزرو
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام کامل
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                  placeholder="مثلا: علی احمدی"
                />
              </div>

              {/* فیلد جدید تلفن */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  شماره همراه
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none text-right"
                    placeholder="0912..."
                  />
                  <Phone className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تعداد نفرات
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.count}
                    onChange={(e) =>
                      setFormData({ ...formData, count: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                  />
                  <Users className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  انتخاب فیلم
                </label>
                <select
                  value={formData.movie}
                  onChange={(e) =>
                    setFormData({ ...formData, movie: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none bg-white"
                >
                  {movies.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-200 transition-all flex justify-center items-center gap-2 mt-4"
              >
                {isLoading ? (
                  '...'
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" /> ثبت
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* --- بخش مدیریت --- */}
        {activeTab === 'admin' && (
          <div className="space-y-6">
            {/* 1. اضافه کردن کامپوننت داشبورد در بالای صفحه مدیریت */}
            <DashboardOverview registrations={registrations} movies={movies} />

            <div className="border-t border-gray-200 my-6"></div>

            <h3 className="text-lg font-bold text-gray-700 px-2">
              عملیات و خروجی‌ها
            </h3>

            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="text-sm font-bold text-gray-500 mb-3">
                خروجی چاپ (Word Compact)
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {movies.map((movie) => (
                  <button
                    key={movie}
                    onClick={() => exportToWord(movie)}
                    className="flex items-center justify-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100 px-3 py-2 rounded-lg text-xs font-medium transition-colors"
                  >
                    <Download className="w-3 h-3" />
                    {movie}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 bg-gray-50 border-b border-gray-100">
                <h3 className="font-bold text-gray-700">لیست رزروها</h3>
              </div>
              <div className="divide-y divide-gray-100">
                {registrations.length === 0 ? (
                  <p className="p-4 text-center text-gray-400 text-sm">خالی</p>
                ) : (
                  registrations.map((reg) => (
                    <div
                      key={reg.id}
                      className="p-4 hover:bg-gray-50 transition-colors"
                    >
                      {editMode === reg.id ? (
                        <div className="space-y-3 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                          {/* ادیت نام */}
                          <input
                            className="w-full p-2 text-sm border rounded bg-white"
                            placeholder="نام"
                            value={editData.name}
                            onChange={(e) =>
                              setEditData({ ...editData, name: e.target.value })
                            }
                          />
                          {/* ادیت تلفن */}
                          <input
                            className="w-full p-2 text-sm border rounded bg-white"
                            placeholder="تلفن"
                            value={editData.phone}
                            onChange={(e) =>
                              setEditData({
                                ...editData,
                                phone: e.target.value,
                              })
                            }
                          />
                          <div className="flex gap-2">
                            <input
                              type="number"
                              className="w-20 p-2 text-sm border rounded bg-white"
                              value={editData.count}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  count: e.target.value,
                                })
                              }
                            />
                            <button
                              onClick={() => handleUpdate(reg.id)}
                              className="bg-indigo-600 text-white px-4 rounded text-sm flex-1"
                            >
                              ذخیره
                            </button>
                            <button
                              onClick={() => setEditMode(null)}
                              className="bg-gray-300 text-gray-700 px-3 rounded text-sm"
                            >
                              لغو
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-bold text-gray-800 text-sm">
                              {reg.name}
                            </p>
                            <p className="text-xs text-gray-500">{reg.phone}</p>
                            <p className="text-xs text-gray-400 mt-1">
                              {reg.movie} •{' '}
                              <span className="text-indigo-600 font-bold bg-indigo-50 px-1.5 py-0.5 rounded">
                                {reg.count} نفر
                              </span>
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setEditMode(reg.id);
                              setEditData({
                                name: reg.name,
                                phone: reg.phone,
                                count: reg.count,
                              });
                            }}
                            className="text-gray-400 hover:text-indigo-600 p-2"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
