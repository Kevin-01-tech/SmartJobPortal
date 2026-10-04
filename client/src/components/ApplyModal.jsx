import React, { useState } from 'react';
import API from '../services/api';
import { X, UploadCloud, CheckCircle2, AlertTriangle, Sparkles, Loader2 } from 'lucide-react';

const ApplyModal = ({ job, onClose }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError('');
    } else {
      setError('Please select a valid PDF file.');
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF resume before submitting.');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await API.post(`/applications/apply/${job._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAnalysis(res.data.analysis);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-white">Apply for {job.title}</h3>
            <p className="text-xs text-slate-400">{job.company} • {job.location}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!analysis ? (
            <form onSubmit={handleApply} className="space-y-5">
              <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500/70 rounded-xl p-6 text-center cursor-pointer transition bg-slate-950/50">
                <input
                  type="file"
                  id="resume"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="resume" className="cursor-pointer flex flex-col items-center">
                  <UploadCloud className="w-10 h-10 text-indigo-400 mb-2" />
                  <span className="text-sm font-medium text-slate-200">
                    {file ? file.name : 'Click to select your PDF Resume'}
                  </span>
                  <span className="text-xs text-slate-500 mt-1">PDF format up to 5MB</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading || !file}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing with Gemini ATS...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Submit & Analyze
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">ATS Score</span>
                  <div className="text-3xl font-extrabold text-indigo-400">{analysis.matchScore}%</div>
                </div>
                <div className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  analysis.matchScore >= 70 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}>
                  {analysis.matchScore >= 70 ? 'Strong Match' : 'Potential Match'}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Matched Skills
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.matchedSkills?.length > 0 ? (
                    analysis.matchedSkills.map((skill, idx) => (
                      <span key={idx} className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-md text-xs">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">None detected</span>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" /> Missing Skills
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.missingSkills?.length > 0 ? (
                    analysis.missingSkills.map((skill, idx) => (
                      <span key={idx} className="bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2.5 py-1 rounded-md text-xs">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">No major skill gaps</span>
                  )}
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs text-slate-300 leading-relaxed">
                <span className="font-semibold text-indigo-400 block mb-1">ATS Feedback:</span>
                {analysis.summaryFeedback}
              </div>

              <button
                onClick={onClose}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2 rounded-lg transition text-sm"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplyModal;