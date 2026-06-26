import React from 'react'
import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import About from './pages/About'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import AdminLogin from './pages/AdminLogin'

// Admin Corridor Imports
import AdminLayout from './layouts/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import UserRegistry from './pages/admin/UserRegistry'
import CandidateRegistry from './pages/admin/CandidateRegistry'
import AssetManagement from './pages/admin/AssetManagement'
import ElectionControl from './pages/admin/ElectionControl'
import ElectionMonitor from './pages/admin/ElectionMonitor'
import CandidateApplications from './pages/admin/CandidateApplications'
import InquiryManagement from './pages/admin/InquiryManagement'

// Candidate Professional Corridor Imports
import CandidateLayout from './layouts/CandidateLayout'
import CandidateDashboard from './pages/candidate/CandidateDashboard'
import CandidateProfile from './pages/candidate/CandidateProfile'
import AvailableElections from './pages/candidate/AvailableElections'
import ElectoralDesk from './pages/candidate/ElectoralDesk'
import CandidateCastVote from './pages/candidate/CandidateCastVote'
import CampaignIntelligence from './pages/candidate/CampaignIntelligence'

// Voter Corridor Imports
import VoterLayout from './layouts/VoterLayout'
import VoterDashboard from './pages/voter/VoterDashboard'
import VoterProfile from './pages/voter/VoterProfile'
import ActiveElections from './pages/voter/ActiveElections'
import CastVote from './pages/voter/CastVote'
import VoterCampaigns from './pages/voter/VoterCampaigns'
import VotingResults from './pages/voter/VotingResults'
import ContactUs from './pages/voter/ContactUs'

import Navbar from './Components/Navbar'
import Footer from './Components/Footer'

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <div className="app-wrapper">
      <Toaster position="top-right" />
      <Routes>
        {/* PUBLIC_CORRIDOR */}
        <Route path="/" element={<><Navbar /><LandingPage /><Footer /></>} />
        <Route path="/about" element={<><Navbar /><About /><Footer /></>} />
        <Route path="/contact" element={<><Navbar /><Contact /><Footer /></>} />
        <Route path="/login" element={<><Navbar /><Login /><Footer /></>} />
        <Route path="/register" element={<><Navbar /><Register /><Footer /></>} />
        <Route path="/forgot-password" element={<><Navbar /><ForgotPassword /><Footer /></>} />
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* ADMINISTRATIVE_OVERSIGHT_CORRIDOR */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="view-users" element={<UserRegistry />} />
          <Route path="view-candidates" element={<CandidateRegistry />} />
          <Route path="applications" element={<CandidateApplications />} />
          <Route path="add-symbols" element={<AssetManagement />} />
          <Route path="post-election" element={<ElectionControl />} />
          <Route path="view-elections" element={<ElectionMonitor />} />
          <Route path="inquiries" element={<InquiryManagement />} />
        </Route>

        {/* CANDIDATE_PROFESSIONAL_CORRIDOR */}
        <Route path="/candidate" element={<CandidateLayout />}>
          <Route index element={<CandidateDashboard />} />
          <Route path="dashboard" element={<CandidateDashboard />} />
          <Route path="profile" element={<CandidateProfile />} />
          <Route path="apply" element={<AvailableElections />} />
          <Route path="my-elections" element={<ElectoralDesk />} />
          <Route path="cast-vote/:electionId" element={<CandidateCastVote />} />
          <Route path="results" element={<VotingResults />} />
          <Route path="campaign" element={<CampaignIntelligence />} />
        </Route>

        {/* VOTER_CORRIDOR */}
        <Route path="/voter" element={<VoterLayout />}>
          <Route index element={<VoterDashboard />} />
          <Route path="dashboard" element={<VoterDashboard />} />
          <Route path="profile" element={<VoterProfile />} />
          <Route path="elections" element={<ActiveElections />} />
          <Route path="cast-vote/:electionId" element={<CastVote />} />
          <Route path="results" element={<VotingResults />} />
          <Route path="campaigns" element={<VoterCampaigns />} />
          <Route path="contact" element={<ContactUs />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App