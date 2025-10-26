import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface ResumeUploadProps {
  onParseComplete: (data: any) => void;
}

export default function ResumeUpload({ onParseComplete }: ResumeUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [parsed, setParsed] = useState<any>(null);
  const [preQual, setPreQual] = useState<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setParsed(null);
      setPreQual(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post(`${API_URL}/api/ai/parse-resume`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });

      setParsed(data.parsed);
      setPreQual(data.preQualification);
      onParseComplete(data);
      toast.success('Resume parsed successfully with AI!');
    } catch (error) {
      toast.error('Failed to parse resume');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
          <Sparkles className="text-purple-600" size={20} />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">AI Resume Parser</h3>
          <p className="text-sm text-gray-600">Powered by Google Gemini</p>
        </div>
      </div>

      {/* Upload Area */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-4">
        <input
          type="file"
          accept=".pdf,.txt"
          onChange={handleFileChange}
          className="hidden"
          id="resume-upload"
        />
        <label
          htmlFor="resume-upload"
          className="cursor-pointer flex flex-col items-center"
        >
          <Upload className="text-gray-400 mb-2" size={48} />
          <p className="text-sm font-medium text-gray-700 mb-1">
            {file ? file.name : 'Click to upload resume'}
          </p>
          <p className="text-xs text-gray-500">PDF or TXT (max 5MB)</p>
        </label>
      </div>

      {file && !parsed && (
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {uploading ? (
            <>
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              Parsing with AI...
            </>
          ) : (
            <>
              <Sparkles size={16} />
              Parse Resume
            </>
          )}
        </button>
      )}

      {/* Parsed Results */}
      {parsed && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Pre-qualification Status */}
          {preQual && (
            <div
              className={`p-4 rounded-lg ${
                preQual.qualified ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'
              }`}
            >
              <div className="flex items-start gap-3">
                {preQual.qualified ? (
                  <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
                ) : (
                  <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
                )}
                <div>
                  <h4
                    className={`font-semibold mb-1 ${
                      preQual.qualified ? 'text-green-900' : 'text-yellow-900'
                    }`}
                  >
                    {preQual.qualified ? 'Pre-Qualified for Referrals' : 'Complete Your Profile'}
                  </h4>
                  <ul className="text-sm space-y-1">
                    {preQual.reasons.map((reason: string, i: number) => (
                      <li key={i} className={preQual.qualified ? 'text-green-700' : 'text-yellow-700'}>
                        • {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Extracted Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <FileText size={16} />
              Extracted Information
            </h4>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-gray-600">Name:</span>
                <span className="ml-2 font-medium">{parsed.name}</span>
              </div>
              <div>
                <span className="text-gray-600">Email:</span>
                <span className="ml-2 font-medium">{parsed.email}</span>
              </div>
              <div>
                <span className="text-gray-600">Skills:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {parsed.skills?.map((skill: string) => (
                    <span key={skill} className="badge badge-primary">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              {parsed.projects && parsed.projects.length > 0 && (
                <div>
                  <span className="text-gray-600">Top Project:</span>
                  <div className="mt-1">
                    <p className="font-medium">{parsed.projects[0].name}</p>
                    <p className="text-xs text-gray-500">{parsed.projects[0].description}</p>
                  </div>
                </div>
              )}
              <div>
                <span className="text-gray-600">Confidence:</span>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full"
                      style={{ width: `${(parsed.raw_confidence || 0.9) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium">
                    {Math.round((parsed.raw_confidence || 0.9) * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          <button onClick={() => setFile(null)} className="btn-secondary w-full">
            Upload Different Resume
          </button>
        </motion.div>
      )}
    </div>
  );
}






