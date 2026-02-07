import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar, Users, Save, BarChart3, CheckCircle2,
  XCircle, Sun, Moon, Plus, ArrowRight, LogOut,
  Trash2, FileText, Phone, Lock, User, Eye, EyeOff,
  AlertCircle, CalendarRange, Download
} from 'lucide-react';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';

// --- Utility Functions ---
const range = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => start + i);
const formatDate = (date) => date.toISOString().split('T')[0];
const isSunday = (dateString) => new Date(dateString).getDay() === 0;

// --- Local Storage Helper ---
const storage = {
  getUsers: () => JSON.parse(localStorage.getItem('users') || '{}'),
  saveUser: (phone, userData) => {
    const users = storage.getUsers();
    users[phone] = userData;
    localStorage.setItem('users', JSON.stringify(users));
  },
  getUser: (phone) => storage.getUsers()[phone],

  getClassrooms: (phone) => JSON.parse(localStorage.getItem(`classrooms_${phone}`) || '[]'),
  saveClassrooms: (phone, classrooms) => {
    localStorage.setItem(`classrooms_${phone}`, JSON.stringify(classrooms));
  },

  getAttendance: (phone, classId) => JSON.parse(localStorage.getItem(`attendance_${phone}_${classId}`) || '[]'),
  saveAttendance: (phone, classId, records) => {
    localStorage.setItem(`attendance_${phone}_${classId}`, JSON.stringify(records));
  }
};

// --- Main Component ---
export default function App() {
  const [appUser, setAppUser] = useState(null);
  const [view, setView] = useState('auth'); // auth, dashboard, classroom
  const [classrooms, setClassrooms] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);

  // Load classrooms when user logs in
  useEffect(() => {
    if (appUser) {
      const userClassrooms = storage.getClassrooms(appUser.phone);
      setClassrooms(userClassrooms);
    }
  }, [appUser]);

  const handleAuthSuccess = (userData) => {
    setAppUser(userData);
    setView('dashboard');
  };

  const handleLogout = () => {
    setAppUser(null);
    setView('auth');
    setSelectedClass(null);
  };

  const handleCreateClassroom = (name, startRoll, endRoll) => {
    if (!appUser) return;
    const newClass = {
      id: Date.now().toString(),
      name,
      startRoll: parseInt(startRoll),
      endRoll: parseInt(endRoll),
      createdAt: new Date().toISOString()
    };
    const updated = [...classrooms, newClass];
    setClassrooms(updated);
    storage.saveClassrooms(appUser.phone, updated);
  };

  const handleDeleteClassroom = (id) => {
    if (!appUser || !confirm('Are you sure? This will delete the workspace.')) return;

    const updated = classrooms.filter(c => c.id !== id);
    setClassrooms(updated);
    storage.saveClassrooms(appUser.phone, updated);

    // Delete attendance data
    localStorage.removeItem(`attendance_${appUser.phone}_${id}`);

    if (selectedClass?.id === id) setView('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-indigo-600 text-white p-4 shadow-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => appUser && setView('dashboard')}>
            <FileText className="h-6 w-6" />
            <h1 className="text-xl font-bold tracking-tight">AttendancePro</h1>
          </div>
          {appUser && (
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-bold">{appUser.username}</span>
                <span className="text-xs opacity-75">{appUser.phone}</span>
              </div>
              <button onClick={handleLogout} className="text-sm bg-indigo-700 hover:bg-indigo-800 px-3 py-1 rounded transition flex items-center gap-2">
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4">
        {view === 'auth' && <AuthScreen onAuthSuccess={handleAuthSuccess} />}

        {view === 'dashboard' && (
          <Dashboard
            classrooms={classrooms}
            onCreate={handleCreateClassroom}
            onSelect={(cls) => { setSelectedClass(cls); setView('classroom'); }}
            onDelete={handleDeleteClassroom}
          />
        )}

        {view === 'classroom' && selectedClass && (
          <ClassroomWorkspace
            classroom={selectedClass}
            userPhone={appUser.phone}
            onBack={() => setView('dashboard')}
          />
        )}
      </main>
    </div>
  );
}

// --- Auth Component ---
function AuthScreen({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [formData, setFormData] = useState({ username: '', phone: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (formData.phone.length < 10) {
      setError("Please enter a valid phone number.");
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        const user = storage.getUser(formData.phone);
        if (user) {
          if (user.password === formData.password) {
            onAuthSuccess(user);
          } else {
            setError('Incorrect password.');
          }
        } else {
          setError('Account not found. Please Sign Up first.');
        }
      } else {
        const existingUser = storage.getUser(formData.phone);
        if (existingUser) {
          setError('Phone already registered. Please Log In.');
        } else {
          const newUser = {
            username: formData.username,
            phone: formData.phone,
            password: formData.password,
            createdAt: new Date().toISOString()
          };
          storage.saveUser(formData.phone, newUser);
          onAuthSuccess(newUser);
        }
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-slate-100">
        <div className="text-center mb-6">
          <div className="bg-indigo-100 p-3 rounded-full inline-block mb-4">
            <Users className="h-8 w-8 text-indigo-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">{isLogin ? 'Teacher Login' : 'New Registration'}</h2>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2">
            <AlertCircle className="h-4 w-4" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Your Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="text" required={!isLogin}
                  className="w-full pl-10 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. Chaitanya"
                  value={formData.username}
                  onChange={e => setFormData({ ...formData, username: e.target.value })}
                />
              </div>
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <input
                type="tel" required
                className="w-full pl-10 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. 7989935192"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <input
                type={showPass ? "text" : "password"} required
                className="w-full pl-10 pr-10 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Enter password"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-3 text-slate-400">
                {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2 mt-6">
            {loading ? 'Processing...' : (isLogin ? 'Log In' : 'Create Account')} <ArrowRight className="h-4 w-4" />
          </button>
        </form>
        <div className="mt-6 text-center">
          <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="text-indigo-600 font-medium text-sm hover:underline">
            {isLogin ? "New here? Create an Account" : "Have an account? Log In"}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Dashboard Component ---
function Dashboard({ classrooms, onCreate, onSelect, onDelete }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', start: '', end: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate(form.name, form.start, form.end);
    setForm({ name: '', start: '', end: '' });
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">My Workspaces</h2>
        <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:shadow-lg transition">
          <Plus className="h-4 w-4" /> Create Workspace
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-indigo-100 animate-in fade-in slide-in-from-top-4">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="label text-xs font-bold text-slate-500">Class Name</label>
              <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full p-2 border rounded" placeholder="e.g. November Batch A" required />
            </div>
            <div>
              <label className="label text-xs font-bold text-slate-500">Start Roll</label>
              <input type="number" value={form.start} onChange={e => setForm({ ...form, start: e.target.value })} className="w-full p-2 border rounded" placeholder="e.g., 67" required />
            </div>
            <div>
              <label className="label text-xs font-bold text-slate-500">End Roll</label>
              <input type="number" value={form.end} onChange={e => setForm({ ...form, end: e.target.value })} className="w-full p-2 border rounded" placeholder="e.g., 132" required />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700">Save</button>
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-slate-200 text-slate-700 py-2 rounded hover:bg-slate-300">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classrooms.length === 0 && !showForm && (
          <div className="col-span-full text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
            <p className="text-slate-400">No workspaces found. Create one to get started.</p>
          </div>
        )}
        {classrooms.map(cls => (
          <div key={cls.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition border border-slate-200 overflow-hidden flex flex-col group">
            <div className="p-6 flex-1 cursor-pointer" onClick={() => onSelect(cls)}>
              <h3 className="text-xl font-bold text-slate-800 mb-1">{cls.name}</h3>
              <p className="text-sm text-slate-500">Rolls: {cls.startRoll} - {cls.endRoll}</p>
            </div>
            <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={(e) => { e.stopPropagation(); onDelete(cls.id); }} className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1">
                <Trash2 className="h-3 w-3" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Classroom Logic ---
function ClassroomWorkspace({ classroom, userPhone, onBack }) {
  const [activeTab, setActiveTab] = useState('entry');
  const [currentDate, setCurrentDate] = useState(formatDate(new Date()));
  const [records, setRecords] = useState([]);

  const [isHoliday, setIsHoliday] = useState(false);
  const [morningAbsents, setMorningAbsents] = useState([]);
  const [eveningAbsents, setEveningAbsents] = useState([]);
  const [hasSavedToday, setHasSavedToday] = useState(false);

  // Load attendance records
  useEffect(() => {
    const attendanceRecords = storage.getAttendance(userPhone, classroom.id);
    setRecords(attendanceRecords);
  }, [classroom, userPhone]);

  // Load current date's data
  useEffect(() => {
    const record = records.find(r => r.date === currentDate);
    if (record) {
      setIsHoliday(record.isHoliday);
      setMorningAbsents(record.morningAbsents || []);
      setEveningAbsents(record.eveningAbsents || []);
      setHasSavedToday(true);
    } else {
      setIsHoliday(false);
      setMorningAbsents([]);
      setEveningAbsents([]);
      setHasSavedToday(false);
    }
  }, [currentDate, records]);

  const toggleAbsent = (roll, session) => {
    const setFn = session === 'morning' ? setMorningAbsents : setEveningAbsents;
    setFn(prev => prev.includes(roll) ? prev.filter(r => r !== roll) : [...prev, roll]);
    setHasSavedToday(false);
  };

  const saveAttendance = () => {
    const newRecord = {
      classroomId: classroom.id,
      date: currentDate,
      isHoliday,
      morningAbsents,
      eveningAbsents
    };

    const updatedRecords = records.filter(r => r.date !== currentDate);
    updatedRecords.push(newRecord);

    setRecords(updatedRecords);
    storage.saveAttendance(userPhone, classroom.id, updatedRecords);
    setHasSavedToday(true);
  };

  const allRolls = range(classroom.startRoll, classroom.endRoll);

  return (
    <div>
      <div className="mb-6">
        <button onClick={onBack} className="text-slate-500 hover:text-indigo-600 text-sm mb-2 flex items-center gap-1">&larr; Back</button>
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-slate-800">{classroom.name}</h2>
          <div className="flex bg-white p-1 rounded-lg border shadow-sm">
            {['entry', 'report'].map(t => (
              <button key={t} onClick={() => setActiveTab(t)} className={`px-4 py-2 rounded-md text-sm font-medium capitalize ${activeTab === t ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600'}`}>
                {t === 'entry' ? 'Daily Entry' : 'Reports'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeTab === 'entry' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <label className="label text-xs font-bold text-slate-500 mb-2 block">Select Date</label>
              <input type="date" value={currentDate} onChange={(e) => setCurrentDate(e.target.value)} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 mb-4" />
              <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-100 cursor-pointer" onClick={() => setIsHoliday(!isHoliday)}>
                <span className="text-orange-800 font-medium flex gap-2"><Sun className="h-4 w-4" /> Holiday?</span>
                <div className={`w-10 h-6 rounded-full p-1 transition-colors ${isHoliday ? 'bg-orange-500' : 'bg-slate-300'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform ${isHoliday ? 'translate-x-4' : 'translate-x-0'}`} />
                </div>
              </div>
              {isSunday(currentDate) && <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">Note: This is a Sunday.</div>}
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <button onClick={saveAttendance} className={`w-full py-3 rounded-lg font-bold text-white flex items-center justify-center gap-2 ${hasSavedToday ? 'bg-green-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
                {hasSavedToday ? <><CheckCircle2 className="h-5 w-5" /> Saved</> : <><Save className="h-5 w-5" /> Save Attendance</>}
              </button>
            </div>
          </div>
          <div className="lg:col-span-2 space-y-6">
            {isHoliday ? (
              <div className="text-center py-12 bg-white rounded-xl border border-orange-200"><Sun className="h-16 w-16 text-orange-400 mx-auto mb-4" /><h3 className="text-xl font-bold text-orange-800">Holiday</h3></div>
            ) : (
              <>
                <AttendanceGrid title="Morning Session" icon={<Sun className="h-5 w-5 text-sky-600" />} rolls={allRolls} absents={morningAbsents} onToggle={r => toggleAbsent(r, 'morning')} color="sky" />
                <AttendanceGrid title="Evening Session" icon={<Moon className="h-5 w-5 text-indigo-600" />} rolls={allRolls} absents={eveningAbsents} onToggle={r => toggleAbsent(r, 'evening')} color="indigo" />
              </>
            )}
          </div>
        </div>
      ) : (
        <ReportsView classroom={classroom} records={records} />
      )}
    </div>
  );
}

function AttendanceGrid({ title, icon, rolls, absents, onToggle, color }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className={`bg-${color}-50 p-4 border-b border-${color}-100 flex justify-between items-center`}>
        <div className="flex items-center gap-2"><span className="font-bold text-slate-800">{title}</span></div>
        <span className={`text-xs text-${color}-700 bg-${color}-100 px-2 py-1 rounded`}>Tap to mark Absent</span>
      </div>
      <div className="p-4 grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
        {rolls.map(roll => (
          <button key={roll} onClick={() => onToggle(roll)} className={`aspect-square rounded font-medium border transition ${absents.includes(roll) ? 'bg-red-500 text-white border-red-600' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
            {roll}
          </button>
        ))}
      </div>
    </div>
  );
}

// --- Reports View ---
function ReportsView({ classroom, records }) {
  const today = new Date();
  const [startMonth, setStartMonth] = useState(today.getMonth());
  const [startYear, setStartYear] = useState(today.getFullYear());
  const [endMonth, setEndMonth] = useState(today.getMonth());
  const [endYear, setEndYear] = useState(today.getFullYear());

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const stats = useMemo(() => {
    const data = {};
    for (let i = classroom.startRoll; i <= classroom.endRoll; i++) {
      data[i] = { w1: 0, p1: 0, a1: 0, w2: 0, p2: 0, a2: 0 };
    }
    const startIdx = startYear * 12 + startMonth;
    const endIdx = endYear * 12 + endMonth;

    for (let m = startIdx; m <= endIdx; m++) {
      const currentY = Math.floor(m / 12);
      const currentM = m % 12;
      const daysInMonth = new Date(currentY, currentM + 1, 0).getDate();

      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${currentY}-${String(currentM + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const record = records.find(r => r.date === dateStr);
        const isOff = isSunday(dateStr) || (record && record.isHoliday);

        if (!isOff) {
          const isFirstHalf = d <= 15;
          for (let roll = classroom.startRoll; roll <= classroom.endRoll; roll++) {
            let presentScore = 1;
            if (record) {
              if (record.morningAbsents?.includes(roll)) presentScore -= 0.5;
              if (record.eveningAbsents?.includes(roll)) presentScore -= 0.5;
            }
            const absentScore = 1 - presentScore;

            if (isFirstHalf) {
              data[roll].w1 += 1; data[roll].p1 += presentScore; data[roll].a1 += absentScore;
            } else {
              data[roll].w2 += 1; data[roll].p2 += presentScore; data[roll].a2 += absentScore;
            }
          }
        }
      }
    }
    return data;
  }, [startMonth, startYear, endMonth, endYear, records, classroom]);

  const downloadCSV = async () => {
    const headers = [
      "Roll No",
      "1st Half Working", "1st Half Present", "1st Half Absent", "1st Half %",
      "2nd Half Working", "2nd Half Present", "2nd Half Absent", "2nd Half %",
      "Total Working", "Total Present", "Total Absent", "Total %"
    ];

    const rows = Object.entries(stats).map(([roll, s]) => {
      const p1_pct = s.w1 > 0 ? ((s.p1 / s.w1) * 100).toFixed(1) : '0.0';
      const p2_pct = s.w2 > 0 ? ((s.p2 / s.w2) * 100).toFixed(1) : '0.0';
      const totW = s.w1 + s.w2;
      const totP = s.p1 + s.p2;
      const totA = s.a1 + s.a2;
      const tot_pct = totW > 0 ? ((totP / totW) * 100).toFixed(1) : '0.0';

      return [
        roll,
        s.w1, s.p1, s.a1, `${p1_pct}%`,
        s.w2, s.p2, s.a2, `${p2_pct}%`,
        totW, totP, totA, `${tot_pct}%`
      ].join(",");
    });

    const csvContent = headers.join(",") + "\n" + rows.join("\n");
    const filename = `Attendance_Report_${classroom.name}_${monthNames[startMonth]}${startYear}_${monthNames[endMonth]}${endYear}.csv`;

    try {
      console.log('[CSV Download] Starting download...');
      console.log('[CSV Download] Filename:', filename);

      // Use Capacitor Filesystem - Data directory doesn't need permissions
      const result = await Filesystem.writeFile({
        path: filename,
        data: csvContent,
        directory: Directory.Data,
        encoding: 'utf8'
      });

      console.log('[CSV Download] Success! File saved:', result);
      console.log('[CSV Download] URI:', result.uri);

      alert(
        `✅ CSV Downloaded Successfully!\n\n` +
        `File: ${filename}\n\n` +
        `Saved in app directory.\n\n` +
        `TIP: Use a file manager app to find files in:\n` +
        `Android/data/com.classattendance.app/files/\n\n` +
        `Or share the file from this app.`
      );
    } catch (error) {
      console.error('[CSV Download] ERROR:', error);
      console.error('[CSV Download] Error details:', JSON.stringify(error));

      alert(
        `❌ Download Failed\n\n` +
        `Error: ${error.message || 'Unknown error'}\n\n` +
        `This might be a permissions issue. ` +
        `Please check app permissions in Settings.`
      );
    }
  };

  const downloadExcel = async () => {
    // Create tab-separated values for Excel
    const headers = [
      "Roll No",
      "1st Half Working", "1st Half Present", "1st Half Absent", "1st Half %",
      "2nd Half Working", "2nd Half Present", "2nd Half Absent", "2nd Half %",
      "Total Working", "Total Present", "Total Absent", "Total %"
    ];

    const rows = Object.entries(stats).map(([roll, s]) => {
      const p1_pct = s.w1 > 0 ? ((s.p1 / s.w1) * 100).toFixed(1) : '0.0';
      const p2_pct = s.w2 > 0 ? ((s.p2 / s.w2) * 100).toFixed(1) : '0.0';
      const totW = s.w1 + s.w2;
      const totP = s.p1 + s.p2;
      const totA = s.a1 + s.a2;
      const tot_pct = totW > 0 ? ((totP / totW) * 100).toFixed(1) : '0.0';

      return [
        roll,
        s.w1, s.p1, s.a1, p1_pct,
        s.w2, s.p2, s.a2, p2_pct,
        totW, totP, totA, tot_pct
      ].join("\t");
    });

    const content = headers.join("\t") + "\n" + rows.join("\n");
    const filename = `Attendance_Report_${classroom.name}_${monthNames[startMonth]}${startYear}_${monthNames[endMonth]}${endYear}.xls`;

    try {
      console.log('[Excel Download] Starting download...');
      console.log('[Excel Download] Filename:', filename);

      // Use Capacitor Filesystem - Data directory doesn't need permissions
      const result = await Filesystem.writeFile({
        path: filename,
        data: btoa(unescape(encodeURIComponent(content))), // Base64 encode
        directory: Directory.Data
      });

      console.log('[Excel Download] Success! File saved:', result);
      console.log('[Excel Download] URI:', result.uri);

      alert(
        `✅ Excel Downloaded Successfully!\n\n` +
        `File: ${filename}\n\n` +
        `Saved in app directory.\n\n` +
        `TIP: Use a file manager app to find files in:\n` +
        `Android/data/com.classattendance.app/files/\n\n` +
        `Or share the file from this app.`
      );
    } catch (error) {
      console.error('[Excel Download] ERROR:', error);
      console.error('[Excel Download] Error details:', JSON.stringify(error));

      alert(
        `❌ Download Failed\n\n` +
        `Error: ${error.message || 'Unknown error'}\n\n` +
        `This might be a permissions issue. ` +
        `Please check app permissions in Settings.`
      );
    }
  };

  const downloadWord = async () => {
    // Create HTML table for Word
    const headers = [
      "Roll No",
      "1st Half Working", "1st Half Present", "1st Half Absent", "1st Half %",
      "2nd Half Working", "2nd Half Present", "2nd Half Absent", "2nd Half %",
      "Total Working", "Total Present", "Total Absent", "Total %"
    ];

    const rows = Object.entries(stats).map(([roll, s]) => {
      const p1_pct = s.w1 > 0 ? ((s.p1 / s.w1) * 100).toFixed(1) : '0.0';
      const p2_pct = s.w2 > 0 ? ((s.p2 / s.w2) * 100).toFixed(1) : '0.0';
      const totW = s.w1 + s.w2;
      const totP = s.p1 + s.p2;
      const totA = s.a1 + s.a2;
      const tot_pct = totW > 0 ? ((totP / totW) * 100).toFixed(1) : '0.0';

      return `<tr>
        <td>${roll}</td>
        <td>${s.w1}</td><td>${s.p1}</td><td>${s.a1}</td><td>${p1_pct}%</td>
        <td>${s.w2}</td><td>${s.p2}</td><td>${s.a2}</td><td>${p2_pct}%</td>
        <td>${totW}</td><td>${totP}</td><td>${totA}</td><td>${tot_pct}%</td>
      </tr>`;
    }).join('');

    const html = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Attendance Report</title></head>
      <body>
        <h1>Attendance Report - ${classroom.name}</h1>
        <h2>${monthNames[startMonth]} ${startYear} to ${monthNames[endMonth]} ${endYear}</h2>
        <table border='1' cellpadding='5' cellspacing='0'>
          <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </body>
      </html>
    `;

    const filename = `Attendance_Report_${classroom.name}_${monthNames[startMonth]}${startYear}_${monthNames[endMonth]}${endYear}.doc`;

    try {
      console.log('[Word Download] Starting download...');
      console.log('[Word Download] Filename:', filename);

      // Use Capacitor Filesystem - Data directory doesn't need permissions
      const content = '\ufeff' + html;
      const result = await Filesystem.writeFile({
        path: filename,
        data: btoa(unescape(encodeURIComponent(content))), // Base64 encode
        directory: Directory.Data
      });

      console.log('[Word Download] Success! File saved:', result);
      console.log('[Word Download] URI:', result.uri);

      alert(
        `✅ Word Downloaded Successfully!\n\n` +
        `File: ${filename}\n\n` +
        `Saved in app directory.\n\n` +
        `TIP: Use a file manager app to find files in:\n` +
        `Android/data/com.classattendance.app/files/\n\n` +
        `Or share the file from this app.`
      );
    } catch (error) {
      console.error('[Word Download] ERROR:', error);
      console.error('[Word Download] Error details:', JSON.stringify(error));

      alert(
        `❌ Download Failed\n\n` +
        `Error: ${error.message || 'Unknown error'}\n\n` +
        `This might be a permissions issue. ` +
        `Please check app permissions in Settings.`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4">
          <div className="flex items-center gap-2 text-indigo-800 font-bold text-lg">
            <CalendarRange className="h-5 w-5" /> Report Period
          </div>
          <div className="flex flex-wrap gap-2 items-center bg-slate-50 p-2 rounded-lg border border-slate-200">
            <span className="text-xs font-bold text-slate-500 uppercase">From:</span>
            <select value={startMonth} onChange={e => setStartMonth(parseInt(e.target.value))} className="p-1 border rounded text-sm">{monthNames.map((m, i) => <option key={i} value={i}>{m}</option>)}</select>
            <select value={startYear} onChange={e => setStartYear(parseInt(e.target.value))} className="p-1 border rounded text-sm"><option value={2024}>2024</option><option value={2025}>2025</option></select>
            <ArrowRight className="h-4 w-4 text-slate-400 mx-1" />
            <span className="text-xs font-bold text-slate-500 uppercase">To:</span>
            <select value={endMonth} onChange={e => setEndMonth(parseInt(e.target.value))} className="p-1 border rounded text-sm">{monthNames.map((m, i) => <option key={i} value={i}>{m}</option>)}</select>
            <select value={endYear} onChange={e => setEndYear(parseInt(e.target.value))} className="p-1 border rounded text-sm"><option value={2024}>2024</option><option value={2025}>2025</option></select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={downloadCSV}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2 transition"
            >
              <Download className="h-4 w-4" />
              CSV
            </button>
            <button
              onClick={downloadExcel}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2 transition"
            >
              <Download className="h-4 w-4" />
              Excel
            </button>
            <button
              onClick={downloadWord}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2 transition"
            >
              <Download className="h-4 w-4" />
              Word
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-center border-collapse">
            <thead className="bg-slate-100 text-slate-700 sticky top-0 z-0">
              <tr>
                <th rowSpan="2" className="p-3 border-r border-b border-slate-300 bg-slate-200 z-10 sticky left-0">Roll No</th>
                <th colSpan="4" className="border-r border-b border-slate-300 bg-indigo-100 text-indigo-900">1st Half (1-15)</th>
                <th colSpan="4" className="border-r border-b border-slate-300 bg-emerald-100 text-emerald-900">2nd Half (16-End)</th>
                <th colSpan="4" className="border-b border-slate-300 bg-slate-200 text-slate-900">Overall Total</th>
              </tr>
              <tr>
                <th className="p-2 text-xs font-bold text-slate-500 bg-indigo-50 border-b">Work</th>
                <th className="p-2 text-xs font-bold text-green-600 bg-indigo-50 border-b">Pres</th>
                <th className="p-2 text-xs font-bold text-red-600 bg-indigo-50 border-b">Abs</th>
                <th className="p-2 text-xs font-bold text-indigo-800 bg-indigo-50 border-r border-b">%</th>

                <th className="p-2 text-xs font-bold text-slate-500 bg-emerald-50 border-b">Work</th>
                <th className="p-2 text-xs font-bold text-green-600 bg-emerald-50 border-b">Pres</th>
                <th className="p-2 text-xs font-bold text-red-600 bg-emerald-50 border-b">Abs</th>
                <th className="p-2 text-xs font-bold text-emerald-800 bg-emerald-50 border-r border-b">%</th>

                <th className="p-2 text-xs font-bold text-slate-500 bg-slate-100 border-b">Work</th>
                <th className="p-2 text-xs font-bold text-green-600 bg-slate-100 border-b">Pres</th>
                <th className="p-2 text-xs font-bold text-red-600 bg-slate-100 border-b">Abs</th>
                <th className="p-2 text-xs font-bold text-slate-900 bg-slate-100 border-b">%</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(stats).map(([roll, s]) => {
                const p1_pct = s.w1 > 0 ? ((s.p1 / s.w1) * 100).toFixed(1) : '-';
                const p2_pct = s.w2 > 0 ? ((s.p2 / s.w2) * 100).toFixed(1) : '-';
                const totW = s.w1 + s.w2;
                const totP = s.p1 + s.p2;
                const totA = s.a1 + s.a2;
                const tot_pct = totW > 0 ? ((totP / totW) * 100).toFixed(1) : '-';

                return (
                  <tr key={roll} className="hover:bg-slate-50 border-b border-slate-100">
                    <td className="p-3 font-bold text-slate-800 bg-slate-50 sticky left-0 border-r">{roll}</td>
                    <td className="p-2 text-slate-600">{s.w1}</td>
                    <td className="p-2 text-green-600 font-semibold">{s.p1}</td>
                    <td className="p-2 text-red-600 font-semibold">{s.a1}</td>
                    <td className="p-2 font-bold text-indigo-700 border-r">{p1_pct !== '-' ? `${p1_pct}%` : '-'}</td>

                    <td className="p-2 text-slate-600">{s.w2}</td>
                    <td className="p-2 text-green-600 font-semibold">{s.p2}</td>
                    <td className="p-2 text-red-600 font-semibold">{s.a2}</td>
                    <td className="p-2 font-bold text-emerald-700 border-r">{p2_pct !== '-' ? `${p2_pct}%` : '-'}</td>

                    <td className="p-2 text-slate-600 font-semibold">{totW}</td>
                    <td className="p-2 text-green-600 font-bold">{totP}</td>
                    <td className="p-2 text-red-600 font-bold">{totA}</td>
                    <td className="p-2 font-bold text-lg text-slate-900">{tot_pct !== '-' ? `${tot_pct}%` : '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
