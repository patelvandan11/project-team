import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Upload, FileAudio } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function CreateMeetingPage() {
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    date: new Date().toISOString().slice(0, 16),
    audioFile: null
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file type
      const validTypes = ['.mp3', '.wav', '.m4a', '.mp4', '.mpeg', '.mpga', '.webm'];
      const fileExt = '.' + file.name.split('.').pop().toLowerCase();
      
      if (!validTypes.includes(fileExt)) {
        toast.error('Invalid file type. Please upload an audio file (.mp3, .wav, .m4a, etc.)');
        return;
      }
      
      // Check file size (25MB limit)
      if (file.size > 25 * 1024 * 1024) {
        toast.error('File is too large. Maximum size is 25MB.');
        return;
      }
      
      setFormData({ ...formData, audioFile: file });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.audioFile) {
      toast.error('Please select an audio file');
      return;
    }

    setUploading(true);
    
    const formDataToSend = new FormData();
    formDataToSend.append('title', formData.title);
    formDataToSend.append('date', formData.date);
    formDataToSend.append('audio', formData.audioFile);

    try {
      const response = await axios.post(`${API}/meetings`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      toast.success('Meeting created successfully!');
      navigate(`/meetings/${response.data.id}`);
    } catch (error) {
      toast.error('Failed to create meeting');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/')}
              data-testid="back-to-meetings-btn"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Create New Meeting</h1>
              <p className="text-sm text-gray-600">Upload a meeting recording to extract tasks</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-2xl mx-auto px-6 py-8">
        <Card className="bg-white/90 backdrop-blur">
          <CardHeader>
            <CardTitle>Meeting Details</CardTitle>
            <CardDescription>
              Provide meeting information and upload the audio recording
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="title">Meeting Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Weekly Team Standup"
                  required
                  data-testid="meeting-title-input"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="date">Meeting Date & Time *</Label>
                <Input
                  id="date"
                  type="datetime-local"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  data-testid="meeting-date-input"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="audio">Audio File *</Label>
                <div className="mt-2">
                  <label
                    htmlFor="audio"
                    className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-teal-500 hover:bg-teal-50/50 transition-colors"
                    data-testid="audio-upload-area"
                  >
                    {formData.audioFile ? (
                      <div className="flex flex-col items-center">
                        <FileAudio className="h-12 w-12 text-teal-600 mb-2" />
                        <p className="text-sm font-medium text-gray-700" data-testid="selected-file-name">
                          {formData.audioFile.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {(formData.audioFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <Upload className="h-12 w-12 text-gray-400 mb-2" />
                        <p className="text-sm font-medium text-gray-700">Click to upload audio file</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Supports: MP3, WAV, M4A (Max 25MB)
                        </p>
                      </div>
                    )}
                    <input
                      id="audio"
                      type="file"
                      accept=".mp3,.wav,.m4a,.mp4,.mpeg,.mpga,.webm"
                      onChange={handleFileChange}
                      className="hidden"
                      data-testid="audio-file-input"
                    />
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
                  data-testid="submit-meeting-btn"
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Uploading...
                    </>
                  ) : (
                    'Create Meeting'
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/')}
                  disabled={uploading}
                  data-testid="cancel-meeting-btn"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default CreateMeetingPage;
