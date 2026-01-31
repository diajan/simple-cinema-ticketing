import { useState, useMemo } from 'react';
import { Users, Ticket, Phone, PieChart, Activity } from 'lucide-react';

export default function DashboardOverview({ registrations, movies }) {
  const [selectedMovie, setSelectedMovie] = useState(movies[0]);

  // --- محاسبات و پردازش دیتا ---
  const stats = useMemo(() => {
    // 1. کل بلیط‌های فروخته شده در سیستم
    const totalTicketsSold = registrations.reduce(
      (acc, curr) => acc + curr.count,
      0,
    );

    // 2. گروه‌بندی بر اساس فیلم
    const grouped = {};
    movies.forEach((m) => (grouped[m] = [])); // مقداردهی اولیه

    registrations.forEach((reg) => {
      if (grouped[reg.movie]) {
        grouped[reg.movie].push(reg);
      }
    });

    return { totalTicketsSold, grouped };
  }, [registrations, movies]);

  // اطلاعات فیلم انتخاب شده
  const currentMovieData = stats.grouped[selectedMovie] || [];
  const currentMovieTicketCount = currentMovieData.reduce(
    (acc, curr) => acc + curr.count,
    0,
  );

  // محاسبه درصد فروش این فیلم نسبت به کل
  const percentage =
    stats.totalTicketsSold > 0
      ? Math.round((currentMovieTicketCount / stats.totalTicketsSold) * 100)
      : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* کارت آمار کلی سیستم */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-5 text-white shadow-lg shadow-indigo-200">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-indigo-100 text-sm font-medium mb-1">
              مجموع کل صندلی‌های رزرو شده
            </p>
            <h2 className="text-4xl font-bold">{stats.totalTicketsSold}</h2>
          </div>
          <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
            <Activity className="w-8 h-8 text-white" />
          </div>
        </div>
      </div>

      {/* تب‌های فیلم‌ها (اسکرول افقی برای موبایل) */}
      <div>
        <h3 className="text-sm font-bold text-gray-500 mb-3 px-1">
          تفکیک فیلم‌ها
        </h3>
        <div
          className="flex gap-2 overflow-x-auto pb-4 px-1 hide-scrollbar"
          style={{ scrollbarWidth: 'none' }}
        >
          {movies.map((movie) => {
            // محاسبه تعداد بلیط هر فیلم برای نمایش در تب
            const count = (stats.grouped[movie] || []).reduce(
              (a, b) => a + b.count,
              0,
            );
            const isActive = selectedMovie === movie;

            return (
              <button
                key={movie}
                onClick={() => setSelectedMovie(movie)}
                className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                  isActive
                    ? 'bg-gray-800 text-white border-gray-800 shadow-md transform scale-105'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {movie}
                {count > 0 && (
                  <span
                    className={`mr-2 text-xs px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20' : 'bg-gray-100'}`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* جزئیات فیلم انتخاب شده */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* هدر کارت */}
        <div className="p-5 border-b border-gray-50 bg-gray-50/50">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-gray-800 text-lg">{selectedMovie}</h3>
            <span className="text-xs font-bold bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">
              {percentage}% از کل فروش
            </span>
          </div>

          {/* پروگرس بار */}
          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>تعداد رزرو: {currentMovieData.length} نفر</span>
            <span>تعداد صندلی: {currentMovieTicketCount} عدد</span>
          </div>
        </div>

        {/* لیست افراد */}
        <div className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
          {currentMovieData.length === 0 ? (
            <div className="p-8 text-center text-gray-400 flex flex-col items-center gap-2">
              <PieChart className="w-10 h-10 opacity-20" />
              <p className="text-sm">
                هنوز رزروی برای {selectedMovie} ثبت نشده
              </p>
            </div>
          ) : (
            currentMovieData.map((reg, index) => (
              <div
                key={reg.id}
                className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-600 flex items-center justify-center text-xs font-bold shadow-sm">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-sm">
                      {reg.name}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                      <Phone className="w-3 h-3" />
                      <span dir="ltr">{reg.phone}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end">
                  <span className="flex items-center gap-1 bg-gray-100 text-gray-600 px-2 py-1 rounded-lg text-xs font-bold">
                    <Ticket className="w-3 h-3" />
                    {reg.count}
                  </span>
                  <span className="text-[10px] text-gray-300 mt-1">
                    {new Date(reg.createdAt).toLocaleTimeString('fa-IR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
