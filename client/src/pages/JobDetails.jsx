import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import ApplyModal from '../components/ApplyModal';
import {
  ArrowLeft,
  Building2,
  MapPin,
  DollarSign,
  Calendar,
  Sparkles,
  Briefcase,
} from 'lucide-react';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const res = await API.get(`/jobs/${id}`);
        setJob(res.data);
      } catch (err) {
        console.error('Error loading job details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id]);

  const handleApplyClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setShowApplyModal(true);
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading job details...</div>;
  }

  if (!job) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-slate-400">Job not found or may have been removed.</p>
        <Link to="/" className="text-indigo-400 hover:underline text-sm">
          Return to Job Board
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back to all jobs
      </Link>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">{job.title}</h1>
            <p className="text-base text-indigo-400 font-semibold mt-1 flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              {job.company}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-4">
              <span className="flex items-center gap-1 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
                <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                {job.location}
              </span>
              <span className="flex items-center gap-1 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                {job.salary}
              </span>
              <span className="flex items-center gap-1 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Posted {new Date(job.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="shrink-0">
            {user?.role === 'recruiter' ? (
              <button
                onClick={() => navigate(`/job-applicants/${job._id}`)}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition"
              >
                View Applicants
              </button>
            ) : (
              <button
                onClick={handleApplyClick}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition shadow-lg shadow-indigo-600/20"
              >
                <Sparkles className="w-4 h-4" />
                Apply with ATS Match
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-indigo-400" />
              Role Overview & Responsibilities
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {job.description}
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Required Skills & Tech Stack
            </h2>
            <div className="flex flex-wrap gap-2">
              {job.skillsRequired?.map((skill, idx) => (
                <span
                  key={idx}
                  className="bg-slate-800/80 border border-slate-700 text-slate-200 px-3 py-1 rounded-lg text-xs font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-400" />
              About {job.company}
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              {job.aboutCompany?.trim()
                ? job.aboutCompany
                : `${job.company} is actively hiring for the ${job.title} position in ${job.location}. Submit your resume to run an instant AI compatibility check against the role requirements.`}
            </p>
          </div>
        </div>
      </div>

      {showApplyModal && (
        <ApplyModal job={job} onClose={() => setShowApplyModal(false)} />
      )}
    </div>
  );
};

export default JobDetails;