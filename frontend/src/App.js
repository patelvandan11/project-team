import { BrowserRouter, Routes, Route } from 'react-router-dom';
import '@/App.css';
import TeamMembersPage from '@/pages/TeamMembersPage';
import MeetingsListPage from '@/pages/MeetingsListPage';
import CreateMeetingPage from '@/pages/CreateMeetingPage';
import MeetingDetailPage from '@/pages/MeetingDetailPage';
import { Toaster } from '@/components/ui/sonner';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MeetingsListPage />} />
          <Route path="/team-members" element={<TeamMembersPage />} />
          <Route path="/meetings" element={<MeetingsListPage />} />
          <Route path="/meetings/create" element={<CreateMeetingPage />} />
          <Route path="/meetings/:meetingId" element={<MeetingDetailPage />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </div>
  );
}

export default App;
