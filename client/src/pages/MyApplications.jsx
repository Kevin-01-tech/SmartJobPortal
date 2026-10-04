import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Briefcase, CheckCircle2, AlertTriangle, Sparkles, MapPin, DollarSign, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await API.get('/applications/me');
        setApplications(res.data);
      } catch (err) {
        console.error('Error fetching applications:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  return (
    <div className="py-6 space-y-6">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-indigo-400" />
          My Applications & ATS History
        </h1>
        <p className="text-sm text-slate-400">Track your past submissions, AI match scores, and resume feedback</p>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-500">Loading your applications...</div>
      ) : applications.length === 0 ? (
        <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-xl">
          <p className="text-slate-400 text-sm mb-4">You haven't applied for any jobs yet.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
          >
            <Briefcase className="w-4 h-4" /> Explore Open Roles
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app._id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">{app.jobId?.title || 'Role'}</h2>
                  <p className="text-sm text-indigo-400 font-medium">{app.jobId?.company || 'Company'}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-400 mt-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      {app.jobId?.location || 'Remote'}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                      {app.jobId?.salary || 'Competitive'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {new Date(app.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-2xl font-black text-indigo-400">{app.matchScore}%</div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Match Score</span>
                  </div>
                  <span
                    className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      app.matchScore >= 70
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {app.matchScore >= 70 ? 'Strong Match' : 'Potential Match'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-xs">
                <div>
                  <h4 className="font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Matched Skills
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {app.matchedSkills?.length > 0 ? (
                      app.matchedSkills.map((s, i) => (
                        <span key={i} className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500">None detected</span>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Missing Skills
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {app.missingSkills?.length > 0 ? (
                      app.missingSkills.map((s, i) => (
                        <span key={i} className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500">No skill gaps identified</span>
                    )}
                  </div>
                </div>
              </div>

              {app.summaryFeedback && (
                <div className="mt-4 bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs text-slate-300 leading-relaxed">
                  <span className="text-indigo-400 font-semibold block mb-0.5">Gemini ATS Feedback:</span>
                  {app.summaryFeedback}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplications;