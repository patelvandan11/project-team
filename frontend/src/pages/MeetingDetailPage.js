import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Play, Zap, Calendar, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function MeetingDetailPage() {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchData();
  }, [meetingId]);

  const fetchData = async () => {
    try {
      const [meetingRes, tasksRes, membersRes] = await Promise.all([
        axios.get(`${API}/meetings/${meetingId}`),
        axios.get(`${API}/meetings/${meetingId}/tasks`),
        axios.get(`${API}/team-members`)
      ]);
      
      setMeeting(meetingRes.data);
      setTasks(tasksRes.data);
      setTeamMembers(membersRes.data);
    } catch (error) {
      toast.error('Failed to load meeting details');
    } finally {
      setLoading(false);
    }
  };

  const handleTranscribe = async () => {
    setProcessing(true);
    try {
      await axios.post(`${API}/meetings/${meetingId}/transcribe`);
      toast.success('Transcription completed!');
      await fetchData();
    } catch (error) {
      toast.error('Transcription failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleProcessTasks = async () => {
    setProcessing(true);
    try {
      await axios.post(`${API}/meetings/${meetingId}/process-tasks`);
      toast.success('Tasks extracted successfully!');
      await fetchData();
    } catch (error) {
      toast.error('Task processing failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      await axios.patch(`${API}/tasks/${taskId}`, updates);
      toast.success('Task updated');
      await fetchData();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      Critical: 'bg-red-100 text-red-800 border-red-300',
      High: 'bg-orange-100 text-orange-800 border-orange-300',
      Medium: 'bg-blue-100 text-blue-800 border-blue-300',
      Low: 'bg-gray-100 text-gray-800 border-gray-300'
    };
    return colors[priority] || colors.Medium;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Meeting not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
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
                <h1 className="text-2xl font-semibold text-gray-900" data-testid="meeting-detail-title">{meeting.title}</h1>
                <div className="flex items-center gap-3 mt-1">
                  <p className="text-sm text-gray-600 flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(meeting.date), 'MMM dd, yyyy h:mm a')}
                  </p>
                  <Badge data-testid="meeting-status-badge">{meeting.status}</Badge>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              {meeting.status === 'uploaded' && (
                <Button
                  onClick={handleTranscribe}
                  disabled={processing}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  data-testid="transcribe-btn"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Transcribe Audio
                </Button>
              )}
              {(meeting.status === 'transcribed' || meeting.status === 'completed') && (
                <Button
                  onClick={handleProcessTasks}
                  disabled={processing}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                  data-testid="process-tasks-btn"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  {meeting.status === 'completed' ? 'Re-process' : 'Process'} Tasks
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Transcript */}
        {meeting.transcript && (
          <Card className="bg-white/90 backdrop-blur">
            <CardHeader>
              <CardTitle>Meeting Transcript</CardTitle>
              <CardDescription>Automatically transcribed from audio</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={meeting.transcript}
                readOnly
                className="min-h-[200px] font-mono text-sm"
                data-testid="meeting-transcript"
              />
            </CardContent>
          </Card>
        )}

        {/* Tasks */}
        <Card className="bg-white/90 backdrop-blur">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Extracted Tasks ({tasks.length})</CardTitle>
                <CardDescription>Tasks automatically detected and assigned from the meeting</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Zap className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                <p>No tasks extracted yet. Process the meeting to extract tasks.</p>
              </div>
            ) : (
              <div className="space-y-4" data-testid="tasks-list">
                {tasks.map((task, index) => (
                  <div
                    key={task.id}
                    className="border-2 rounded-lg p-4 hover:shadow-md transition-shadow bg-white"
                    data-testid={`task-card-${task.id}`}
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      {/* Task Number & Description */}
                      <div className="lg:col-span-5">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">{index + 1}</span>
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900" data-testid={`task-description-${task.id}`}>
                              {task.description}
                            </p>
                            {task.reasoning && (
                              <p className="text-xs text-gray-600 mt-1" data-testid={`task-reasoning-${task.id}`}>
                                {task.reasoning}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Assignee */}
                      <div className="lg:col-span-2">
                        <label className="text-xs font-medium text-gray-600 block mb-1">Assigned To</label>
                        <Select
                          value={task.assignedToMemberId || ''}
                          onValueChange={(value) => handleUpdateTask(task.id, { assignedToMemberId: value })}
                        >
                          <SelectTrigger data-testid={`task-assignee-${task.id}`}>
                            <SelectValue placeholder="Unassigned" />
                          </SelectTrigger>
                          <SelectContent>
                            {teamMembers.filter(m => m.isActive).map((member) => (
                              <SelectItem key={member.id} value={member.id}>
                                {member.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Priority */}
                      <div className="lg:col-span-2">
                        <label className="text-xs font-medium text-gray-600 block mb-1">Priority</label>
                        <Select
                          value={task.priority}
                          onValueChange={(value) => handleUpdateTask(task.id, { priority: value })}
                        >
                          <SelectTrigger data-testid={`task-priority-${task.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Critical">Critical</SelectItem>
                            <SelectItem value="High">High</SelectItem>
                            <SelectItem value="Medium">Medium</SelectItem>
                            <SelectItem value="Low">Low</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Deadline */}
                      <div className="lg:col-span-3">
                        <label className="text-xs font-medium text-gray-600 block mb-1">Deadline</label>
                        {task.deadlineOriginal ? (
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs" data-testid={`task-deadline-${task.id}`}>
                              {task.deadlineOriginal}
                            </Badge>
                            {task.deadlineDate && (
                              <span className="text-xs text-gray-500">
                                ({format(new Date(task.deadlineDate), 'MMM dd')})
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">No deadline</span>
                        )}
                      </div>
                    </div>

                    {/* Footer with flags */}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                      {task.blocking && (
                        <Badge variant="destructive" className="text-xs flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          Blocking
                        </Badge>
                      )}
                      {task.dependencies && task.dependencies.length > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          Depends on {task.dependencies.length} task(s)
                        </Badge>
                      )}
                      <Badge className={`text-xs ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default MeetingDetailPage;
