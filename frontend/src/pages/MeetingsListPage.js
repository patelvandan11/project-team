import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, Plus, Users, FileAudio, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function MeetingsListPage() {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const response = await axios.get(`${API}/meetings`);
      setMeetings(response.data);
    } catch (error) {
      toast.error('Failed to load meetings');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      uploaded: { label: 'Uploaded', variant: 'secondary', icon: FileAudio },
      transcribing: { label: 'Transcribing', variant: 'default', icon: Clock },
      transcribed: { label: 'Transcribed', variant: 'default', icon: CheckCircle2 },
      processing: { label: 'Processing', variant: 'default', icon: Clock },
      completed: { label: 'Completed', variant: 'default', icon: CheckCircle2 },
      error: { label: 'Error', variant: 'destructive', icon: AlertCircle }
    };

    const config = statusConfig[status] || statusConfig.uploaded;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50">
      {/* Hero Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Meeting Task Assignment</h1>
              <p className="text-lg text-gray-600">Transform meeting recordings into actionable tasks</p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => navigate('/team-members')}
                data-testid="manage-team-btn"
              >
                <Users className="h-4 w-4 mr-2" />
                Manage Team
              </Button>
              <Button
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                onClick={() => navigate('/meetings/create')}
                data-testid="create-meeting-btn"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Meeting
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Meetings Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : meetings.length === 0 ? (
          <Card className="text-center py-12 bg-white/80 backdrop-blur">
            <CardContent>
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                <FileAudio className="h-10 w-10 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No meetings yet</h3>
              <p className="text-gray-600 mb-6">Upload your first meeting audio to extract tasks automatically</p>
              <Button
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                onClick={() => navigate('/meetings/create')}
                data-testid="create-first-meeting-btn"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create First Meeting
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="meetings-grid">
            {meetings.map((meeting) => (
              <Card
                key={meeting.id}
                className="hover:shadow-xl transition-all duration-300 cursor-pointer border-2 hover:border-purple-300 bg-white/90 backdrop-blur"
                onClick={() => navigate(`/meetings/${meeting.id}`)}
                data-testid={`meeting-card-${meeting.id}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <CardTitle className="text-lg" data-testid={`meeting-title-${meeting.id}`}>{meeting.title}</CardTitle>
                    {getStatusBadge(meeting.status)}
                  </div>
                  <CardDescription className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4" />
                    {format(new Date(meeting.date), 'MMM dd, yyyy')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        <span className="text-white font-bold text-lg" data-testid={`meeting-task-count-${meeting.id}`}>
                          {meeting.taskCount}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-gray-700">
                        {meeting.taskCount === 1 ? 'Task' : 'Tasks'}
                      </span>
                    </div>
                    <Button variant="ghost" size="sm" data-testid={`view-meeting-${meeting.id}`}>
                      View Details →
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MeetingsListPage;
