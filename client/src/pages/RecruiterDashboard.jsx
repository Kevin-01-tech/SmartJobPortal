import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { ArrowLeft, User, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';

const RecruiterDashboard = () => {
  const { jobId } = useParams();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await API.get(`/applications/job/${jobId}`);
        setApplications(res.data);
      } catch (err) {
        console.error('Failed to fetch applicants:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, [jobId]);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await API.put(`/applications/${appId}/status`, { status: newStatus });
      setApplications((prev) =>
        prev.map((app) => (app._id === appId ? { ...app, status: newStatus } : app))
      );
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  return (
    <div className="py-8 space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition">
        <ArrowLeft className="w-4 h-4" /> Back to listings
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-indigo-400" />
          ATS Applicant Ranking
        </h1>
        <p className="text-sm text-slate-400">Applications ranked in real time by AI skill compatibility</p>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-500">Loading applicant scores...</div>
      ) : applications.length === 0 ? (
        <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-xl text-slate-400">
          No candidates have applied to this role yet.
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app._id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/80 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-indigo-400">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{app.applicantId?.name || 'Applicant'}</h3>
                    <p className="text-xs text-slate-400">{app.applicantId?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-black text-indigo-400">{app.matchScore}%</div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Match Score</span>
                  </div>

                  <select
                    value={app.status || 'applied'}
                    onChange={(e) => handleStatusChange(app._id, e.target.value)}
                    className={`text-xs font-semibold rounded-lg px-2.5 py-1.5 border bg-slate-950 focus:outline-none transition ${
                      app.status === 'shortlisted'
                        ? 'text-emerald-400 border-emerald-500/30'
                        : app.status === 'rejected'
                        ? 'text-rose-400 border-rose-500/30'
                        : 'text-amber-400 border-amber-500/30'
                    }`}
                  >
                    <option value="applied">Applied</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-xs">
                <div>
                  <h4 className="font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Matched Skills
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {app.matchedSkills?.map((s, i) => (
                      <span key={i} className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Skill Gaps
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {app.missingSkills?.length > 0 ? (
                      app.missingSkills.map((s, i) => (
                        <span key={i} className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500">None</span>
                    )}
                  </div>
                </div>
              </div>

              {app.summaryFeedback && (
                <div className="mt-4 bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs text-slate-300">
                  <span className="text-indigo-400 font-semibold block mb-0.5">Gemini Evaluation Summary:</span>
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

export default RecruiterDashboard;