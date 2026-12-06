import React, { useEffect, useState, useContext } from 'react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import ApplyModal from '../components/ApplyModal';
import { MapPin, DollarSign, Calendar, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await API.get('/jobs');
        setJobs(res.data);
      } catch (err) {
        console.error('Error fetching jobs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const handleApplyClick = (job) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setSelectedJob(job);
  };

  return (
    <div className="py-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white">Explore Tech Roles</h1>
          <p className="text-sm text-slate-400">Discover openings and evaluate your resume match with AI</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-500">Loading open roles...</div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-20 text-slate-500 bg-slate-900/50 rounded-2xl border border-slate-800">
          No jobs posted yet. Check back soon!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <div
              key={job._id}
              onClick={() => navigate(`/jobs/${job._id}`)}
              className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-5 flex flex-col justify-between transition shadow-sm cursor-pointer group"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-lg font-bold text-white group-hover:text-indigo-400 leading-snug transition">
                      {job.title}
                    </h2>
                    <p className="text-sm text-indigo-400 font-medium">{job.company}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    {job.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                    {job.salary}
                  </span>
                </div>

                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                  {job.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {job.skillsRequired?.map((skill, idx) => (
                    <span
                      key={idx}
                      className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[11px] font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between"
              >
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(job.createdAt).toLocaleDateString()}
                </span>

                {user?.role !== 'recruiter' && (
                  <button
                    onClick={() => handleApplyClick(job)}
                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Apply with ATS Match
                  </button>
                )}
                {user?.role === 'recruiter' && (
                  <button
                    onClick={() => navigate(`/job-applicants/${job._id}`)}
                    className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-medium px-4 py-2 rounded-lg transition"
                  >
                    View Applicants
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedJob && (
        <ApplyModal job={selectedJob} onClose={() => setSelectedJob(null)} />
      )}
    </div>
  );
};

export default Home;