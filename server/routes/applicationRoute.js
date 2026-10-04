const express = require('express');
const router = express.Router();
const multer = require('multer');
let pdfModule = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const Job = require('../models/job');
const Application = require('../models/application');
const { protect, authorize } = require('../middleware/authMiddleware');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post(
  '/apply/:jobId',
  protect,
  authorize('seeker'),
  upload.single('resume'),
  async (req, res) => {
    try {
      const { jobId } = req.params;

      if (!req.file) {
        return res.status(400).json({ message: 'Please upload a PDF resume' });
      }

      const job = await Job.findById(jobId);
      if (!job) {
        return res.status(404).json({ message: 'Job not found' });
      }

      const existingApplication = await Application.findOne({
        jobId,
        applicantId: req.user._id
      });
      if (existingApplication) {
        return res.status(400).json({ message: 'You have already applied for this job' });
      }

      // Safe PDF extraction across library versions
      let resumeText = '';
      if (pdfModule.PDFParse) {
        const parser = new pdfModule.PDFParse({ data: req.file.buffer });
        const result = await parser.getText();
        resumeText = typeof result === 'string' ? result : (result.text || '');
      } else if (typeof pdfModule === 'function') {
        const result = await pdfModule(req.file.buffer);
        resumeText = typeof result === 'string' ? result : (result.text || '');
      } else if (pdfModule.default) {
        const result = await pdfModule.default(req.file.buffer);
        resumeText = typeof result === 'string' ? result : (result.text || '');
      }

      if (!resumeText || resumeText.trim().length === 0) {
        return res.status(400).json({ message: 'Unable to extract text from the PDF' });
      }

      const prompt = `
You are an expert Applicant Tracking System (ATS).
Compare the candidate's Resume Text against the Job Description and Required Skills.

Job Title: ${job.title}
Job Description: ${job.description}
Required Skills: ${job.skillsRequired.join(', ')}

Candidate Resume Text:
"""
${resumeText}
"""

Evaluate the match thoroughly and return ONLY a valid JSON object matching this structure without any markdown backticks:
{
  "matchScore": 75,
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill3"],
  "summaryFeedback": "constructive feedback"
}
`;

      const model = genAI.getGenerativeModel({ 
        model: 'gemini-3.8-flash',
        generationConfig: { responseMimeType: 'application/json' }
      });

      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      const parsedAnalysis = JSON.parse(responseText);

      const application = await Application.create({
        jobId,
        applicantId: req.user._id,
        matchScore: parsedAnalysis.matchScore,
        matchedSkills: parsedAnalysis.matchedSkills,
        missingSkills: parsedAnalysis.missingSkills,
        summaryFeedback: parsedAnalysis.summaryFeedback
      });

      res.status(201).json({
        message: 'Application submitted and analyzed successfully',
        analysis: parsedAnalysis,
        applicationId: application._id
      });
    } catch (error) {
      console.error('ATS Error:', error);
      res.status(500).json({ message: 'Server error during resume analysis', error: error.message });
    }
  }
);

router.get('/job/:jobId', protect, authorize('recruiter'), async (req, res) => {
  try {
    const applications = await Application.find({ jobId: req.params.jobId })
      .populate('applicantId', 'name email')
      .sort({ matchScore: -1 });

    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
// GET /api/applications/me (Seeker's own application history)
router.get('/me', protect, authorize('seeker'), async (req, res) => {
  try {
    const applications = await Application.find({ applicantId: req.user._id })
      .populate('jobId', 'title company location salary skillsRequired')
      .sort({ createdAt: -1 });

    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
// PUT /api/applications/:id/status (Recruiter updates application status)
router.put('/:id/status', protect, authorize('recruiter'), async (req, res) => {
  try {
    const { status } = req.body;

    if (!['applied', 'shortlisted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.status(200).json({ message: 'Application status updated', application });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
module.exports = router;